// Sharing for the throw page. Runs on the phone. Talks only to the free hbnf-share store. Full-quality originals stay on the phone and in the person's own Drive (drive.mjs).
export const SHARE = (typeof window !== "undefined" && window.__SHARE) || "https://hbnf-share.azworker.workers.dev";
const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; };
export const getKey = () => LS("hbnf_share_key");
export const setKey = (k) => LS("hbnf_share_key", k ? String(k).trim() : null);
const H = (json = true) => ({ Authorization: "Bearer " + getKey(), ...(json ? { "Content-Type": "application/json" } : {}) });
async function jf(path, opt = {}) {
  const r = await fetch(SHARE + path, { ...opt, headers: { ...(opt.headers || {}) } });
  let b = {}; try { b = await r.json(); } catch (e) {}
  if (!r.ok) { const er = new Error(b.error || "Request failed " + r.status); er.status = r.status; throw er; }
  return b;
}
export const mine = () => jf("/api/mine", { headers: H(false) });
export const people = () => jf("/api/people");
export const setVis = (id, vis) => jf("/api/throw/" + id + "/vis", { method: "POST", headers: H(), body: JSON.stringify({ vis }) });
export const tagPlayer = (id, player) => jf("/api/throw/" + id + "/tag", { method: "POST", headers: H(), body: JSON.stringify({ player }) });
export const remove = (id) => jf("/api/throw/" + id, { method: "DELETE", headers: H(false) });
export const linkFor = (id, tok) => SHARE + "/t/" + id + "?t=" + tok;

// ---- compact numbers for the card and summary
export function buildSummary(th, name, clip) {
  const items = th.fb.items, tips = items.map((it) => ({
    k: it.key + "|" + it.side, rank: it.rank, title: it.title, fix: (it.fix || "").slice(0, 220), drill: (it.drill || "").slice(0, 260), effect: (it.effect || "").slice(0, 200),
    label: it.label, value: round(it.value), target: [round(it.target[0]), round(it.target[1])], when: it.when || "", t: round(momentTime(th, it) - clip.t0),
  }));
  const good = (th.fb.working || []).map((g) => g.label).slice(0, 8);
  return {
    v: 1, name, side: th.side, headline: tips[0] ? tips[0].title : "No issues found", line: tips.length ? tips.length + (tips.length === 1 ? " tip" : " tips") + ": " + tips.slice(0, 3).map((x) => x.title).join("; ") : "Form is inside the coach ranges",
    tips, good, clip: { dur: round(clip.t1 - clip.t0), w: clip.w, h: clip.h, fps: clip.fps, frames: clip.frames, release: round(th.t - clip.t0), mime: clip.mime || "video/mp4", f0: clip.f0, nf: clip.nf, lmfps: clip.lmfps },
  };
}
const round = (x) => Math.round(x * 100) / 100;
function momentTime(th, it) { const g = (th.groups || []).find((q) => q.items.includes(it)); return g ? g.t : th.t; }

// ---- landmarks: 4 bytes per joint (14-bit x, 14-bit y, 2-bit quality), 33 joints per frame
export function encodeLm(sm, f0, f1) {
  const n = f1 - f0 + 1, out = new Uint8Array(n * 33 * 4), dv = new DataView(out.buffer);
  for (let f = 0; f < n; f++) for (let j = 0; j < 33; j++) {
    const i = (f0 + f) * 33 + j, q = sm.q[i] >= 1 ? 2 : sm.q[i] > 0 ? 1 : 0;
    const x = Math.max(0, Math.min(16383, Math.round(sm.x[i] * 16383))), y = Math.max(0, Math.min(16383, Math.round(sm.y[i] * 16383)));
    dv.setUint32((f * 33 + j) * 4, (q << 28) | (x << 14) | y);
  }
  return out;
}
export function decodeLm(bytes, n) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), x = new Float32Array(n * 33), y = new Float32Array(n * 33), q = new Float32Array(n * 33);
  for (let i = 0; i < n * 33; i++) { const v = dv.getUint32(i * 4); q[i] = (v >>> 28) / 2; x[i] = ((v >>> 14) & 16383) / 16383; y[i] = (v & 16383) / 16383; }
  return { x, y, q };
}

// ---- clip recording (plays the video at normal speed into a canvas and records it)
function pickMime() {
  const c = ["video/mp4;codecs=avc1.42E01E", "video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
  return c.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || "";
}
export const canRecord = () => !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream && pickMime());
export async function recordClip(video, t0, t1, opt = {}) {
  const W = opt.w || 1280, H = Math.max(2, Math.round((W * video.videoHeight) / video.videoWidth / 2) * 2), fps = opt.fps || 30;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const cx = cv.getContext("2d");
  const mime = pickMime(), stream = cv.captureStream(fps), parts = [];
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: opt.bps || 3500000 });
  rec.ondataavailable = (e) => { if (e.data && e.data.size) parts.push(e.data); };
  const wasMuted = video.muted, wasT = video.currentTime, wasRate = video.playbackRate; video.muted = true; video.playbackRate = 1; video.pause();
  await new Promise((res) => { const f = () => { video.removeEventListener("seeked", f); res(); }; video.addEventListener("seeked", f); video.currentTime = t0; });
  const done = new Promise((res) => { rec.onstop = res; });
  let frames = 0;
  await new Promise(async (res, rej) => {
    const guard = setTimeout(() => { try { rec.stop(); } catch (e) {} rej(new Error("Recording took too long")); }, ((t1 - t0) * 3 + 15) * 1000);
    rec.start(250);
    const step = () => {
      cx.drawImage(video, 0, 0, W, H); if (opt.overlay) opt.overlay(cx, video.currentTime, W, H); frames++;
      if (video.currentTime >= t1 || video.ended) { clearTimeout(guard); video.pause(); res(); return; }
      if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(step); else requestAnimationFrame(step);
    };
    try { await video.play(); } catch (e) { clearTimeout(guard); rej(new Error("Phone would not play the video for recording")); return; }
    step();
  });
  rec.stop(); await done; stream.getTracks().forEach((t) => t.stop());
  video.muted = wasMuted; video.playbackRate = wasRate; try { video.currentTime = wasT; } catch (e) {}
  const blob = new Blob(parts, { type: mime.split(";")[0] });
  return { blob, w: W, h: H, fps, frames, mime: blob.type };
}

