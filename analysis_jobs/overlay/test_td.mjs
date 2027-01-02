import { createWorker } from "tesseract.js"; import sharp from "sharp"; import { readTiles } from "./techdisc.mjs";
const opt = { langPath: "./node_modules/@tesseract.js-data/eng/4.0.0_best_int", gzip: true, cachePath: "/tmp/tc" };
const wW = await createWorker("eng", 1, opt), wD = await createWorker("eng", 1, opt);
await wD.setParameters({ tessedit_char_whitelist: "0123456789.,-", tessedit_pageseg_mode: "7" });
await wW.setParameters({ tessedit_pageseg_mode: "11" });
import { findLabels } from "./techdisc.mjs";
const one = async (buf, k) => { const b = k === 1 ? buf : await sharp(buf).resize({ width: Math.round((await sharp(buf).metadata()).width * k), kernel: "lanczos3" }).png().toBuffer(); const { data } = await wW.recognize(b, {}, { blocks: true }); const o = []; for (const bl of data.blocks || []) for (const p of bl.paragraphs) for (const l of p.lines) for (const w of l.words) o.push({ text: w.text, conf: w.confidence, x0: w.bbox.x0 / k, y0: w.bbox.y0 / k, x1: w.bbox.x1 / k, y1: w.bbox.y1 / k }); return o; };
async function tiled(buf, cols, rows) { const m = await sharp(buf).metadata(); const tw = Math.ceil(m.width / cols * 1.4), th = Math.ceil(m.height / rows * 1.4); const o = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const left = Math.min(m.width - tw, Math.round(c * (m.width - tw) / Math.max(1, cols - 1))), top = Math.min(m.height - th, Math.round(r * (m.height - th) / Math.max(1, rows - 1)));
    const t = await sharp(buf).extract({ left, top, width: tw, height: th }).png().toBuffer(); const { data } = await wW.recognize(t, {}, { blocks: true });
    for (const bl of data.blocks || []) for (const p of bl.paragraphs) for (const l of p.lines) for (const x of l.words) o.push({ text: x.text, conf: x.confidence, x0: x.bbox.x0 + left, y0: x.bbox.y0 + top, x1: x.bbox.x1 + left, y1: x.bbox.y1 + top }); }
  return o; }
const ocr = { words: async (f) => { const w = (await sharp(f.buf).metadata()).width; let best = [], bn = -1; for (const k of (w < 500 ? [2, 3, 1] : w < 900 ? [1, 2] : w < 1400 ? [1, 0.6] : [0.5, 1])) { const o = await one(f.buf, k); const n = Object.keys(findLabels(o)).length; if (n > bn) { bn = n; best = o; } if (n >= 6) break; } if (bn < 5) for (const [c, r] of [[2, 3], [3, 4]]) { const o = await tiled(f.buf, c, r); const n = Object.keys(findLabels(o)).length; if (n > bn) { bn = n; best = o; } if (n >= 6) break; } return best; },
  digits: async (buf) => (await wD.recognize(buf)).data.text.trim() };
// crop is async in node (sharp); wrap: readTiles awaits ocr.digits(crop(...)), so crop returns a promise
const mk = (buf) => ({ buf });
const crop = async (frame, b, sc) => { const w = Math.max(8, Math.round(b.x1 - b.x0)), h = Math.max(8, Math.round(b.y1 - b.y0));
  const up = await sharp(frame.buf).extract({ left: Math.max(0, Math.round(b.x0)), top: Math.max(0, Math.round(b.y0)), width: w, height: h }).greyscale().resize({ width: w * sc, kernel: "lanczos3" }).raw().toBuffer({ resolveWithObject: true });
  const d = up.data, n = d.length, srt = Uint8Array.from(d).sort(), bg = srt[n >> 1], out = Buffer.alloc(n);
  // keep only strongly contrasting pixels (the big digits); faint units like DEG or MPH and tile edges drop out. Works for light and dark themes.
  for (let i = 0; i < n; i++) out[i] = Math.abs(d[i] - bg) > 85 ? 0 : 255;
  return sharp(out, { raw: { width: up.info.width, height: up.info.height, channels: 1 } }).extend({ top: 12, bottom: 12, left: 12, right: 12, background: { r: 255, g: 255, b: 255 } }).png().toBuffer(); };
const asyncCrop = (frame, b, sc) => crop(frame, b, sc);
const src = "f_1.2.png"; const base = await sharp(src).png().toBuffer();
const V = {
  original: base,
  small_0_55: await sharp(base).resize({ width: Math.round(648 * 0.55) }).png().toBuffer(),
  small_0_4: await sharp(base).resize({ width: Math.round(648 * 0.4) }).png().toBuffer(),
  big_1_6: await sharp(base).resize({ width: Math.round(648 * 1.6) }).png().toBuffer(),
  on_phone_canvas: await sharp({ create: { width: 1170, height: 2532, channels: 3, background: { r: 30, g: 30, b: 34 } } }).composite([{ input: await sharp(base).resize({ width: 1000 }).png().toBuffer(), left: 85, top: 420 }]).png().toBuffer(),
  cropped_top: await sharp(base).extract({ left: 0, top: 0, width: 648, height: 586 }).resize({ width: 900 }).png().toBuffer(),
  jpeg_q40: await sharp(base).jpeg({ quality: 40 }).toBuffer(),
  garage_no_overlay: await sharp("/home/claude/w/ov/1771384844_img7.jpg").png().toBuffer(),
};
const truth = { speed: 72.2, spin: 1096, wobble: 2.1, hyzer: 5.7, nose: 5.4, launch: -1.6 };
const orig = ocr.digits; const wrap = { words: ocr.words, digits: (p) => Promise.resolve(p).then(orig) };
for (const [k, buf] of Object.entries(V)) { const t0 = Date.now(); const r = await readTiles(mk(buf), wrap, asyncCrop);
  const bad = Object.entries(r.values || {}).filter(([a, v]) => v !== truth[a]).map(([a, v]) => a + "=" + v);
  console.log(k.padEnd(18), r.ok ? "OK " : "NO ", "n=" + (r.n ?? 0), "wrong:", JSON.stringify(bad), (r.reasons || []).join(";").slice(0, 90), Date.now() - t0 + "ms"); }
await wW.terminate(); await wD.terminate();
