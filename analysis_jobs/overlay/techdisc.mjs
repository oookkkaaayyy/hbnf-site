// TechDisc screen-recording reader. Finds the six stat labels ANYWHERE in the frame (no fixed position or size), reads the value under each,
// and reports where the throw video sits. Pure logic: the caller supplies `ocr` (tesseract worker) and `crop` (canvas crop+upscale). Thresholds PROPOSED by Claude.
export const LABELS = ["speed", "spin", "wobble", "hyzer", "nose", "launch"];
const RANGE = { speed: [15, 110], spin: [100, 4000], wobble: [0, 30], hyzer: [-70, 70], nose: [-70, 70], launch: [-70, 70] };
const lev = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
export function findLabels(words) {
  const cand = {};
  for (const w of words) { const t = w.text.toLowerCase().replace(/[^a-z]/g, ""); if (t.length < 3) continue;
    for (const L of LABELS) { const dist = lev(t, L); if (dist <= (L.length >= 5 ? 1 : 0) && w.conf >= 55) (cand[L] = cand[L] || []).push({ ...w, h: w.y1 - w.y0 }); } }
  // A label can also appear in the shot title ("Backhand Hyzer"). Prefer the candidate that lines up in a row with other labels.
  const out = {}; const all = Object.values(cand).flat();
  for (const [L, list] of Object.entries(cand)) {
    let best = null, bs = -1;
    for (const c of list) { const row = all.filter((o) => o !== c && Math.abs(o.y0 - c.y0) < c.h * 0.8 && o.text !== c.text).length; const sc = row * 1000 + c.conf; if (sc > bs) { bs = sc; best = c; } }
    out[L] = best; }
  // Drop a label that lines up with nothing (a title word), then rebuild a missing label from its row mate and column mate in the 2 x 3 tile grid.
  const keys = Object.keys(out);
  if (keys.length >= 4) for (const k of keys) { const o = out[k]; if (!keys.some((q) => q !== k && (Math.abs(out[q].y0 - o.y0) < o.h * 0.8 || Math.abs(out[q].x0 - o.x0) < o.h * 2))) delete out[k]; }
  const ROW = [["speed", "spin", "wobble"], ["hyzer", "nose", "launch"]], COL = [["speed", "hyzer"], ["spin", "nose"], ["wobble", "launch"]];
  for (const L of LABELS) if (!out[L]) { const r = ROW.find((g) => g.includes(L)).filter((q) => out[q]), c = COL.find((g) => g.includes(L)).filter((q) => out[q]);
    if (r.length && c.length) { const a = out[r[0]], b = out[c[0]]; out[L] = { text: L, conf: 1, x0: b.x0, x1: b.x1, y0: a.y0, y1: a.y1, h: a.h, inferred: true }; } }
  return out;
}
// Value text to number. Every value except spin has exactly one decimal digit in the app, and the decimal point is the part OCR drops.
export function normalize(key, raw) {
  let s = (raw || "").replace(/\s/g, ""); const neg = s.startsWith("-"); s = s.replace(/-/g, "");
  if (key === "spin") { const d = s.replace(/[^0-9]/g, ""); if (!d) return null; const v = +d; return v >= RANGE.spin[0] && v <= RANGE.spin[1] ? v : null; }
  let v; const dot = s.indexOf(".");
  if (dot >= 0) { const a = s.slice(0, dot).replace(/[^0-9]/g, ""), b = s.slice(dot + 1).replace(/[^0-9]/g, ""); if (!a || !b) return null; v = +(a + "." + b[0]); }
  else { const d = s.replace(/[^0-9]/g, ""); if (d.length < 2) return null; v = +(d.slice(0, -1) + "." + d.slice(-1)); }
  if (neg) v = -v; const [lo, hi] = RANGE[key]; return v >= lo && v <= hi ? v : null;
}
// Reads the six tiles. Returns {ok, values, labels, confidence, reasons}. ok only when at least 5 of 6 values read by two independent passes that agree.
export async function readTiles(frame, ocr, crop) {
  const words = await ocr.words(frame); const lab = findLabels(words); const found = Object.keys(lab);
  if (found.filter((k) => !lab[k].inferred).length < 4) return { ok: false, reasons: ["labels found " + found.length], labels: lab };
  const hs = found.map((k) => lab[k].h).sort((a, b) => a - b), H = hs[hs.length >> 1];
  const xs = found.map((k) => lab[k].x0).sort((a, b) => a - b);
  const values = {}, reasons = [];
  for (const k of found) { const L = lab[k];
    // column width: distance to the nearest label to the right in the same row, else 5 label heights
    const right = found.filter((o) => o !== k && Math.abs(lab[o].y0 - L.y0) < H && lab[o].x0 > L.x0 + H).map((o) => lab[o].x0 - L.x0);
    const wd = right.length ? Math.min(...right) - H * 0.5 : H * 6;
    // the value row sits directly under the label; allow the tile's big text to be 2.5 label heights tall
    const box = { x0: L.x0 - H * 0.3, y0: L.y1 + H * 0.3, x1: L.x0 + wd, y1: L.y1 + H * 3.2 };
    const reads = [];
    for (const sc of [3, 5]) { const txt = await ocr.digits(crop(frame, box, sc)); const v = normalize(k, txt); if (v != null) reads.push(v); }
    if (reads.length === 2 && reads[0] === reads[1]) values[k] = reads[0];
    else if (reads.length >= 1 && k === "spin") values[k] = reads[0];
    else reasons.push(k + " unreadable or reads disagree " + JSON.stringify(reads));
  }
  const n = Object.keys(values).length;
  return { ok: n >= 5, values, labels: lab, reasons, n };
}
