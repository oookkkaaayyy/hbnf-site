// Safari engine (Playwright WebKit), iPhone viewport, every non-localhost request blocked. Usage: node run4.mjs <site dir> <clips dir> <out json>
import { webkit, devices } from "playwright"; import http from "http"; import fs from "fs"; import path from "path";
const site = process.argv[2], clipsDir = process.argv[3], outFile = process.argv[4];
const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".wasm": "application/wasm", ".json": "application/json", ".task": "application/octet-stream" };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split("?")[0]), p = path.join(site, u === "/" ? "/index.html" : u);
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": types[path.extname(p)] || "application/octet-stream" }); r.end(d); });
}).listen(8767);
const b = await webkit.launch();
const results = {}; const blocked = new Set();
const files = fs.readdirSync(clipsDir).filter((x) => /\.(mp4|mov)$/.test(x)).sort();
for (const f of files) {
  const ctx = await b.newContext({ ...devices["iPhone 15"] });
  const pg = await ctx.newPage(); const logs = [];
  await pg.route("**/*", (rt) => { const u = rt.request().url(); if (u.startsWith("http://localhost:8767") || u.startsWith("blob:") || u.startsWith("data:")) rt.continue(); else { blocked.add(u.slice(0, 100)); rt.abort(); } });
  pg.on("pageerror", (e) => logs.push("ERR " + e.message));
  pg.on("console", (m) => { if (m.type() === "error") logs.push("CON " + m.text().slice(0, 150)); });
  await pg.goto("http://localhost:8767/index.html");
  const t0 = Date.now();
  await pg.setInputFiles("#lib", path.join(clipsDir, f));
  try { await pg.waitForFunction(() => /^(Done|Failed)/.test(document.getElementById("st").textContent), null, { timeout: 240000 }); } catch (e) { logs.push("timeout"); }
  const st = await pg.$eval("#st", (e) => e.textContent), ver = await pg.$eval("#ver", (e) => e.textContent);
  const out = await pg.$eval("#out", (e) => e.innerText);
  results[f] = { status: st, ver, secs: Math.round((Date.now() - t0) / 1000), q: await pg.evaluate(() => window.__q), events: await pg.evaluate(() => window.__ev), out: out.slice(0, 700), logs };
  await ctx.close();
}
await b.close(); srv.close();
fs.writeFileSync(outFile, JSON.stringify({ blocked: [...blocked], results }));
process.exit(0);
