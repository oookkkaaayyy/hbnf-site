// Chromium test of the throwing-hand setting with a STUBBED pose model fed from real TechDisc landmarks. Usage: PW_PATH=<playwright dir> node test_hand.mjs <site dir> <stub_all.json> <video dir>
import { createRequire } from "module"; const { chromium } = createRequire(import.meta.url)(process.env.PW_PATH || "playwright"); import http from "http"; import fs from "fs"; import path from "path";
const site = process.argv[2], stub = JSON.parse(fs.readFileSync(process.argv[3])), vdir = process.argv[4];
const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".json": "application/json" };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]), p = path.join(site, u === "/" ? "/index.html" : u);
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": types[path.extname(p)] || "application/octet-stream" }); r.end(d); }); }).listen(8772);
const b = await chromium.launch(); const fails = []; const rows = [];
for (const clip of ["0ae50948", "big1.npz"]) for (const hand of ["auto", "right", "left"]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const pg = await ctx.newPage(); const logs = [];
  pg.on("pageerror", (e) => logs.push("ERR " + e.message));
  await pg.route("**/*", (rt) => { const u = rt.request().url(); if (u.startsWith("http://localhost:8772") || u.startsWith("blob:") || u.startsWith("data:")) rt.continue(); else rt.abort(); });
  await pg.addInitScript(([s, h]) => { window.__STUB = s; window.__calls = 0; localStorage.setItem("tc_throwers", '["T"]'); localStorage.setItem("tc_cur", "T"); localStorage.setItem("tc_hands", JSON.stringify({ T: h })); }, [stub[clip], hand]);
  await pg.goto("http://localhost:8772/index.html");
  const shown = await pg.$eval("#hand", (e) => e.value);
  await pg.setInputFiles("#lib", path.join(vdir, "gray_" + clip + ".webm"));
  try { await pg.waitForFunction(() => /^(Done|Failed)/.test(document.getElementById("st").textContent), null, { timeout: 90000 }); } catch (e) { logs.push("timeout"); }
  const st = await pg.$eval("#st", (e) => e.textContent), txt = await pg.$eval("#out", (e) => e.innerText), fb = await pg.evaluate(() => window.__fb);
  const n = fb ? fb.length : 0, warn = /not with your (left|right) hand/.test(txt);
  rows.push({ clip, hand, shown, st, throws: n, warn, logs });
  if (shown !== hand) fails.push(clip + " " + hand + " selector shows " + shown);
  if (/Failed/.test(st)) fails.push(clip + " " + hand + " " + st);
  if (hand === "left" && (n > 0 || !warn)) fails.push(clip + " left must give the hand warning and no throws");
  if (hand !== "left" && (n === 0 || warn)) fails.push(clip + " " + hand + " must analyse the right-hand throw");
  if (logs.length) fails.push(clip + " " + hand + " logs " + logs.join("|"));
  await ctx.close();
}
await b.close(); srv.close(); console.log(JSON.stringify(rows)); console.log("FAILS", JSON.stringify(fails)); process.exit(fails.length ? 1 : 0);
