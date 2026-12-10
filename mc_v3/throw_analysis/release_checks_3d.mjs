// 3D upgrades to the two checks release_checks.mjs flagged approximate2D:true.
// Reads Pose3DSample frames (schema hbnf-vision-pose3d-v1, camera-relative
// meters) produced by PoseClipReader.extract3D via PoseExtractCLI's `3d` mode.
//
// JOINT NAMES: taken verbatim from a real compiled run against a real throw
// clip on 2026-12-09 (180 frames, 167 with a detected person), not guessed:
// human_root_3D, human_spine_3D, human_center_shoulder_3D, human_center_head_3D,
// human_top_head_3D, human_{left,right}_{shoulder,elbow,wrist,hip,knee,ankle}_3D.
// There is no wrist-roll or hand-orientation joint in this list - forearm
// *direction* stability (below) is the closest available proxy to true wrist
// roll, not a measurement of roll itself.
//
// AXIS CONVENTION: Apple's docs describe the origin as root-relative but do
// not spell out which axis is "up". Inferred from the real sample data itself
// (not assumed): hips sit near y=0, the ankles are strongly negative y ->
// y is vertical (feet-down). x/z form the horizontal (transverse) plane.
// CONFIRMED 2026-12-09 against a second real clip, shot from a materially
// different outdoor camera angle/distance than the original indoor clip
// (clip_1778965480, 359 raw frames / 311 with a detected person): hip y
// stayed pinned near 0 and both ankles sat consistently ~-0.46 to -0.17
// across all 311 frames, matching the original clip's pattern exactly.
// rotationState3D/wristStability3D below only use the horizontal (x,z)
// plane or a sign-agnostic 3D vector angle, so this convention was never
// load-bearing for either check's current math; it matters for any future
// check that reasons about vertical direction directly.
// OBSERVATION (not yet understood, does not affect current checks): in the
// same confirmation clip, human_center_head_3D sat *below* human_center_
// shoulder_3D in y on all 311 frames (head mean y=0.107, shoulder mean
// y=0.274 - a stable ~0.17 gap, not dynamic posture). Neither check here
// reads head/top_head joints, so this doesn't block anything today, but
// flag it before any future check uses those two joints together.
// A third real clip (clip_1773796714) was also run but returned a person
// in only 2 of 180 frames (camera too far/small in frame for Vision's
// detector) - too sparse to use for confirmation either way.

const pt3 = p => p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z);
const withheld = reason => ({ status: "withheld", reason, value: null });

function nearestFrame3D(frames, t) {
  let best = null, bestDelta = Infinity;
  for (const f of frames) {
    const d = Math.abs(f.t - t);
    if (d < bestDelta) { bestDelta = d; best = f; }
  }
  return best;
}

function joint3D(frame, suffix) {
  const j = frame.joints ?? {};
  for (const key in j) if (key.includes(suffix)) return j[key];
  return undefined;
}

