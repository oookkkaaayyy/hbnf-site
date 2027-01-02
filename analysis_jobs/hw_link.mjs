// Strongest throw event per clip, all numeric measures. Usage: node hw_link.mjs <analyzer.mjs> <dir> <out.json>
import fs from "fs"; import path from "path";
const [an, dir, out] = process.argv.slice(2);
const { eventsFrom } = await import(path.resolve(an));
const res = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
  const h = JSON.parse(fs.readFileSync(path.join(dir, f))); const buf = fs.readFileSync(path.join(dir, f.replace(".json", ".f32")));
  const lm = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4);
  let r = []; try { r = eventsFrom(lm, h.n, h.fps); } catch (e) {}
  if (!r.length) continue; r.sort((a, b) => b.spd - a.spd); const e = r[0]; const o = {};
  for (const [k, v] of Object.entries(e)) if (typeof v === "number" && Number.isFinite(v)) o[k] = v; o.shot = e.shot_type || null; o.side = e.side || null;
  res[h.name] = o;
}
fs.writeFileSync(out, JSON.stringify(res)); console.log("clips", Object.keys(res).length);
