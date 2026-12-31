// Chromium test of the whole phone page with a STUBBED pose model fed from real landmark windows (R12 TechDisc clips, lmF, resampled to 30 fps). No MediaPipe, no network. Usage: PW_PATH=<playwright dir> node test_chromium_stub.mjs <site dir with stub vendor/vision_bundle.mjs> <stub_lm.json> <gray.webm>. Checks: no page errors, every item has fix, drill and effect, no "cannot tell" text, already-good section present.
import { createRequire } from "module"; const { chromium } = createRequire(import.meta.url)(process.env.PW_PATH || "playwright"); import http from "http"; import fs from "fs"; import path from "path";
const site = process.argv[2], stub = JSON.parse(fs.readFileSync(process.argv[3]));
const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".json": "application/json" };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]), p = path.join(site, u === "/" ? "/index.html" : u);
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": types[path.extname(p)] || "application/octet-stream" }); r.end(d); }); }).listen(8771);
const b = await chromium.launch(); const res = {}; const fails = [];
const NEW = ["elbow_win_deg_v3","chest_dist_min_v3","hip_speed_v3","hip_open_deg_v3","shoulder_open_deg_v3","wrist_fwd_v3"];
for (const k of Object.keys(stub)) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const pg = await ctx.newPage(); const logs = [];
  pg.on("pageerror", (e) => logs.push("ERR " + e.message)); pg.on("console", (m) => { if (m.type() === "error" && !/serviceWorker|sw\.js|manifest/.test(m.text())) logs.push("CON " + m.text().slice(0, 150)); });
  await pg.route("**/*", (rt) => { const u = rt.request().url(); if (u.startsWith("http://localhost:8771") || u.startsWith("blob:") || u.startsWith("data:")) rt.continue(); else { logs.push("BLOCKED " + u.slice(0, 80)); rt.abort(); } });
  await pg.addInitScript((s) => { window.__STUB = s; window.__calls = 0; }, stub[k]);
  await pg.goto("http://localhost:8771/index.html");
  await pg.setInputFiles("#lib", process.argv[4]);
  try { await pg.waitForFunction(() => /^(Done|Failed)/.test(document.getElementById("st").textContent), null, { timeout: 90000 }); } catch (e) { logs.push("timeout"); }
  const st = await pg.$eval("#st", (e) => e.textContent); const fb = await pg.evaluate(() => window.__fb); const evf = await pg.evaluate(() => window.__evf);
  const txt = await pg.$eval("#out", (e) => e.innerText);
  res[k] = { st, throws: fb ? fb.length : 0, items: fb ? fb.map((t) => t.items.map((i) => i.key)) : null, working: fb ? fb.map((t) => t.working) : null, newKeysInEvents: evf ? NEW.filter((n) => evf.some((e) => n in e)) : [], logs };
  if (/Failed/.test(st)) fails.push(k + " " + st);
  if (fb) for (const t of fb) { for (const i of t.items) if (!i.fix || !i.drill || !i.effect) fails.push(k + " item missing field " + i.key); if (!t.working && !t.items.length) fails.push(k + " empty"); }
  if (/can'?t tell|cannot tell/i.test(txt)) fails.push(k + " can't tell text");
  if (fb && fb.length && !/What is already good|Fine-tune/i.test(txt) && fb[0].working) fails.push(k + " missing already-good section");
  if (logs.filter((l) => !/BLOCKED/.test(l)).length) fails.push(k + " logs " + logs.join("|"));
  await ctx.close();
}
await b.close(); srv.close();
console.log(JSON.stringify(res, null, 1)); console.log("FAILS", JSON.stringify(fails));
const withThrow = Object.values(res).filter((r) => r.throws > 0).length; console.log("clips with throws", withThrow);
process.exit(fails.length ? 1 : 0);