// Signed angle (degrees) between two vectors projected onto the horizontal
// (x,z) plane, i.e. rotation around the vertical axis. Positive/negative
// sign follows atan2 convention; only the magnitude and its change over time
// are used below, so the sign convention doesn't need to match any external
// reference.
function horizontalAngleDeg(ax, az, bx, bz) {
  return Math.atan2(az, ax) * 180 / Math.PI - Math.atan2(bz, bx) * 180 / Math.PI;
}
function normalizeAngle(deg) {
  let d = deg % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

// 4 (3D). Shoulder-hip separation angle ("X-factor" in throwing/golf
// biomechanics research) at release: the real rotational-sequencing signal
// the 2D shoulder-width-foreshortening proxy was standing in for.
export function rotationState3D(frames3D, release) {
  const f = nearestFrame3D(frames3D, release);
  if (!f) return withheld("missing release 3D frame");
  const xFactorAt = fr => {
    const ls = joint3D(fr, "left_shoulder"), rs = joint3D(fr, "right_shoulder");
    const lh = joint3D(fr, "left_hip"), rh = joint3D(fr, "right_hip");
    if (![ls, rs, lh, rh].every(pt3)) return null;
    return normalizeAngle(horizontalAngleDeg(ls.x - rs.x, ls.z - rs.z, lh.x - rh.x, lh.z - rh.z));
  };
  // Same bugfix as release_checks.mjs's 2D rotationState(): take the earliest
  // frame that actually has shoulder/hip joints, not literally frame 0 (which
  // in real clips is often "no-person" before the thrower steps into view).
  const earlyFrames = frames3D.filter(fr => fr.t < release).sort((a, b) => a.t - b.t);
  let atEarly = null;
  for (const ef of earlyFrames) { const v = xFactorAt(ef); if (v != null) { atEarly = v; break; } }
  const atRelease = xFactorAt(f);
  if (atRelease == null || atEarly == null) return withheld("shoulder/hip joints missing in 3D frame");
  // How much shoulder-hip separation remains at release vs. early in the
  // swing: separation that has already collapsed toward 0 by release means
  // the hips and shoulders are already square to the target (rotated-through
  // early); separation that is still as large as early in the swing (or
  // larger) means the body is still side-on at release.
  const collapsedFraction = 1 - Math.abs(atRelease) / (Math.abs(atEarly) || 1e-6);
  let label = "release timing looks on-time";
  if (collapsedFraction > 0.6) label = "early release tendency (rounding; hips/shoulders already square at release)";
  else if (collapsedFraction < 0.15) label = "late release tendency (griplock; still side-on at release)";
  return {
    status: "ok", approximate2D: false,
    shoulderHipSeparationAtReleaseDeg: Math.round(atRelease * 10) / 10,
    shoulderHipSeparationEarlyDeg: Math.round(atEarly * 10) / 10,
    label,
    source: "3D shoulder-hip separation angle (X-factor) at release vs. early swing; rounding-direction rule",
  };
}

// 3 (3D). Forearm-direction stability through release, in true 3D instead of
// 2D positional jitter. Still not literal wrist roll (no hand-orientation
// joint exists in this API) - it is the angular stability of the elbow->wrist
// vector, which off-axis wrist breakdown at release would disturb.
export function wristStability3D(frames3D, release) {
  // Window width scales to this clip's own frame spacing (real extraction
  // runs have varied: ~0.04s/frame at stride 4 in the first real 3D clip,
  // vs. the 2D path's original fixed 60ms window tuned for a different
  // stride/framerate) so at least 3 samples land in the window regardless.
  const sortedT = frames3D.map(f => f.t).sort((a, b) => a - b);
  const gaps = [];
  for (let i = 1; i < sortedT.length; i++) gaps.push(sortedT[i] - sortedT[i - 1]);
  gaps.sort((a, b) => a - b);
  const medianGap = gaps[Math.floor(gaps.length / 2)] || 0.033;
  const halfWindow = Math.max(0.03, medianGap * 2);
  const window = frames3D.filter(f => f.t >= release - halfWindow && f.t <= release + halfWindow);
  if (window.length < 3) return withheld("insufficient 3D frames around release");
  const forearmVec = f => {
    const elbow = joint3D(f, "elbow"), wrist = joint3D(f, "wrist");
    return pt3(elbow) && pt3(wrist) ? { x: wrist.x - elbow.x, y: wrist.y - elbow.y, z: wrist.z - elbow.z } : null;
  };
  const vecs = window.map(forearmVec);
  if (!vecs.every(v => v)) return withheld("elbow/wrist joints missing in 3D window");
  const angleBetween = (a, b) => {
    const dot = a.x * b.x + a.y * b.y + a.z * b.z;
    const mag = Math.hypot(a.x, a.y, a.z) * Math.hypot(b.x, b.y, b.z) || 1e-6;
    return Math.acos(Math.max(-1, Math.min(1, dot / mag))) * 180 / Math.PI;
  };
  const deltas = [];
  for (let i = 1; i < vecs.length; i++) deltas.push(angleBetween(vecs[i], vecs[i - 1]));
  const maxDelta = Math.max(...deltas);
  const earlier = frames3D.filter(f => f.t < release - 0.3 && f.t >= release - 0.5).map(forearmVec).filter(v => v);
  if (earlier.length < 3) return withheld("insufficient earlier 3D frames for baseline");
  const earlierDeltas = [];
  for (let i = 1; i < earlier.length; i++) earlierDeltas.push(angleBetween(earlier[i], earlier[i - 1]));
  const baseline = earlierDeltas.reduce((a, b) => a + b, 0) / earlierDeltas.length || 1e-6;
  const ratio = maxDelta / baseline;
  const label = ratio > 1.8 ? "unstable at release (possible off-axis wobble)" : "stable at release";
  return {
    status: "ok", approximate2D: false,
    forearmAngularJitterRatioToBaseline: Math.round(ratio * 100) / 100,
    label,
    source: "3D forearm-direction angular stability at release vs. earlier swing baseline; wrist-roll-causes-OAT rule",
  };
}

export function runReleaseChecks3D(frames3D, release) {
  return {
    schema: "hbnf-release-checks-3d-v1",
    wristStabilityAtRelease3D: wristStability3D(frames3D, release),
    rotationStateAtRelease3D: rotationState3D(frames3D, release),
  };
}

// Candidate release-TIME estimator (not a form check). Does not require any
// 2D disc or wrist tracking (core.mjs's releaseCandidate) or Apple Vision 2D
// joints - only the 3D joints already produced by PoseExtractCLI's `3d` mode,
// so it runs on any clip that already has a pose3d_*.json. Heuristic basis:
// peak hand (wrist) speed as a proxy for release is a standard throwing-
// biomechanics signal (the hand reaches its highest linear speed at or near
// release in most overhand/sidearm throwing motions), not a measurement of
// the disc leaving the hand itself. NEVER ground-truth validated here - no
// clip run through this function has a confirmed true release timestamp to
// check against (TechDisc exports in hand so far don't carry a per-frame
// release time, only aggregate throw stats). status is always "research-only"
// to match core.mjs's vocabulary for unvalidated heuristics; this function
// must never be wired into anything shown to a player (requiresHumanReview
// stays true downstream regardless of which release-time source is used).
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
    if (dt <= 0 || dt > 0.2) continue; // skip gaps too large for a sane finite difference
    const dist = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y, pts[i].z - pts[i - 1].z);
    series.push({ t: (pts[i].t + pts[i - 1].t) / 2, speed: dist / dt });
  }
  return series;
}

