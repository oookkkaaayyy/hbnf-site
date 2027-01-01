// Page-exact measure ranges and release-frame stability on saved pose clips. Uses the page analyzer with the release frame shifted by 1 frame.
// Usage: node coach_all.mjs <analyzer.mjs> <dir of f32+json> <out.json>
import fs from "fs"; import path from "path";
const [anPath, dir, outFile] = process.argv.slice(2);
let src = fs.readFileSync(anPath, "utf8");
if (src.split("const K = a + k;").length !== 2) throw new Error("K line not found once");
src = src.replace("const K = a + k;", "const K = a + k + (globalThis.__DK || 0);");
const tmp = path.join(path.dirname(outFile), "an_dk.mjs"); fs.writeFileSync(tmp, src);
const { eventsFrom } = await import(path.resolve(tmp));
const okE = (e) => (e.trunk_lean_deg == null || Math.abs(e.trunk_lean_deg) <= 45) && e.reach_amp >= 0.6 && (e.view_ratio == null || e.view_ratio < 0.6);
function evs(lm, n, fps, dk) {
  globalThis.__DK = dk; let r = []; try { r = eventsFrom(lm, n, fps); } catch (e) {} globalThis.__DK = 0;
  r = r.filter(okE).sort((a, b) => a.t - b.t); const o = [];
  for (const e of r) { if (!o.length || e.t - o[o.length - 1].t >= 0.8) o.push(e); else if (e.spd > o[o.length - 1].spd) o[o.length - 1] = e; }
  return o;
}
const SKIP = new Set(["t", "t_reach", "t_xstep"]);
const vals = {}, diffs = {}, dsrc = {}, shots = {}, srcs = {}; let clips = 0, nev = 0;
const pct = (a, p) => { const s = a.slice().sort((x, y) => x - y); const i = (s.length - 1) * p / 100, lo = Math.floor(i), hi = Math.ceil(i); return s[lo] + (s[hi] - s[lo]) * (i - lo); };
const base = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
  const h = JSON.parse(fs.readFileSync(path.join(dir, f))); const buf = fs.readFileSync(path.join(dir, f.replace(".json", ".f32")));
  const lm = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4); clips++;
  const b0 = evs(lm, h.n, h.fps, 0), bm = evs(lm, h.n, h.fps, -1), bp = evs(lm, h.n, h.fps, 1);
  for (const e of b0) {
    nev++; shots[e.shot_type || "none"] = (shots[e.shot_type || "none"] || 0) + 1; srcs[h.src] = (srcs[h.src] || 0) + 1;
    const near = (L) => L.find((x) => x.side === e.side && Math.abs(x.t - e.t) < 0.2);
    const sm = near(bm), sp = near(bp);
    for (const [k, v] of Object.entries(e)) { if (SKIP.has(k) || typeof v !== "number" || !Number.isFinite(v)) continue; (vals[k] = vals[k] || []).push(v);
      for (const s of [sm, sp]) if (s && typeof s[k] === "number" && Number.isFinite(s[k])) { (diffs[k] = diffs[k] || []).push([Math.abs(s[k] - v), v, s[k]]); ((dsrc[k] = dsrc[k] || {})[h.src] = (dsrc[k][h.src] || [])).push(Math.abs(s[k] - v)); } }
  }
}
const res = {};
for (const [k, v] of Object.entries(vals)) {
  const o = { n: v.length, p10: +pct(v, 10).toFixed(4), p25: +pct(v, 25).toFixed(4), p50: +pct(v, 50).toFixed(4), p75: +pct(v, 75).toFixed(4), p90: +pct(v, 90).toFixed(4) };
  const iqr = o.p75 - o.p25, d = diffs[k] || [];
  if (d.length && iqr > 0) { o.shift_pairs = d.length; o.stable_pct = +(100 * d.filter((x) => x[0] <= 0.25 * iqr).length / d.length).toFixed(1);  o.by_src = {}; for (const [sr, arr] of Object.entries(dsrc[k] || {})) o.by_src[sr] = { pairs: arr.length, stable_pct: +(100 * arr.filter((x) => x <= 0.25 * iqr).length / arr.length).toFixed(1) }; o.iqr = +iqr.toFixed(4); const sd = (x) => (x < o.p10 ? -1 : x > o.p90 ? 1 : 0); const fl = d.filter((x) => sd(x[1]) !== 0); o.flagged_pairs = fl.length; if (fl.length) o.flag_kept_pct = +(100 * fl.filter((x) => sd(x[2]) === sd(x[1])).length / fl.length).toFixed(1); o.same_verdict_pct = +(100 * d.filter((x) => sd(x[2]) === sd(x[1])).length / d.length).toFixed(1); }
  res[k] = o;
}
fs.writeFileSync(outFile, JSON.stringify({ clips, events: nev, shot_types: shots, sources: srcs, measures: res }, null, 1));
console.log("clips", clips, "events", nev, JSON.stringify(shots));
