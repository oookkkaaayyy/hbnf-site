// One-off diagnostic (not part of the production pipeline) for the
// hand-detection ("side") bug flagged in VISION_ROADMAP_20261211.md Phase E:
// peakWristSpeedRelease3D's side field calls "left" on 8/16 real clips from a
// predominantly right-handed thrower, but Andrew confirmed only 2 (1780212674,
// 1780212615) are genuinely left-hand throws. This script recomputes BOTH
// wrists' speed series for every real clip in garage_data/pose3d_new,
// independent of release_checks_3d.mjs's internal (non-exported) helpers, to
// see what actually distinguishes a true throwing-arm peak from whatever the
// "wrong" side is picking up, using real data only - no invented thresholds
// tested against anything but this real, already-ground-truthed set.
import { readFileSync, readdirSync } from "node:fs";

const pt3 = p => p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z);

function jointBySuffix(frame, suffix) {
  const j = frame.joints ?? {};
  for (const key in j) if (key.toLowerCase().includes(suffix)) return j[key];
  return undefined;
}
function wristSpeedSeries3D(frames3D, side) {
  const suffix = side + "_wrist";
  const pts = [];
  for (const f of frames3D) {
    const w = jointBySuffix(f, suffix);
    if (pt3(w) && Number.isFinite(f.t)) pts.push({ t: f.t, x: w.x, y: w.y, z: w.z });
  }
  pts.sort((a, b) => a.t - b.t);
  const series = [];
  for (let i = 1; i < pts.length; i++) {
    const dt = pts[i].t - pts[i - 1].t;
    if (dt <= 0 || dt > 0.2) continue;
    const dist = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y, pts[i].z - pts[i - 1].z);
    series.push({ t: (pts[i].t + pts[i - 1].t) / 2, speed: dist / dt });
  }
  return series;
}

// Ground truth from Andrew (VISION_ROADMAP_20261211.md Phase E "side-detection
// reliability" section): predominantly right-handed; only these 2 (of the 16
// scored clips) are confirmed genuinely left-hand throws.
const CONFIRMED_LEFT_HANDED = new Set(["1780212674", "1780212615"]);

const dir = "garage_data/pose3d_new";
const files = readdirSync(dir).filter(f => f.endsWith(".json"));
const results = [];

for (const file of files) {
  const id = file.replace(/^pose3d_/, "").replace(/\.json$/, "");
  const raw = JSON.parse(readFileSync(`${dir}/${file}`, "utf8"));
  const frames = raw.frames ?? raw.pose3d ?? raw;
  if (!Array.isArray(frames) || frames.length < 3) continue;

  const sides = ["right", "left"].map(side => {
    const series = wristSpeedSeries3D(frames, side);
    if (series.length < 3) return { side, n: 0 };
    let peak = series[0];
    for (const p of series) if (p.speed > peak.speed) peak = p;
    const speeds = series.map(p => p.speed).slice().sort((a, b) => a - b);
    const median = speeds[Math.floor(speeds.length / 2)] || 1e-6;
    // Sustained-cluster width: how many consecutive-in-time samples stay
    // within 70% of this side's own peak, centered on the peak - the
    // candidate discriminator: is the high-speed window broad (real swing)
    // or a 1-2 frame spike (likely a detection/counter-swing artifact)?
    const cluster = series.filter(p => Math.abs(p.t - peak.t) <= 0.3 && p.speed >= peak.speed * 0.7);
    return { side, n: series.length, peakSpeed: peak.speed, peakT: peak.t, median, clusterSize: cluster.length };
  });

  const [r, l] = sides;
  const winner = (r.peakSpeed ?? -1) >= (l.peakSpeed ?? -1) ? "right" : "left";
  const truth = CONFIRMED_LEFT_HANDED.has(id) ? "left" : "right";
  results.push({ id, winner, truth, correct: winner === truth, right: r, left: l });
}

results.sort((a, b) => a.correct - b.correct);
for (const r of results) {
  console.log(
    `${r.id}  winner=${r.winner}  truth=${r.truth}  ${r.correct ? "OK " : "BAD"}  ` +
    `| R peak=${r.right.peakSpeed?.toFixed(2)} cluster=${r.right.clusterSize} ` +
    `| L peak=${r.left.peakSpeed?.toFixed(2)} cluster=${r.left.clusterSize}`
  );
}
const bad = results.filter(r => !r.correct);
console.log(`\n${results.length - bad.length}/${results.length} correct by raw-peak-speed (current production logic).`);

// Candidate alternative: pick the side with the LARGER sustained cluster
// instead of the larger raw peak (hypothesis: a brief off-arm/counter-swing
// spike has a narrow cluster; the real throwing arm sustains speed longer).
let clusterCorrect = 0;
for (const r of results) {
  const winner2 = (r.right.clusterSize ?? -1) >= (r.left.clusterSize ?? -1) ? "right" : "left";
  if (winner2 === r.truth) clusterCorrect++;
}
console.log(`${clusterCorrect}/${results.length} correct by larger-sustained-cluster instead.`);
