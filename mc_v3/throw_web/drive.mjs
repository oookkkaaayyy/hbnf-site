// Direct save to the user's own Google Drive. Google Identity Services token flow plus Drive API, scope drive.file (the page can only touch files it creates).
// Runs only when the user taps Save. Analysis never needs it. Uploads queue in IndexedDB when offline.
const CLIENT_ID = "472328161048-lpbdlis2bmfvu4n3bgdfsnp6jr0r4764.apps.googleusercontent.com";
const SCOPE = "https://www.googleapis.com/auth/drive.file";
const API = "https://www.googleapis.com/drive/v3", UP = "https://www.googleapis.com/upload/drive/v3/files";
let gis = null, tokenClient = null, tok = null;
function loadGis() {
  if (window.google && window.google.accounts && window.google.accounts.oauth2) return Promise.resolve();
  if (gis) return gis;
  gis = new Promise((res, rej) => { const s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.onload = res; s.onerror = () => { gis = null; rej(new Error("Cannot reach Google. Check your connection.")); }; document.head.appendChild(s); });
  return gis;
}
export const warm = () => loadGis().catch(() => {});
export async function getToken(prompt) {
  if (tok && tok.exp > Date.now() + 60000) return tok.t;
  try { const s = JSON.parse(sessionStorage.getItem("tc_tok") || "null"); if (s && s.exp > Date.now() + 60000) { tok = s; return s.t; } } catch (e) {}
  await loadGis();
  return new Promise((res, rej) => {
    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID, scope: SCOPE,
      callback: (r) => { if (r && r.access_token) { tok = { t: r.access_token, exp: Date.now() + (r.expires_in || 3600) * 1000 }; try { sessionStorage.setItem("tc_tok", JSON.stringify(tok)); } catch (e) {} res(tok.t); } else rej(new Error((r && r.error) || "Sign-in cancelled")); },
      error_callback: (e) => rej(new Error((e && e.type) || "Sign-in cancelled"))
    });
    tokenClient.requestAccessToken({ prompt: prompt || "" });
  });
}
async function api(path, token, opt = {}) {
  const r = await fetch(path, { ...opt, headers: { Authorization: "Bearer " + token, ...(opt.headers || {}) } });
  if (r.status === 401) { tok = null; try { sessionStorage.removeItem("tc_tok"); } catch (e) {} throw new Error("expired"); }
  if (!r.ok) throw new Error("Drive " + r.status);
  return r;
}
async function findOrCreate(token, name, parent) {
  const q = "name='" + name.replace(/'/g, "\\'") + "' and mimeType='application/vnd.google-apps.folder' and trashed=false" + (parent ? " and '" + parent + "' in parents" : "");
  const l = await (await api(API + "/files?fields=files(id)&q=" + encodeURIComponent(q), token)).json();
  if (l.files && l.files.length) return l.files[0].id;
  const c = await (await api(API + "/files?fields=id", token, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, mimeType: "application/vnd.google-apps.folder", parents: parent ? [parent] : undefined }) })).json();
  return c.id;
}
async function putFile(token, parent, f) {
  if (f.blob.size < 4 * 1024 * 1024) {
    const b = "tcb" + Math.random().toString(36).slice(2), meta = JSON.stringify({ name: f.name, parents: [parent] });
    const body = new Blob(["--" + b + "\r\nContent-Type: application/json\r\n\r\n" + meta + "\r\n--" + b + "\r\nContent-Type: " + f.mime + "\r\n\r\n", f.blob, "\r\n--" + b + "--"]);
    await api(UP + "?uploadType=multipart&fields=id", token, { method: "POST", headers: { "Content-Type": "multipart/related; boundary=" + b }, body });
  } else {
    const s = await api(UP + "?uploadType=resumable&fields=id", token, { method: "POST", headers: { "Content-Type": "application/json", "X-Upload-Content-Type": f.mime }, body: JSON.stringify({ name: f.name, parents: [parent] }) });
    const loc = s.headers.get("Location"); if (!loc) throw new Error("No upload address");
    const r = await fetch(loc, { method: "PUT", headers: { "Content-Type": f.mime }, body: f.blob });
    if (!r.ok) throw new Error("Upload " + r.status);
  }
}
export async function uploadPackage(token, pkg, onStep) {
  const root = await findOrCreate(token, "Throw Check", null);
  const th = await findOrCreate(token, pkg.thrower, root);
  const folder = await findOrCreate(token, pkg.folderName, th);
  let i = 0;
  for (const f of pkg.files) { onStep && onStep(++i, pkg.files.length, f.name); await putFile(token, folder, f); }
  return folder;
}
// IndexedDB queue
const db = () => new Promise((res, rej) => { const o = indexedDB.open("throwcheck", 1); o.onupgradeneeded = () => o.result.createObjectStore("q", { keyPath: "id" }); o.onsuccess = () => res(o.result); o.onerror = () => rej(o.error || new Error("Phone storage unavailable")); });
const tx = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction("q", mode); const r = fn(t.objectStore("q")); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); };
export const qAdd = (pkg) => tx("readwrite", (s) => s.put(pkg)).catch(() => false);
export const qAll = () => tx("readonly", (s) => s.getAll()).catch(() => []);
export const qDel = (id) => tx("readwrite", (s) => s.delete(id)).catch(() => false);
export async function flush(prompt, onStep) {
  const all = (await qAll()) || [];
  if (!all.length) return { sent: 0, left: 0 };
  const token = await getToken(prompt);
  let sent = 0;
  for (const p of all) { await uploadPackage(token, p, onStep); await qDel(p.id); sent++; }
  return { sent, left: 0 };
}