export function peakWristSpeedRelease3D(frames3D) {
  if (!Array.isArray(frames3D) || frames3D.length < 3) {
    return withheld("insufficient 3D frames for wrist-speed release estimate");
  }
  const sides = ["right", "left"].map(side => ({ side, series: wristSpeedSeries3D(frames3D, side) }));
  const all = sides.flatMap(s => s.series.map(p => ({ ...p, side: s.side })));
  if (all.length < 5) return withheld("left/right wrist joints missing in 3D data");
  const speeds = all.map(p => p.speed).slice().sort((a, b) => a - b);
  const median = speeds[Math.floor(speeds.length / 2)] || 1e-6;
  let peak = all[0];
  for (const p of all) if (p.speed > peak.speed) peak = p;
  // Absolute floor first: with a near-still wrist the median speed rounds
  // toward 0, which can make even sub-centimeter-per-frame pose jitter look
  // like a huge ratio-to-baseline. A real disc-golf release wrist speed is
  // several m/s at minimum, so a peak below this floor is pose noise, not a
  // throw, whatever the ratio says.
  if (peak.speed < 1) {
    return withheld("peak wrist speed too low to be a plausible release candidate");
  }
  const ratio = peak.speed / (median || 1e-6);
  if (!Number.isFinite(ratio) || ratio < 2) {
    return withheld("no distinct wrist-speed peak - ambiguous release candidate");
  }
  const clusterWindow = all.filter(p => p.side === peak.side && Math.abs(p.t - peak.t) <= 0.3 && p.speed >= peak.speed * 0.7);
  return {
    status: "research-only",
    release: Math.round(peak.t * 1000) / 1000,
    side: peak.side,
    peakSpeedMps: Math.round(peak.speed * 100) / 100,
    baselineMedianMps: Math.round(median * 100) / 100,
    ratioToBaseline: Math.round(ratio * 100) / 100,
    nearbyHighSamples: clusterWindow.length,
    reason: "peak 3D wrist speed heuristic - not ground-truth validated; use only as a candidate release-time estimate pending real validation against a known-true release timestamp",
    source: "peak Euclidean 3D wrist speed (finite difference) across both wrists",
  };
}