// ---- share card, 1200x630, brand look: dark earth background, cream text, sand and terracotta accents
export async function drawCard(summary, date, frameCanvas) {
  try { await document.fonts.load("700 40px Cabin"); } catch (e) {}
  const W = 1200, Hh = 630, c = document.createElement("canvas"); c.width = W; c.height = Hh; const x = c.getContext("2d");
  const F = (w, s) => w + " " + s + "px Cabin, 'Avenir Next', system-ui, sans-serif";
  x.fillStyle = "#150d07"; x.fillRect(0, 0, W, Hh);
  x.fillStyle = "#231610"; x.fillRect(0, 0, 440, Hh);
  if (frameCanvas) { const r = Math.min(440 / frameCanvas.width, Hh / frameCanvas.height), w = frameCanvas.width * r, h = frameCanvas.height * r; x.drawImage(frameCanvas, (440 - w) / 2, (Hh - h) / 2, w, h); }
  const L = 490; x.textBaseline = "alphabetic";
  x.fillStyle = "#d9a35f"; x.font = F("700", 26); x.fillText("FORM CHECK", L, 70);
  x.fillStyle = "#f3e7d3"; x.font = F("700", 58); fit(x, summary.name || "Player", L, 140, 670, 58, "700", F);
  x.fillStyle = "#a89679"; x.font = F("400", 28); x.fillText(fmtDate(date) + (summary.side ? "  |  " + summary.side + " arm" : ""), L, 184);
  x.fillStyle = "#3a2619"; x.fillRect(L, 214, 670, 2);
  const tips = (summary.tips || []).slice(0, 3); let y = 276;
  if (!tips.length) { x.fillStyle = "#f3e7d3"; x.font = F("700", 38); x.fillText("Form inside the coach ranges", L, y); }
  tips.forEach((t, i) => {
    x.fillStyle = "#b5573a"; x.beginPath(); x.arc(L + 22, y - 12, 22, 0, 7); x.fill();
    x.fillStyle = "#150d07"; x.font = F("700", 26); x.textAlign = "center"; x.fillText(String(i + 1), L + 22, y - 3); x.textAlign = "left";
    x.fillStyle = "#f3e7d3"; x.font = F("700", 36); fit(x, t.title, L + 64, y, 606, 36, "700", F);
    x.fillStyle = "#a89679"; x.font = F("400", 24); x.fillText(t.label + " " + t.value + "  (coach range " + t.target[0] + " to " + t.target[1] + ")", L + 64, y + 34);
    y += 92;
  });
  x.fillStyle = "#8a9a6b"; x.font = F("700", 24); if (summary.good && summary.good.length) x.fillText(summary.good.length + " measures in range", L, 590);
  x.fillStyle = "#a89679"; x.font = F("400", 24); x.textAlign = "right"; x.fillText("hbnightflyers.com", W - 40, 590); x.textAlign = "left";
  return new Promise((res) => c.toBlob(res, "image/png"));
}
function fit(x, text, px, py, maxW, size, wt, F) { let s = size; x.font = F(wt, s); while (x.measureText(text).width > maxW && s > 18) { s -= 2; x.font = F(wt, s); } x.fillText(text, px, py); }
function fmtDate(d) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ""); if (!m) return d || ""; return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][+m[2] - 1] + " " + +m[3] + ", " + m[1]; }

// ---- upload in 900 KB pieces (each stored as text, under the free database row limit)
function b64(u8) { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
async function put(id, kind, idx, bytes) {
  const r = await fetch(SHARE + "/api/throw/" + id + "/blob/" + kind + "/" + idx, { method: "PUT", headers: { Authorization: "Bearer " + getKey() }, body: b64(bytes) });
  if (!r.ok) { let b = {}; try { b = await r.json(); } catch (e) {} throw new Error(b.error || "Upload failed " + r.status); }
}
export async function uploadThrow({ summary, date, player, clip, card, lm }, onStep) {
  if (!getKey()) throw new Error("Add your access code first");
  const made = await jf("/api/throw", { method: "POST", headers: H(), body: JSON.stringify({ summary, date, player }) });
  const id = made.id, PIECE = 900000;
  const hd = new Uint8Array(await clip.arrayBuffer()), n = Math.ceil(hd.length / PIECE);
  if (n > 12) { await remove(id).catch(() => {}); throw new Error("Clip too large to share"); }
  try {
    for (let i = 0; i < n; i++) { onStep && onStep("Sending video " + (i + 1) + " of " + n); await put(id, "hd", i, hd.subarray(i * PIECE, (i + 1) * PIECE)); }
    onStep && onStep("Sending card"); await put(id, "card", 0, new Uint8Array(await card.arrayBuffer()));
    if (lm) { onStep && onStep("Sending skeleton"); await put(id, "lm", 0, lm); }
    await jf("/api/throw/" + id + "/ready", { method: "POST", headers: H(), body: "{}" });
  } catch (e) { await remove(id).catch(() => {}); throw e; }
  return { id, link_token: made.link_token, pieces: n, bytes: hd.length };
}
