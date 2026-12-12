// Candidate replacement for peakWristSpeedRelease3D's noisy single-sample
// "side" field: which wrist sweeps the largest ANGULAR ARC around the hip
// center from early-swing to release, instead of which wrist hits the
// highest single instantaneous speed sample. Integrates the whole motion
// (robust to one noisy frame) instead of keying on one peak sample.
import { readFileSync, readdirSync } from "node:fs";

const pt3 = p => p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z);
function jointBySuffix(frame, suffix) {
  const j = frame.joints ?? {};
  for (const key in j) if (key.includes(suffix)) return j[key];
  return undefined;
}
function hipCenter(frame) {
  const lh = jointBySuffix(frame, "left_hip"), rh = jointBySuffix(frame, "right_hip");
  if (!pt3(lh) || !pt3(rh)) return null;
  return { x: (lh.x + rh.x) / 2, z: (lh.z + rh.z) / 2 };
}
function angleAroundHip(frame, side) {
  const w = jointBySuffix(frame, side + "_wrist");
  const hc = hipCenter(frame);
  if (!pt3(w) || !hc) return null;
  return Math.atan2(w.z - hc.z, w.x - hc.x) * 180 / Math.PI;
}
function normalize(deg) { let d = deg % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; }

// Also compute the existing peak-speed method for side-by-side comparison.
function wristSpeedSeries3D(frames3D, side) {
  const pts = frames3D.map(f => ({ t: f.t, p: jointBySuffix(f, side + "_wrist") })).filter(x => pt3(x.p));
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    const dt = pts[i].t - pts[i - 1].t;
    if (dt <= 0) continue;
    const dx = pts[i].p.x - pts[i - 1].p.x, dy = pts[i].p.y - pts[i - 1].p.y, dz = pts[i].p.z - pts[i - 1].p.z;
    out.push({ t: pts[i].t, speed: Math.hypot(dx, dy, dz) / dt });
  }
  return out;
}

function sweepDeg(frames3D, release, side) {
  const sorted = [...frames3D].sort((a, b) => a.t - b.t);
  const early = sorted.find(f => angleAroundHip(f, side) != null);
  const atRelease = [...sorted].reverse().find(f => f.t <= release && angleAroundHip(f, side) != null)
    || sorted.find(f => angleAroundHip(f, side) != null && f.t >= release);
  if (!early || !atRelease) return null;
  const a0 = angleAroundHip(early, side), a1 = angleAroundHip(atRelease, side);
  if (a0 == null || a1 == null) return null;
  return normalize(a1 - a0);
}

// Ground truth confirmed by a human reviewer with direct knowledge of each
// thrower (not identity-tracking - just real labels, same as any other
// manually-labeled training data). First 4 from direct video-frame
// inspection (2026-12-11); next 9 confirmed directly by a reviewer who
// knows each thrower, after the frame-extraction script's chosen release
// times turned out NOT to show the actual release moment - see
// UNRELIABLE_RELEASE_TIME below.
const CONFIRMED = {
  "1780212674": "left", "1780212615": "left", "1771716142": "right", "1778038544": "left",
  "1768696024": "right", "1769895657": "right", "1769896749": "right", "1769896764": "right",
  "1771716344": "right", "1776629477": "right", "1778969014": "right", "1778969373": "right",
  "1783195053": "left",
};
// These 3 clips showed a different thrower at a separate event in earlier
// frame inspection (2026-12-11) - kept separate from CONFIRMED since no
// direct per-clip handedness review was done for them specifically.
const SEPARATE_EVENT_UNREVIEWED = new Set(["1778965480", "1778965585", "1778970129"]);
// Flag, not an exclusion list: the automated release-time estimate used to
// pick extraction frames was confirmed WRONG for these 9 clips (frames were
// "nowhere near representative" of each throw - not just wrong on
// handedness, wrong on timing). The CONFIRMED labels above are still good
// (a human read the handedness straight off the actual person in frame,
// independent of which split-second was captured), but releaseTime itself
// - computed the same way peakWristSpeedRelease3D() computes it in
// production - needs its own investigation before being trusted for
// anything timing-sensitive (throw-type detection will need a correct
// release time, not just a correct side).
const RELEASE_TIME_CONFIRMED_WRONG = new Set([
  "1768696024", "1769895657", "1769896749", "1769896764",
  "1771716344", "1776629477", "1778969014", "1778969373", "1783195053",
]);

const dir = "garage_data/pose3d_new";
const files = readdirSync(dir).filter(f => f.endsWith(".json"));
const results = [];
for (const file of files) {
  const data = JSON.parse(readFileSync(`${dir}/${file}`, "utf8"));
  const frames = data.frames ?? data;
  if (!Array.isArray(frames) || frames.length < 5) continue;
  const id = (file.match(/\d{8,}/) || [file])[0];

  const lSpeed = wristSpeedSeries3D(frames, "left"), rSpeed = wristSpeedSeries3D(frames, "right");
  const lPeak = lSpeed.length ? Math.max(...lSpeed.map(s => s.speed)) : -1;
  const rPeak = rSpeed.length ? Math.max(...rSpeed.map(s => s.speed)) : -1;
  if (lPeak < 0 && rPeak < 0) continue;
  const releaseTime = (lPeak >= rPeak ? lSpeed : rSpeed).reduce((a, b) => b.speed > a.speed ? b : a, { speed: -1 }).t;
  const peakSpeedSide = lPeak >= rPeak ? "left" : "right";

  const lSweep = sweepDeg(frames, releaseTime, "left");
  const rSweep = sweepDeg(frames, releaseTime, "right");
  if (lSweep == null || rSweep == null) continue;
  const sweepSide = Math.abs(lSweep) >= Math.abs(rSweep) ? "left" : "right";

  results.push({ id, peakSpeedSide, sweepSide, lSweep: lSweep.toFixed(1), rSweep: rSweep.toFixed(1), lPeak: lPeak.toFixed(2), rPeak: rPeak.toFixed(2) });
}

console.log("id              peakSpeedSide  sweepSide   lSweepDeg  rSweepDeg  lPeak  rPeak  note");
let peakCorrect = 0, sweepCorrect = 0, scored = 0;
for (const r of results) {
  const separateEvent = SEPARATE_EVENT_UNREVIEWED.has(r.id);
  const truth = CONFIRMED[r.id];
  let note = separateEvent ? "separate event, not individually reviewed" : (truth ? `truth=${truth}` : "unconfirmed");
  if (truth && RELEASE_TIME_CONFIRMED_WRONG.has(r.id)) note += " [release-time was wrong for frame extraction - see comment]";
  if (truth) {
    scored++;
    if (r.peakSpeedSide === truth) peakCorrect++;
    if (r.sweepSide === truth) sweepCorrect++;
    if (r.peakSpeedSide !== truth || r.sweepSide !== truth) note += ` | peak=${r.peakSpeedSide === truth ? "OK" : "WRONG"} sweep=${r.sweepSide === truth ? "OK" : "WRONG"}`;
  }
  console.log(`${r.id}  ${r.peakSpeedSide.padEnd(13)}  ${r.sweepSide.padEnd(10)}  ${r.lSweep.padStart(8)}  ${r.rSweep.padStart(8)}  ${r.lPeak.padStart(5)}  ${r.rPeak.padStart(5)}  ${note}`);
}
console.log(`\nOn ${scored} confirmed-ground-truth clips: peak-speed method ${peakCorrect}/${scored}, sweep-angle method ${sweepCorrect}/${scored}`);
