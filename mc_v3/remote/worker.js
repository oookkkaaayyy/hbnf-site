const ALLOW = new Set(["allOff","matrixBrightness","auxBrightness","motion","audioResponse","vibe","scene","palette","uv","next","overlay"]);
const TUNE = new Set(["matrixBrightness","auxBrightness","motion","audioResponse"]);
const MIME = {html:"text/html;charset=utf-8",js:"application/javascript;charset=utf-8",css:"text/css;charset=utf-8",json:"application/json"};
const LOCAL = "http://192.168.77.1:8080/mission-control-local/index.html";
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
function eq(a, b) { a = String(a || ""); b = String(b || ""); if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
function cookie(req, n) { const m = (req.headers.get("cookie") || "").match(new RegExp("(?:^|; )" + n + "=([^;]*)")); return m ? m[1] : ""; }
function ipk(ip) { ip = String(ip || ""); return ip.indexOf(":") >= 0 ? ip.split(":").slice(0, 4).join(":") : ip; }
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    const hub = env.HUB.get(env.HUB.idFromName("main"));
    const kq = u.searchParams.get("k");
    if (u.pathname === "/" && kq && eq(kq, env.KEY)) {
      return new Response(null, { status: 302, headers: { location: "/", "set-cookie": "hbk=" + env.KEY + "; Path=/; Max-Age=31536000; Secure; HttpOnly; SameSite=Strict" } });
    }
    const ok = eq(cookie(req, "hbk"), env.KEY) || eq(req.headers.get("x-k"), env.KEY);
    if (!ok) return new Response("Not found", { status: 404 });
    if (u.pathname === "/" && !u.searchParams.get("remote")) {
      const w = await (await hub.fetch(new Request(new URL("/api/where", u), { headers: { "x-ip": ipk(req.headers.get("cf-connecting-ip")) } }))).json();
      if (w.local) return new Response(null, { status: 302, headers: { location: LOCAL, "cache-control": "no-store" } });
    }
    if (u.pathname.startsWith("/api/") || u.pathname.startsWith("/admin/")) return hub.fetch(req);
    return hub.fetch(new Request(new URL("/file" + (u.pathname === "/" ? "/index.html" : u.pathname), u), { method: "GET" }));
  },
};
export class Hub {
  constructor(state) {
    this.ctx = state; this.sql = state.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS f(p TEXT PRIMARY KEY, b TEXT)");
    this.rev = 0; this.st = null; this.stAt = 0; this.elite = false; this.agentAt = 0; this.watchAt = 0; this.agentIp = "";
    this.cmds = []; this.nid = 1; this.agentW = null; this.stW = []; this.doneW = new Map();
  }
  watching() { return Date.now() - this.watchAt < 15000; }
  wakeAgent() { if (this.agentW) { const w = this.agentW; this.agentW = null; w(); } }
  wakeState() { const a = this.stW; this.stW = []; a.forEach((w) => w()); }
  view() { return { rev: this.rev, online: this.elite && Date.now() - this.agentAt < 60000, state: this.st, age: Date.now() - this.stAt }; }
  async fetch(req) {
    const u = new URL(req.url), p = u.pathname;
    if (p === "/api/where") return J({ local: !!this.agentIp && this.view().online && req.headers.get("x-ip") === this.agentIp });
    if (p.startsWith("/file/")) {
      const r = [...this.sql.exec("SELECT b FROM f WHERE p=?", p.slice(5))][0];
      if (!r) return new Response("Not found", { status: 404 });
      const ext = p.split(".").pop();
      return new Response(r.b, { headers: { "content-type": MIME[ext] || "text/plain", "cache-control": "no-store" } });
    }
    if (p === "/admin/put" && req.method === "POST") {
      const path = u.searchParams.get("p"); if (!path || path[0] !== "/") return J({ error: "path" }, 400);
      this.sql.exec("INSERT OR REPLACE INTO f(p,b) VALUES(?,?)", path, await req.text()); return J({ ok: true });
    }
    if (p === "/api/agent" && req.method === "POST") {
      let b = {}; try { b = await req.json(); } catch (e) {}
      this.agentAt = Date.now(); this.agentIp = ipk(req.headers.get("cf-connecting-ip"));
      if (b.elite === false) { this.elite = false; this.wakeState(); }
      if (b.state && b.state.HBNF) { this.st = b.state; this.stAt = Date.now(); this.elite = true; this.rev++; this.wakeState(); }
      (b.done || []).forEach((id) => { const w = this.doneW.get(id); if (w) { this.doneW.delete(id); w(); } });
      this.wakeAgent();
      if (!this.cmds.length) {
        await new Promise((res) => { this.agentW = res; setTimeout(res, this.watching() ? 2500 : 25000); });
        this.agentW = null;
      }
      const c = this.cmds; this.cmds = [];
      return J({ cmds: c, fast: this.watching() });
    }
    if (p === "/api/watch") {
      const was = this.watching(); this.watchAt = Date.now();
      if (!was) this.wakeAgent();
      const since = +u.searchParams.get("rev") || 0;
      if (since === this.rev) {
        await new Promise((res) => { this.stW.push(res); setTimeout(res, this.rev ? 20000 : 6000); });
      }
      this.watchAt = Date.now();
      return J(this.view());
    }
    if (p === "/api/cmd" && req.method === "POST") {
      let b; try { b = await req.json(); } catch (e) { return J({ error: "json" }, 400); }
      const pt = b && b.patch;
      if (!pt || typeof pt !== "object" || Array.isArray(pt)) return J({ error: "patch" }, 400);
      const ks = Object.keys(pt);
      if (!ks.length || ks.some((k) => !ALLOW.has(k)) || JSON.stringify(pt).length > 4000) return J({ error: "rejected" }, 400);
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
