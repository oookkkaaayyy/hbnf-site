const ALLOW = new Set(["allOff","matrixBrightness","auxBrightness","motion","audioResponse","vibe","scene","palette","uv","next","overlay","lay","subj","frm"]);
const GALLOW = new Set(["matrixBrightness","auxBrightness","motion","audioResponse","vibe","scene","palette","next"]);
const TUNE = new Set(["matrixBrightness","auxBrightness","motion","audioResponse"]);
const MIME = {html:"text/html;charset=utf-8",js:"application/javascript;charset=utf-8",css:"text/css;charset=utf-8",json:"application/json",png:"image/png",webmanifest:"application/manifest+json"};
const LOCAL = "http://192.168.77.1:8080/mission-control-local/index.html";
const LOCALG = LOCAL;
const BOOT = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>html{background:#150d07;color:#a89683;font:16px system-ui}</style><body>Not found<script>var m=/k=([0-9a-f]+)/.exec(location.hash);if(m){fetch("/login",{method:"POST",body:m[1],credentials:"same-origin"}).then(function(r){if(r.ok){history.replaceState(null,"","/");location.replace("/")}})}</script>';
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
function eq(a, b) { a = String(a || ""); b = String(b || ""); if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
function cookie(req, n) { const m = (req.headers.get("cookie") || "").match(new RegExp("(?:^|; )" + n + "=([^;]*)")); return m ? m[1] : ""; }
function ipk(ip) { ip = String(ip || ""); return ip.indexOf(":") >= 0 ? ip.split(":").slice(0, 4).join(":") : ip; }
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.hostname === "round.hbnightflyers.com") {
      if (u.protocol === "http:") return new Response(null, { status: 302, headers: { location: "https://round.hbnightflyers.com" + u.pathname + u.search } });
      if (req.method !== "GET" || /^\/(admin|api|g|login)(\/|$)/.test(u.pathname)) return new Response("Not found", { status: 404 });
      const rh = env.HUB.get(env.HUB.idFromName("main"));
      return rh.fetch(new Request(new URL("/file" + (u.pathname === "/" || u.pathname === "/index.html" ? "/round/index.html" : u.pathname), u), { method: "GET" }));
    }
    if (u.protocol === "http:") return new Response(null, { status: 302, headers: { location: "https://control.hbnightflyers.com" + (/guest/.test(u.pathname) ? "/mission-control-local/guest/index.html" : "/"), "cache-control": "no-store" } });
    const hub = env.HUB.get(env.HUB.idFromName("main"));
    const where = async () => (await (await hub.fetch(new Request(new URL("/api/where", u), { headers: { "x-ip": ipk(req.headers.get("cf-connecting-ip")) } }))).json()).local;
    if (u.pathname === "/g/watch" || u.pathname === "/g/cmd") return hub.fetch(req);
    const ia = /^(?:\/mission-control-local)?(?:\/guest)?\/(led-icon-\d+\.png|led-manifest\.webmanifest)$/.exec(u.pathname);
    if (ia && req.method === "GET") return hub.fetch(new Request(new URL("/file/pub/" + ia[1], u), { method: "GET" }));
    if (u.pathname.startsWith("/pub/") && req.method === "GET") return hub.fetch(new Request(new URL("/file" + u.pathname, u), { method: "GET" }));
    if (/^\/(mission-control-local\/)?guest(\/|\/index\.html)?$/.test(u.pathname) && req.method === "GET") {
      
      return new Response(null, { status: 302, headers: { location: "/", "cache-control": "no-store" } });
    }
    if (u.pathname === "/login" && req.method === "POST") {
      const k = (await req.text()).trim();
      if (!eq(k, env.KEY)) return new Response("Not found", { status: 404 });
      return new Response(null, { status: 204, headers: { "set-cookie": "hbk=" + env.KEY + "; Path=/; Max-Age=31536000; Secure; HttpOnly; SameSite=Strict", "cache-control": "no-store" } });
    }
    const kq = u.searchParams.get("k");
    if (u.pathname === "/" && kq && eq(kq, env.KEY)) {
      return new Response(null, { status: 302, headers: { location: "/", "set-cookie": "hbk=" + env.KEY + "; Path=/; Max-Age=31536000; Secure; HttpOnly; SameSite=Strict" } });
    }
    const ok = eq(cookie(req, "hbk"), env.KEY) || eq(req.headers.get("x-k"), env.KEY);
    if (!ok && (u.pathname.startsWith("/admin/") || u.pathname === "/api/agent")) return new Response("Not found", { status: 404 });
    let path = u.pathname;
    if (path === "/mission-control-local/" || path === "/mission-control-local/index.html") path = "/";
    if (path.startsWith("/mission-control-local/")) path = path.slice(22);
    
    if (path.startsWith("/api/") || path.startsWith("/admin/")) { if (!ok) { const h = new Headers(req.headers); h.set("x-guest", "1"); return hub.fetch(new Request(req, { headers: h })); } return hub.fetch(req); }
    return hub.fetch(new Request(new URL("/file" + (path === "/" || path === "/index.html" ? (ok ? "/index.html" : "/index.pub.html") : path), u), { method: "GET" }));
  },
};
export class Hub {
  constructor(state) {
    this.ctx = state; this.sql = state.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS f(p TEXT PRIMARY KEY, b TEXT)");
    this.rev = 0; this.st = null; this.stAt = 0; this.elite = false; this.agentAt = 0; this.watchAt = 0; this.agentIps = new Map(); this.rate = new Map();
    this.cmds = []; this.nid = 1; this.agentW = null; this.stW = []; this.doneW = new Map();
  }
  watching() { return Date.now() - this.watchAt < 15000; }
  wakeAgent() { if (this.agentW) { const w = this.agentW; this.agentW = null; w(); } }
  wakeState() { const a = this.stW; this.stW = []; a.forEach((w) => w()); }
  view() { return { rev: this.rev, online: this.elite && Date.now() - this.agentAt < 60000, state: this.st, age: Date.now() - this.stAt }; }
  isAgentIp(ip) { const t = this.agentIps.get(ip); return !!ip && !!t && Date.now() - t < 600000; }
  limited(ip, tune) {
    const k = ip + (tune ? "t" : "c"), now = Date.now(), a = (this.rate.get(k) || []).filter((t) => now - t < 60000);
    if (a.length >= (tune ? 400 : 30)) { this.rate.set(k, a); return true; }
    a.push(now); this.rate.set(k, a);
    if (this.rate.size > 500) this.rate.clear();
    return false;
  }
  async fetch(req) {
    const u = new URL(req.url), p = u.pathname;
    if (p === "/api/where") return J({ local: this.view().online && this.isAgentIp(req.headers.get("x-ip")) });
    if (p.startsWith("/file/")) {
      const r = [...this.sql.exec("SELECT b FROM f WHERE p=?", p.slice(5))][0];
      if (!r) return new Response("Not found", { status: 404 });
      const ext = p.split(".").pop();
      let body = r.b;
      if (ext === "png") { const bin = atob(r.b), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); body = a; }
      return new Response(body, { headers: { "content-type": MIME[ext] || "text/plain", "cache-control": ext === "png" ? "public, max-age=3600" : "no-store" } });
    }
    if (p === "/admin/put" && req.method === "POST") {
      const path = u.searchParams.get("p"); if (!path || path[0] !== "/") return J({ error: "path" }, 400);
      this.sql.exec("INSERT OR REPLACE INTO f(p,b) VALUES(?,?)", path, await req.text()); return J({ ok: true });
    }
    if (p === "/api/agent" && req.method === "POST") {
      let b = {}; try { b = await req.json(); } catch (e) {}
      this.agentAt = Date.now(); this.agentIps.set(ipk(req.headers.get("cf-connecting-ip")), Date.now());
      if (b.elite === false) { this.elite = false; this.wakeState(); }
      if (b.state && b.state.HBNF) { this.st = b.state; this.stAt = Date.now(); this.elite = true; this.rev++; this.wakeState(); }
      (b.done || []).forEach((id) => { const w = this.doneW.get(id); if (w) { this.doneW.delete(id); w(); } });
      this.wakeAgent();
      if (!this.cmds.length) {
        await new Promise((res) => { this.agentW = res; setTimeout(res, this.watching() ? (Date.now() - (this.cmdAt || 0) < 120000 ? 2500 : 10000) : 25000); });
        this.agentW = null;
      }
      const c = this.cmds; this.cmds = [];
      return J({ cmds: c, fast: this.watching() });
    }
    if (p === "/api/watch" || p === "/g/watch") {
      const was = this.watching(); this.watchAt = Date.now();
      if (!was) this.wakeAgent();
      const since = +u.searchParams.get("rev") || 0;
      if (since === this.rev) {
        await new Promise((res) => { this.stW.push(res); setTimeout(res, this.rev ? 20000 : 6000); });
      }
      this.watchAt = Date.now();
      return J(this.view());
    }
    if ((p === "/api/cmd" || p === "/g/cmd") && req.method === "POST") {
      const guest = p === "/g/cmd" || req.headers.get("x-guest") === "1";
      this.cmdAt = Date.now();
      let b; try { b = await req.json(); } catch (e) { return J({ error: "json" }, 400); }
      const pt = b && b.patch;
      if (!pt || typeof pt !== "object" || Array.isArray(pt)) return J({ error: "patch" }, 400);
      const ks = Object.keys(pt), set = p === "/g/cmd" ? GALLOW : ALLOW;
      if (!ks.length || ks.some((k) => !set.has(k)) || JSON.stringify(pt).length > 4000) return J({ error: "rejected" }, 400);
      if (guest && this.limited(ipk(req.headers.get("cf-connecting-ip")), ks.every((k) => TUNE.has(k)))) return J({ error: "slow down" }, 429);
      if (!this.view().online) return J({ error: "cart offline" }, 503);
      let cmd = this.cmds[this.cmds.length - 1];
      if (cmd && ks.every((k) => TUNE.has(k)) && Object.keys(cmd.patch).every((k) => TUNE.has(k))) Object.assign(cmd.patch, pt);
      else { cmd = { id: this.nid++, patch: pt }; this.cmds.push(cmd); }
      const id = cmd.id;
      const done = new Promise((res) => { const prev = this.doneW.get(id); this.doneW.set(id, () => { if (prev) prev(); res(); }); setTimeout(res, 5000); });
      this.wakeAgent();
      await done;
      return J(this.view());
    }
    return new Response("Not found", { status: 404 });
  }
}
