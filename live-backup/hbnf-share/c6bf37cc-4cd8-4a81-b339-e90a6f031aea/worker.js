var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.mjs
var ORIGINS = ["https://hbnightflyers.com", "https://www.hbnightflyers.com", "https://hbnf-throw.azworker.workers.dev"];
var CHUNK_MAX = 14e5;
var SUMMARY_MAX = 24e3;
var MAX_BLOBS_PER_KIND = 12;
var THROW_MAX_BYTES = 1e7;
var STORE_CAP = 3e9;
var DAY_REQ_CAP = 3e4;
var PUBLISH_DAY_ALL = 100;
var PUBLISH_DAY_PERSON = 10;
var SITE = "https://hbnightflyers.com";
var hex = /* @__PURE__ */ __name((u8) => [...u8].map((b) => b.toString(16).padStart(2, "0")).join(""), "hex");
var rnd = /* @__PURE__ */ __name((n) => hex(crypto.getRandomValues(new Uint8Array(n))), "rnd");
var sha = /* @__PURE__ */ __name(async (s) => hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))), "sha");
var today = /* @__PURE__ */ __name(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), "today");
var norm = /* @__PURE__ */ __name((s) => String(s || "").trim().toLowerCase().replace(/\s+/g, " ").slice(0, 40), "norm");
var VIS = ["private", "link", "public"];
function cors(req, extra = {}) {
  const o = req.headers.get("Origin");
  const h = { "Vary": "Origin", ...extra };
  if (o && ORIGINS.includes(o)) {
    h["Access-Control-Allow-Origin"] = o;
    h["Access-Control-Allow-Headers"] = "Authorization, Content-Type";
    h["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS";
  }
  return h;
}
__name(cors, "cors");
var J = /* @__PURE__ */ __name((req, obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: cors(req, { "Content-Type": "application/json", "Cache-Control": "no-store" }) }), "J");
var T = /* @__PURE__ */ __name((req, text, status = 200, type = "text/plain") => new Response(text, { status, headers: cors(req, { "Content-Type": type, "Cache-Control": "no-store" }) }), "T");
var E = /* @__PURE__ */ __name((req, status, msg) => J(req, { error: msg }, status), "E");
async function cfg(env, k, d) {
  const r = await env.DB.prepare("SELECT v FROM cfg WHERE k=?").bind(k).first();
  return r ? r.v : d;
}
__name(cfg, "cfg");
async function setCfg(env, k, v) {
  await env.DB.prepare("INSERT INTO cfg(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(k, String(v)).run();
}
__name(setCfg, "setCfg");
async function init(env) {
  await env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS people(id TEXT PRIMARY KEY, name TEXT, key_hash TEXT, max_public INT DEFAULT 5, max_store INT DEFAULT 40, blocked INT DEFAULT 0, created INT)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS throws(id TEXT PRIMARY KEY, owner_id TEXT, player_id TEXT, vis TEXT DEFAULT 'private', date TEXT, created INT, summary TEXT, link_token TEXT, bytes INT DEFAULT 0, status TEXT DEFAULT 'uploading')"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS blobs(throw_id TEXT, kind TEXT, idx INT, data TEXT, PRIMARY KEY(throw_id,kind,idx))"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS cfg(k TEXT PRIMARY KEY, v TEXT)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS usage(day TEXT PRIMARY KEY, reqs INT DEFAULT 0, publishes INT DEFAULT 0)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS t_player ON throws(player_id, vis)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS t_owner ON throws(owner_id)")
  ]);
}
__name(init, "init");
async function person(env, req) {
  const a = req.headers.get("Authorization") || "";
  if (!a.startsWith("Bearer ")) return null;
  const h = await sha(a.slice(7).trim());
  const p = await env.DB.prepare("SELECT * FROM people WHERE key_hash=?").bind(h).first();
  return p && !p.blocked ? p : null;
}
__name(person, "person");
var isAdmin = /* @__PURE__ */ __name((env, req) => !!env.ADMIN_SECRET && req.headers.get("X-Admin") === env.ADMIN_SECRET, "isAdmin");
async function canRead(env, req, t, url) {
  if (t.vis === "public") return true;
  const tok = url.searchParams.get("t");
  if (t.vis === "link" && tok && tok === t.link_token) return true;
  if (isAdmin(env, req)) return true;
  const p = await person(env, req);
  return !!p && (p.id === t.owner_id || p.id === t.player_id);
}
__name(canRead, "canRead");
async function canWrite(env, req, t) {
  if (isAdmin(env, req)) return true;
  const p = await person(env, req);
  return !!p && (p.id === t.owner_id || p.id === t.player_id);
}
__name(canWrite, "canWrite");
var pub = /* @__PURE__ */ __name((t, withToken) => {
  let s = {};
  try {
    s = JSON.parse(t.summary || "{}");
  } catch (e) {
  }
  return { id: t.id, player: t.player_id, vis: t.vis, date: t.date, created: t.created, bytes: t.bytes, status: t.status, summary: s, ...withToken ? { link_token: t.link_token } : {} };
}, "pub");
async function publicCount(env, playerId) {
  const r = await env.DB.prepare("SELECT COUNT(*) c FROM throws WHERE player_id=? AND vis='public'").bind(playerId).first();
  return r.c;
}
__name(publicCount, "publicCount");
async function setVis(env, t, vis, playerRow) {
  if (!VIS.includes(vis)) return { err: [400, "bad visibility"] };
  if (vis === "public") {
    if (!t.player_id) return { err: [400, "tag a player first"] };
    const pl = playerRow || await env.DB.prepare("SELECT * FROM people WHERE id=?").bind(t.player_id).first();
    const max = pl ? pl.max_public : 5;
    if (t.vis !== "public" && await publicCount(env, t.player_id) >= max) return { err: [409, "public limit reached (" + max + ")"] };
  }
  await env.DB.prepare("UPDATE throws SET vis=? WHERE id=?").bind(vis, t.id).run();
  return { ok: true };
}
__name(setVis, "setVis");
async function storeBytes(env) {
  const r = await env.DB.prepare("SELECT COALESCE(SUM(bytes),0) b FROM throws").first();
  return r.b;
}
__name(storeBytes, "storeBytes");
async function deleteThrow(env, id) {
  await env.DB.batch([env.DB.prepare("DELETE FROM blobs WHERE throw_id=?").bind(id), env.DB.prepare("DELETE FROM throws WHERE id=?").bind(id)]);
}
__name(deleteThrow, "deleteThrow");
function landing(t, base) {
  const s = pub(t).summary, head = (s.headline || "Throw analysis").slice(0, 120), desc = (s.line || "").slice(0, 200);
  const name = (s.name || t.player_id || "Player").replace(/[<>"&]/g, ""), q = t.vis === "link" ? "&t=" + t.link_token : "";
  const go = SITE + "/?form=" + t.id + q, img = base + "/api/throw/" + t.id + "/blob/card/0.png" + (t.vis === "link" ? "?t=" + t.link_token : "");
  const e = /* @__PURE__ */ __name((x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), "e");
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(name)} | ${e(head)}</title>
<meta property="og:title" content="${e(name)} | ${e(head)}"><meta property="og:description" content="${e(desc)}"><meta property="og:type" content="website"><meta property="og:image" content="${e(img)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${e(go)}"><style>body{margin:0;background:#150d07;color:#f3e7d3;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh}a{color:#d9a35f}</style></head><body><a href="${e(go)}">${e(name)}</a><script>location.replace(${JSON.stringify(go)})<\/script></body></html>`;
}
__name(landing, "landing");
async function admin(env, req, url, path) {
  const m = req.method, body = m === "POST" || m === "PUT" ? await req.json().catch(() => ({})) : {};
  if (path === "/admin/overview" && m === "GET") {
    const [ppl, thr, use, bytes, kill] = await Promise.all([
      env.DB.prepare("SELECT id,name,max_public,max_store,blocked,created,(SELECT COUNT(*) FROM throws t WHERE t.player_id=people.id) n,(SELECT COUNT(*) FROM throws t WHERE t.player_id=people.id AND vis='public') npub FROM people ORDER BY name").all(),
      env.DB.prepare("SELECT id,owner_id,player_id,vis,date,created,bytes,status,summary,link_token FROM throws ORDER BY created DESC LIMIT 500").all(),
      env.DB.prepare("SELECT * FROM usage ORDER BY day DESC LIMIT 7").all(),
      storeBytes(env),
      cfg(env, "kill", "0")
    ]);
    return J(req, { people: ppl.results, throws: thr.results.map((t) => ({ ...pub(t, true) })), usage: use.results, store_bytes: bytes, store_cap: STORE_CAP, day_req_cap: DAY_REQ_CAP, kill: kill === "1", unassigned: thr.results.filter((t) => !t.player_id).length });
  }
  if (path === "/admin/person" && m === "POST") {
    const name = String(body.name || "").trim().slice(0, 40), id = norm(name);
    if (!id) return E(req, 400, "name");
    const key = rnd(24), h = await sha(key), ex = await env.DB.prepare("SELECT id FROM people WHERE id=?").bind(id).first();
    if (ex) await env.DB.prepare("UPDATE people SET key_hash=?, name=?, blocked=0 WHERE id=?").bind(h, name, id).run();
    else await env.DB.prepare("INSERT INTO people(id,name,key_hash,created) VALUES(?,?,?,?)").bind(id, name, h, Date.now()).run();
    return J(req, { id, name, key });
  }
  let mm = path.match(/^\/admin\/person\/([^/]+)$/);
  if (mm && m === "POST") {
    const id = decodeURIComponent(mm[1]), sets = [], vals = [];
    for (const [k, col] of [["max_public", "max_public"], ["max_store", "max_store"], ["blocked", "blocked"]]) if (Number.isInteger(body[k])) {
      sets.push(col + "=?");
      vals.push(body[k]);
    }
    if (!sets.length) return E(req, 400, "nothing to change");
    await env.DB.prepare("UPDATE people SET " + sets.join(",") + " WHERE id=?").bind(...vals, id).run();
    return J(req, { ok: true });
  }
  mm = path.match(/^\/admin\/throw\/([a-f0-9]{32})$/);
  if (mm) {
    const t = await env.DB.prepare("SELECT * FROM throws WHERE id=?").bind(mm[1]).first();
    if (!t) return E(req, 404, "not found");
    if (m === "DELETE") {
      await deleteThrow(env, t.id);
      return J(req, { ok: true });
    }
    if (m === "POST") {
      if (body.player !== void 0) {
        const pid = body.player ? norm(body.player) : null;
        if (pid && !await env.DB.prepare("SELECT id FROM people WHERE id=?").bind(pid).first()) return E(req, 404, "no such person");
        await env.DB.prepare("UPDATE throws SET player_id=? WHERE id=?").bind(pid, t.id).run();
        t.player_id = pid;
        if (!pid && t.vis === "public") await env.DB.prepare("UPDATE throws SET vis='private' WHERE id=?").bind(t.id).run();
      }
      if (body.vis) {
        const r = await setVis(env, t, body.vis);
        if (r.err) return E(req, r.err[0], r.err[1]);
      }
      return J(req, { ok: true });
    }
  }
  if (path === "/admin/cfg" && m === "POST") {
    if (body.kill !== void 0) await setCfg(env, "kill", body.kill ? "1" : "0");
    return J(req, { ok: true });
  }
  return E(req, 404, "not found");
}
__name(admin, "admin");
var worker_default = {
  async fetch(req, env) {
    const url = new URL(req.url), path = url.pathname, m = req.method;
    if (m === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
    await init(env).catch(() => {
    });
    if (path.startsWith("/admin/")) {
      if (!isAdmin(env, req)) return E(req, 404, "not found");
      return admin(env, req, url, path);
    }
    const day = today();
    await env.DB.prepare("INSERT INTO usage(day,reqs) VALUES(?,1) ON CONFLICT(day) DO UPDATE SET reqs=reqs+1").bind(day).run();
    const u = await env.DB.prepare("SELECT reqs,publishes FROM usage WHERE day=?").bind(day).first();
    if (u.reqs > DAY_REQ_CAP) return E(req, 503, "busy today");
    const kill = await cfg(env, "kill", "0") === "1";
    let mm;
    if (path === "/api/mine" && m === "GET") {
      const p = await person(env, req);
      if (!p) return E(req, 401, "key");
      const r = await env.DB.prepare("SELECT * FROM throws WHERE (player_id=? OR owner_id=?) AND status='ready' ORDER BY date DESC, created DESC LIMIT 400").bind(p.id, p.id).all();
      return J(req, { person: { id: p.id, name: p.name, max_public: p.max_public, max_store: p.max_store }, throws: r.results.map((t) => pub(t, true)) });
    }
    if (path === "/api/people" && m === "GET") {
      const r = await env.DB.prepare("SELECT id,name FROM people WHERE blocked=0 ORDER BY name").all();
      return J(req, { people: r.results });
    }
    if ((mm = path.match(/^\/api\/profile\/([^/]+)$/)) && m === "GET") {
      const id = norm(decodeURIComponent(mm[1]));
      const pl = await env.DB.prepare("SELECT id,name FROM people WHERE id=?").bind(id).first();
      if (!pl) return E(req, 404, "not found");
      const r = await env.DB.prepare("SELECT * FROM throws WHERE player_id=? AND vis='public' AND status='ready' ORDER BY date DESC LIMIT 20").bind(id).all();
      return J(req, { person: pl, throws: r.results.map((t) => pub(t, false)) });
    }
    if (path === "/api/throw" && m === "POST") {
      if (kill) return E(req, 503, "sharing is paused");
      const p = await person(env, req);
      if (!p) return E(req, 401, "key");
      const b = await req.json().catch(() => null);
      if (!b) return E(req, 400, "json");
      const summary = JSON.stringify(b.summary || {});
      if (summary.length > SUMMARY_MAX) return E(req, 413, "summary too large");
      if (u.publishes >= PUBLISH_DAY_ALL) return E(req, 429, "daily upload limit");
      const today10 = await env.DB.prepare("SELECT COUNT(*) c FROM throws WHERE owner_id=? AND created>?").bind(p.id, Date.now() - 864e5).first();
      if (today10.c >= PUBLISH_DAY_PERSON) return E(req, 429, "daily upload limit for you");
      const mine = await env.DB.prepare("SELECT COUNT(*) c FROM throws WHERE owner_id=?").bind(p.id).first();
      if (mine.c >= p.max_store) return E(req, 409, "storage limit for you (" + p.max_store + " throws)");
      if (await storeBytes(env) >= STORE_CAP) return E(req, 507, "shared storage is full");
      let pid = null;
      if (b.player) {
        pid = norm(b.player);
        if (pid !== p.id && !await env.DB.prepare("SELECT id FROM people WHERE id=?").bind(pid).first()) pid = null;
      } else pid = p.id;
      const id = rnd(16), tok = rnd(12), date = /^\d{4}-\d{2}-\d{2}$/.test(b.date || "") ? b.date : today();
      await env.DB.batch([
        env.DB.prepare("INSERT INTO throws(id,owner_id,player_id,vis,date,created,summary,link_token) VALUES(?,?,?,?,?,?,?,?)").bind(id, p.id, pid, "private", date, Date.now(), summary, tok),
        env.DB.prepare("UPDATE usage SET publishes=publishes+1 WHERE day=?").bind(day)
      ]);
      return J(req, { id, link_token: tok });
    }
    if (mm = path.match(/^\/api\/throw\/([a-f0-9]{32})\/blob\/([a-z]+)\/(\d+)(?:\.png)?$/)) {
      const [, id, kind, idxS] = mm, idx = +idxS, t = await env.DB.prepare("SELECT * FROM throws WHERE id=?").bind(id).first();
      if (!t) return E(req, 404, "not found");
      if (m === "PUT") {
        if (kill) return E(req, 503, "sharing is paused");
        if (!await canWrite(env, req, t)) return E(req, 403, "no");
        if (!["hd", "card", "thumb", "lm"].includes(kind) || idx >= MAX_BLOBS_PER_KIND) return E(req, 400, "bad blob");
        const data = await req.text();
        if (!data || data.length > CHUNK_MAX) return E(req, 413, "chunk size");
        if (!/^[A-Za-z0-9+/=]+$/.test(data)) return E(req, 400, "encoding");
        const raw = Math.floor(data.length * 3 / 4);
        const old = await env.DB.prepare("SELECT LENGTH(data) l FROM blobs WHERE throw_id=? AND kind=? AND idx=?").bind(id, kind, idx).first();
        const delta = raw - (old ? Math.floor(old.l * 3 / 4) : 0);
        if (t.bytes + delta > THROW_MAX_BYTES) return E(req, 413, "throw too large");
        await env.DB.batch([env.DB.prepare("INSERT INTO blobs(throw_id,kind,idx,data) VALUES(?,?,?,?) ON CONFLICT(throw_id,kind,idx) DO UPDATE SET data=excluded.data").bind(id, kind, idx, data), env.DB.prepare("UPDATE throws SET bytes=bytes+? WHERE id=?").bind(delta, id)]);
        return J(req, { ok: true });
      }
      if (m === "GET") {
        if (!await canRead(env, req, t, url)) return E(req, 404, "not found");
        const r = await env.DB.prepare("SELECT data FROM blobs WHERE throw_id=? AND kind=? AND idx=?").bind(id, kind, idx).first();
        if (!r) return E(req, 404, "not found");
        if (kind === "card" || kind === "thumb") {
          const bin = Uint8Array.from(atob(r.data), (c) => c.charCodeAt(0));
          return new Response(bin, { headers: cors(req, { "Content-Type": "image/png", "Cache-Control": t.vis === "public" ? "public, max-age=3600" : "private, max-age=600" }) });
        }
        return T(req, r.data);
      }
    }
    if ((mm = path.match(/^\/api\/throw\/([a-f0-9]{32})\/(ready|vis|tag)$/)) && m === "POST") {
      const t = await env.DB.prepare("SELECT * FROM throws WHERE id=?").bind(mm[1]).first();
      if (!t) return E(req, 404, "not found");
      if (!await canWrite(env, req, t)) return E(req, 403, "no");
      const b = await req.json().catch(() => ({}));
      if (mm[2] === "ready") {
        await env.DB.prepare("UPDATE throws SET status='ready' WHERE id=?").bind(t.id).run();
        return J(req, { ok: true, link_token: t.link_token });
      }
      if (mm[2] === "vis") {
        if (kill && b.vis !== "private") return E(req, 503, "sharing is paused");
        const r = await setVis(env, t, b.vis);
        return r.err ? E(req, r.err[0], r.err[1]) : J(req, { ok: true });
      }
      const pid = b.player ? norm(b.player) : null;
      if (pid && !await env.DB.prepare("SELECT id FROM people WHERE id=?").bind(pid).first()) return E(req, 404, "no such person");
      await env.DB.prepare("UPDATE throws SET player_id=?, vis=CASE WHEN ? IS NULL THEN 'private' ELSE vis END WHERE id=?").bind(pid, pid, t.id).run();
      return J(req, { ok: true });
    }
    if (mm = path.match(/^\/api\/throw\/([a-f0-9]{32})$/)) {
      const t = await env.DB.prepare("SELECT * FROM throws WHERE id=?").bind(mm[1]).first();
      if (!t) return E(req, 404, "not found");
      if (m === "DELETE") {
        if (!await canWrite(env, req, t)) return E(req, 403, "no");
        await deleteThrow(env, t.id);
        return J(req, { ok: true });
      }
      if (m === "GET") {
        if (!await canRead(env, req, t, url)) return E(req, 404, "not found");
        const own = await canWrite(env, req, t);
        return J(req, pub(t, own));
      }
    }
    if ((mm = path.match(/^\/t\/([a-f0-9]{32})$/)) && m === "GET") {
      const t = await env.DB.prepare("SELECT * FROM throws WHERE id=?").bind(mm[1]).first();
      if (!t || !await canRead(env, req, t, url)) return E(req, 404, "not found");
      return new Response(landing(t, url.origin), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }
    return E(req, 404, "not found");
  }
};
export {
  worker_default as default,
  init
};
//# sourceMappingURL=worker.js.map
