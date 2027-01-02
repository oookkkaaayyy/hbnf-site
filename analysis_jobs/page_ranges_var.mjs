// Steadier-window variants of the page analyzer, measured on saved coach poses. For each variant: coach p10/p50/p90 and how often a flagged event stays flagged on the same side when the release frame moves by one frame. Gates PROPOSED by Claude.
// Usage: node page_ranges_var.mjs <analyzer.mjs> <dir of f32+json> <out.json>
import fs from "fs"; import path from "path";
const [anPath, dir, outFile] = process.argv.slice(2);
const base = fs.readFileSync(anPath, "utf8");
const P = {
  K: ["const K = a + k;", "const K = a + k + (globalThis.__DK || 0);"],
  a0A: ["const a0 = K - nf1(0.1), a1 = K;", "const a0 = K - nf1(0.25), a1 = K;"],
  a0B: ["const a0 = K - nf1(0.1), a1 = K;", "const a0 = K - nf1(0.3), a1 = K - nf1(0.1);"],
  krS: ["wmed((j) => op(wS(j), rs), Kr - 1, Kr + 1)", "wmed((j) => op(wS(j), rs), Kr - 3, Kr + 3)"],
  krH: ["wmed((j) => op(wH(j), rh), Kr - 1, Kr + 1)", "wmed((j) => op(wH(j), rh), Kr - 3, Kr + 3)"],
  hs: ["const k0 = K - nf1(0.3), k1 = K - nf1(0.1);", "const k0 = K - nf1(0.4), k1 = K - nf1(0.1);"],
};
const VARS = { base: ["K"], V1: ["K", "a0A", "krS", "krH", "hs"], V2: ["K", "a0B", "krS", "krH", "hs"] };
const mods = {};
for (const [nm, ps] of Object.entries(VARS)) {
  let s = base; for (const p of ps) { const [a, b] = P[p]; if (s.split(a).length !== 2) throw new Error("patch " + p + " not found once"); s = s.replace(a, b); }
  const f = path.join(path.dirname(outFile), "an_" + nm + ".mjs"); fs.writeFileSync(f, s); mods[nm] = (await import(path.resolve(f))).eventsFrom;
}
const okE = (e) => (e.trunk_lean_deg == null || Math.abs(e.trunk_lean_deg) <= 45) && e.reach_amp >= 0.6 && (e.view_ratio == null || e.view_ratio < 0.6);
function evs(fn, lm, n, fps, dk) {
  globalThis.__DK = dk; let r = []; try { r = fn(lm, n, fps); } catch (e) {} globalThis.__DK = 0;
  r = r.filter(okE).sort((a, b) => a.t - b.t); const o = [];
  for (const e of r) { if (!o.length || e.t - o[o.length - 1].t >= 0.8) o.push(e); else if (e.spd > o[o.length - 1].spd) o[o.length - 1] = e; }
  return o;
}
const SKIP = new Set(["t", "t_reach", "t_xstep"]);
const V = {}; for (const nm of Object.keys(VARS)) V[nm] = { vals: {}, pairs: {} };
const pct = (a, p) => { const s = a.slice().sort((x, y) => x - y); const i = (s.length - 1) * p / 100, lo = Math.floor(i), hi = Math.ceil(i); return s[lo] + (s[hi] - s[lo]) * (i - lo); };
let clips = 0;
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
  const h = JSON.parse(fs.readFileSync(path.join(dir, f))); const buf = fs.readFileSync(path.join(dir, f.replace(".json", ".f32")));
  const lm = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4); clips++;
  for (const [nm, fn] of Object.entries(mods)) {
    const b0 = evs(fn, lm, h.n, h.fps, 0), bm = evs(fn, lm, h.n, h.fps, -1), bp = evs(fn, lm, h.n, h.fps, 1);
    for (const e of b0) {
      const near = (L) => L.find((x) => x.side === e.side && Math.abs(x.t - e.t) < 0.2); const sm = near(bm), sp = near(bp);
      for (const [k, v] of Object.entries(e)) { if (SKIP.has(k) || typeof v !== "number" || !Number.isFinite(v)) continue; (V[nm].vals[k] = V[nm].vals[k] || []).push(v);
        for (const s of [sm, sp]) if (s && typeof s[k] === "number" && Number.isFinite(s[k])) (V[nm].pairs[k] = V[nm].pairs[k] || []).push([v, s[k]]); }
    }
  }
}
const out = { clips, variants: {} };
for (const [nm, d] of Object.entries(V)) {
  const res = {};
  for (const [k, v] of Object.entries(d.vals)) {
    const o = { n: v.length, p10: +pct(v, 10).toFixed(4), p25: +pct(v, 25).toFixed(4), p50: +pct(v, 50).toFixed(4), p75: +pct(v, 75).toFixed(4), p90: +pct(v, 90).toFixed(4) };
    const pr = d.pairs[k] || []; const sd = (x) => (x < o.p10 ? -1 : x > o.p90 ? 1 : 0); const fl = pr.filter((x) => sd(x[0]) !== 0);
    o.flagged_pairs = fl.length; if (fl.length) o.flag_kept_pct = +(100 * fl.filter((x) => sd(x[1]) === sd(x[0])).length / fl.length).toFixed(1);
    if (pr.length) o.same_verdict_pct = +(100 * pr.filter((x) => sd(x[1]) === sd(x[0])).length / pr.length).toFixed(1);
    res[k] = o;
  }
  out.variants[nm] = res;
}
fs.writeFileSync(outFile, JSON.stringify(out, null, 1)); console.log("clips", clips);
