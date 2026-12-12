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
//
// CHECKS IN THIS FILE, what each actually measures (no synthesis/description-
// only checks; every one below is a literal vector/angle/derivative computed
// from real joint coordinates):
//   rotationState3D       - hip-shoulder separation angle ("X-factor") at
//                            release vs. early in swing (two-point snapshot).
//   wristStability3D       - forearm-vector angular jitter at release vs. a
//                            pre-release baseline (proxy for wrist-roll OAT).
//   kineticChainSequencing3D - proximodistal summation-of-speed check: finds
//                            each segment's (hip/shoulder/elbow/wrist) own
//                            peak angular (or linear, for wrist) velocity
//                            TIME via finite differencing, and verifies they
//                            occur in hip->shoulder->elbow->wrist order. This
//                            is the actual mechanical content behind "coil"
//                            and "arm moving independently of the body" -
//                            numeric peak-timing order, not a description.
//   bracePlantTiming3D     - front-ankle vertical-speed settling time (plant)
//                            vs. throw-side wrist-acceleration onset time
//                            (2nd derivative of wrist speed); a pure frame-
//                            order comparison, the single most directly
//                            detectable fault from the Overthrow 3,130-review
//                            dataset ("throwing before the foot is planted").
//   xStepGeometry3D         - crossover-step detection via the signed
//                            horizontal cross-product of hip-center-to-ankle
//                            vectors (camera-orientation-independent, unlike
//                            a raw x-coordinate comparison); counts sign
//                            flips during the approach window and reports
//                            the stagger distance at the first one.
//   headStability3D        - head-joint's own vertical range/shift (early
//                            baseline vs. swing window) plus horizontal
//                            drift; deliberately never compared against the
//                            shoulder joint (see the head/shoulder-offset
//                            OBSERVATION above - that offset is fixed, not
//                            postural, so cross-joint comparison would be
//                            wrong here).
// NOT MEASURABLE from this joint set, documented rather than silently
// skipped: grip (no hand/finger joints exist in Apple Vision's 3D output
// here - grip can only be inferred indirectly via its correlation with
// TechDisc's nose-angle number, never observed directly from pose).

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
  // PHASE D (2026-12-11, see PHASE_D_THRESHOLD_SOURCING_20261211.md): this is
  // disc golf's analog of golf's "X-Factor". Golf literature gives real
  // numeric X-Factor values (TPI average ~42deg; NISMAT proficient golfers
  // 56+-6deg at top of backswing vs 36+-5deg at impact; McLean 1992 long- vs
  // short-hitters 38deg vs 24deg) and discus throwing (Leigh & Yu, ISBS 2005)
  // found hip-shoulder/shoulder-arm leading angles correlate with throw
  // performance - real evidence the underlying mechanic (separation
  // collapsing toward release = power already spent) matters for rotational
  // throws generally. But golf's stance-rooted swing and discus's different
  // release geometry are adjacent analogs, not disc-golf-confirmed numbers;
  // importing them directly would repeat the baseball-overreliance mistake
  // the roadmap flagged. Using a relative collapsed-fraction (this clip's own
  // early-vs-release ratio) instead of an absolute degree cutoff already
  // avoids that trap. The 0.6/0.15 fraction cutoffs below are this project's
  // own tuning, not literature-sourced.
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
  // PHASE D (2026-12-11): self-calibrating by design (this clip's own baseline),
  // not an absolute literature cutoff. See PHASE_D_THRESHOLD_SOURCING_20261211.md.
  const label = ratio > 1.8 ? "unstable at release (possible off-axis wobble)" : "stable at release";
  return {
    status: "ok", approximate2D: false,
    forearmAngularJitterRatioToBaseline: Math.round(ratio * 100) / 100,
    label,
    source: "3D forearm-direction angular stability at release vs. earlier swing baseline; wrist-roll-causes-OAT rule",
  };
}

// 5 (3D). Kinetic-chain sequencing ("proximodistal summation of speed":
// Putnam 1993 and the throwing/pitching-biomechanics literature generally -
// each body segment should reach its own peak angular velocity AFTER the
// segment proximal to it, hip before shoulder before elbow before wrist).
// This is the actual mechanical content behind "coil" and "arm independent
// of the body" as literal, numeric peak-timing order, not a description.
//
// Each segment's signal:
//   hip / shoulder: signed horizontal-plane angle of that segment's own
//     left-right joint vector (same atan2 construction as rotationState3D,
//     applied to ONE segment instead of their difference), differentiated
//     to angular velocity; peak = time of max |angular velocity|.
//   elbow: three-point angle at the elbow (shoulder-elbow-wrist, law of
//     cosines on the two forearm/upperarm vectors), differentiated the same
//     way; peak = time of max |extension angular velocity|.
//   wrist: peak linear speed (existing wristSpeedSeries3D for the throwing
//     side only, not both sides, since this check needs one arm's own
//     sequence, not a global speed peak that could land on the off-arm).
// PHASE D (2026-12-11, see PHASE_D_THRESHOLD_SOURCING_20261211.md): this check
// needed no re-sourcing - it tests peak-timing ORDER, not a magnitude cutoff,
// so there is no number to source. Jackson & Tanner document proximodistal
// (shoulder-then-elbow-then-wrist) sequencing directly in disc golf drives,
// and Putnam's proximodistal summation-of-speed principle is the general
// mechanical basis (both cited in VISION_ROADMAP_20261211.md). This is the
// correctly-built case Phase C already identified as needing no fix.
function angleSeries(frames3D, vecFn) {
  const pts = [];
  for (const f of frames3D) {
    if (!Number.isFinite(f.t)) continue;
    const v = vecFn(f);
    if (!v) continue;
    pts.push({ t: f.t, angle: horizontalAngleDeg(v.ax, v.az, 1, 0) });
  }
  pts.sort((a, b) => a.t - b.t);
  return pts;
}
function peakAngularVelocity(series) {
  if (series.length < 3) return null;
  let best = null, bestAbs = -1;
  for (let i = 1; i < series.length; i++) {
    const dt = series[i].t - series[i - 1].t;
    if (dt <= 0 || dt > 0.2) continue;
    const dAngle = normalizeAngle(series[i].angle - series[i - 1].angle);
    const omega = dAngle / dt;
    const tMid = (series[i].t + series[i - 1].t) / 2;
    if (Math.abs(omega) > bestAbs) { bestAbs = Math.abs(omega); best = { t: tMid, omega }; }
  }
  return best;
}
function elbowAngleSeries3D(frames3D, side) {
  const pts = [];
  for (const f of frames3D) {
    if (!Number.isFinite(f.t)) continue;
    const sh = joint3D(f, side + "_shoulder"), el = joint3D(f, side + "_elbow"), wr = joint3D(f, side + "_wrist");
    if (![sh, el, wr].every(pt3)) continue;
    const upper = { x: sh.x - el.x, y: sh.y - el.y, z: sh.z - el.z };
    const fore = { x: wr.x - el.x, y: wr.y - el.y, z: wr.z - el.z };
    const dot = upper.x * fore.x + upper.y * fore.y + upper.z * fore.z;
    const mag = Math.hypot(upper.x, upper.y, upper.z) * Math.hypot(fore.x, fore.y, fore.z) || 1e-6;
    const angle = Math.acos(Math.max(-1, Math.min(1, dot / mag))) * 180 / Math.PI;
    pts.push({ t: f.t, angle });
  }
  pts.sort((a, b) => a.t - b.t);
  return pts;
}
function peakAngularSpeed(series) {
  if (series.length < 3) return null;
  let best = null, bestAbs = -1;
  for (let i = 1; i < series.length; i++) {
    const dt = series[i].t - series[i - 1].t;
    if (dt <= 0 || dt > 0.2) continue;
    const omega = (series[i].angle - series[i - 1].angle) / dt;
    const tMid = (series[i].t + series[i - 1].t) / 2;
    if (Math.abs(omega) > bestAbs) { bestAbs = Math.abs(omega); best = { t: tMid, omega }; }
  }
  return best;
}
export function kineticChainSequencing3D(frames3D, release, side) {
  if (!["left", "right"].includes(side)) return withheld("side not specified (left/right)");
  const window = frames3D.filter(f => f.t >= release - 0.6 && f.t <= release + 0.05);
  if (window.length < 8) return withheld("insufficient 3D frames around swing window");
  const hipSeries = angleSeries(window, f => {
    const lh = joint3D(f, "left_hip"), rh = joint3D(f, "right_hip");
    return pt3(lh) && pt3(rh) ? { ax: lh.x - rh.x, az: lh.z - rh.z } : null;
  });
  const shoulderSeries = angleSeries(window, f => {
    const ls = joint3D(f, "left_shoulder"), rs = joint3D(f, "right_shoulder");
    return pt3(ls) && pt3(rs) ? { ax: ls.x - rs.x, az: ls.z - rs.z } : null;
  });
  const elbowSeries = elbowAngleSeries3D(window, side);
  const wristSeries = wristSpeedSeries3D(window, side);
  const hipPeak = peakAngularVelocity(hipSeries);
  const shoulderPeak = peakAngularVelocity(shoulderSeries);
  const elbowPeak = peakAngularSpeed(elbowSeries);
  let wristPeak = null, wristBestSpeed = -1;
  for (const p of wristSeries) if (p.speed > wristBestSpeed) { wristBestSpeed = p.speed; wristPeak = p; }
  if (!hipPeak || !shoulderPeak || !elbowPeak || !wristPeak) {
    return withheld("one or more segment angular-velocity peaks not computable from available joints");
  }
  const order = [
    { segment: "hip", t: hipPeak.t },
    { segment: "shoulder", t: shoulderPeak.t },
    { segment: "elbow", t: elbowPeak.t },
    { segment: "wrist", t: wristPeak.t },
  ];
  const sorted = [...order].sort((a, b) => a.t - b.t);
  const inOrder = sorted.every((seg, i) => seg.segment === order[i].segment);
  return {
    status: "ok", approximate2D: false,
    peakTimesSec: Object.fromEntries(order.map(o => [o.segment, Math.round(o.t * 1000) / 1000])),
    expectedOrder: order.map(o => o.segment),
    observedOrder: sorted.map(o => o.segment),
    inProximodistalOrder: inOrder,
    label: inOrder
      ? "kinetic chain sequenced correctly (hip before shoulder before elbow before wrist)"
      : "kinetic chain out of sequence (a distal segment peaked before a proximal one; likely arm/shoulder moving independently of hip-driven rotation)",
    source: "peak angular velocity timing per segment (Putnam proximodistal summation-of-speed principle), hip/shoulder horizontal rotation + elbow extension + wrist linear speed",
  };
}

// 6 (3D). Brace/plant timing: front-foot plant must complete BEFORE the
// throwing arm's acceleration begins (Overthrow Disc Golf's #4 most common
// fault by frequency: "throwing before the foot is planted"). Plant frame =
// front ankle's vertical speed settling near zero; throw-start frame = wrist
// acceleration (second derivative of wrist speed) crossing above a baseline
// floor. Pure frame-order arithmetic on data already extracted; no new
// tooling required.
// PHASE D (2026-12-11, see PHASE_D_THRESHOLD_SOURCING_20261211.md): Overthrow's
// review-dataset fault ranking (cited above and in the roadmap) sources the
// DIRECTION this check exists for - plant-before-throw-acceleration is the
// right thing to check, and violating it is a common, real fault. No source
// gives a numeric settle-floor (0.15x peak ankle speed), onset-floor (0.3x
// peak wrist accel), or minimum-gap (0.02s) value; all three remain this
// project's own signal-processing tuning, unsourced.
export function bracePlantTiming3D(frames3D, release, plantSide, throwSide) {
  if (!["left", "right"].includes(plantSide) || !["left", "right"].includes(throwSide)) {
    return withheld("plant/throw side not specified (left/right)");
  }
  const window = frames3D.filter(f => f.t >= release - 0.6 && f.t <= release + 0.05).sort((a, b) => a.t - b.t);
  if (window.length < 8) return withheld("insufficient 3D frames around swing window");
  // Front ankle vertical speed series.
  const anklePts = window.map(f => { const a = joint3D(f, plantSide + "_ankle"); return pt3(a) ? { t: f.t, y: a.y } : null; }).filter(Boolean);
  if (anklePts.length < 5) return withheld(plantSide + " ankle joint missing in 3D window");
  const ankleVy = [];
  for (let i = 1; i < anklePts.length; i++) {
    const dt = anklePts[i].t - anklePts[i - 1].t;
    if (dt <= 0 || dt > 0.2) continue;
    ankleVy.push({ t: (anklePts[i].t + anklePts[i - 1].t) / 2, vy: Math.abs(anklePts[i].y - anklePts[i - 1].y) / dt });
  }
  if (ankleVy.length < 4) return withheld("insufficient ankle-speed samples");
  const vyPeak = Math.max(...ankleVy.map(p => p.vy), 1e-6);
  const settleFloor = vyPeak * 0.15;
  // Settling only counts AFTER the ankle has actually been in fast motion
  // (its own velocity peak), not a near-zero sample sitting before the foot
  // ever lifts (pre-swing stillness would otherwise be misread as "plant").
  let peakIdx = 0;
  for (let i = 1; i < ankleVy.length; i++) if (ankleVy[i].vy > ankleVy[peakIdx].vy) peakIdx = i;
  let plantT = null;
  for (let i = peakIdx; i < ankleVy.length; i++) {
    if (ankleVy[i].vy <= settleFloor && ankleVy.slice(i, Math.min(i + 3, ankleVy.length)).every(p => p.vy <= settleFloor)) { plantT = ankleVy[i].t; break; }
  }
  if (plantT == null) return withheld("no clear ankle-settling (plant) point found");
  // Throw-side wrist acceleration series (second derivative of speed).
  const wristSeries = wristSpeedSeries3D(window, throwSide);
  if (wristSeries.length < 5) return withheld(throwSide + " wrist speed series too sparse");
  const accel = [];
  for (let i = 1; i < wristSeries.length; i++) {
    const dt = wristSeries[i].t - wristSeries[i - 1].t;
    if (dt <= 0 || dt > 0.2) continue;
    accel.push({ t: (wristSeries[i].t + wristSeries[i - 1].t) / 2, a: (wristSeries[i].speed - wristSeries[i - 1].speed) / dt });
  }
  if (accel.length < 3) return withheld("insufficient wrist-acceleration samples");
  const aPeak = Math.max(...accel.map(p => Math.abs(p.a)), 1e-6);
  const onsetFloor = aPeak * 0.3;
  let throwStartT = null;
  for (const p of accel) if (p.a >= onsetFloor) { throwStartT = p.t; break; }
  if (throwStartT == null) return withheld("no clear throw-acceleration onset found");
  const gapSec = throwStartT - plantT;
  return {
    status: "ok", approximate2D: false,
    plantTimeSec: Math.round(plantT * 1000) / 1000,
    throwAccelOnsetTimeSec: Math.round(throwStartT * 1000) / 1000,
    gapSec: Math.round(gapSec * 1000) / 1000,
    plantBeforeThrow: gapSec >= 0,
    label: gapSec >= 0.02
      ? "braced correctly (plant completed before throw acceleration)"
      : gapSec >= 0
        ? "marginal brace timing (plant and throw acceleration nearly simultaneous)"
        : "throwing before fully planted (brace timing fault)",
    source: "front-ankle vertical-speed settling vs. throw-side wrist-acceleration onset, frame-order comparison",
  };
}

// 7 (3D). X-step crossover geometry (Overthrow #3 most common fault: trailing
// foot should cross STRAIGHT THROUGH past the lead foot, not detour behind
// and drag the hips backward). Measured, not described: at each frame, the
// signed horizontal cross-product z-component of (hipCenter->leftAnkle) and
// (hipCenter->rightAnkle) tells which ankle is "ahead" in rotational order
// around the hip center, independent of the camera's actual x/z orientation
// (unlike a raw x-coordinate comparison, which would silently break if the
// thrower or camera is angled differently from clip to clip). A proper
// crossover step shows this sign flip exactly once during the approach
// window, with a clean (not excessive) lateral separation at the moment of
// the flip. Zero flips means no crossover happened at all; 2+ flips means
// the feet crossed back and forth (a double-shuffle / detour), the specific
// failure mode named in the source material.
function hipCenter3D(f) {
  const lh = joint3D(f, "left_hip"), rh = joint3D(f, "right_hip");
  return (pt3(lh) && pt3(rh)) ? { x: (lh.x + rh.x) / 2, y: (lh.y + rh.y) / 2, z: (lh.z + rh.z) / 2 } : null;
}
function ankleCrossSignSeries(frames3D) {
  const pts = [];
  for (const f of frames3D) {
    if (!Number.isFinite(f.t)) continue;
    const hc = hipCenter3D(f), la = joint3D(f, "left_ankle"), ra = joint3D(f, "right_ankle");
    if (!hc || !pt3(la) || !pt3(ra)) continue;
    const lv = { x: la.x - hc.x, z: la.z - hc.z }, rv = { x: ra.x - hc.x, z: ra.z - hc.z };
    const cross = lv.x * rv.z - lv.z * rv.x; // z-component of 3D cross product, horizontal plane only
    const sep = Math.hypot(la.x - ra.x, la.z - ra.z);
    pts.push({ t: f.t, cross, sep });
  }
  pts.sort((a, b) => a.t - b.t);
  return pts;
}
export function xStepGeometry3D(frames3D, release) {
  // PHASE D (2026-12-11, see PHASE_D_THRESHOLD_SOURCING_20261211.md): the
  // deadband below is a noise-floor parameter for the zero-crossing detector,
  // not a biomechanical cutoff - nothing in the literature to source. The
  // underlying check (crossover-step presence/count) is grounded in
  // Overthrow's #3 fault ranking (cited in the roadmap).
  const window = frames3D.filter(f => f.t >= release - 0.9 && f.t < release - 0.1);
  const series = ankleCrossSignSeries(window);
  if (series.length < 8) return withheld("insufficient 3D ankle/hip frames in approach window");
  // Ignore near-zero crossings (ankles passing almost directly under the
  // hip center briefly, a measurement-noise zero-crossing, not a real
  // footwork crossover) - require the sign to clear a small deadband on
  // both sides of zero before counting a flip, scaled to this clip's own
  // signal range rather than a fixed absolute unit.
  const crossMag = series.map(p => Math.abs(p.cross));
  const scale = Math.max(...crossMag, 1e-6);
  const deadband = scale * 0.08;
  const flips = [];
  let lastSign = 0;
  for (const p of series) {
    if (Math.abs(p.cross) < deadband) continue;
    const sign = p.cross > 0 ? 1 : -1;
    if (lastSign !== 0 && sign !== lastSign) flips.push(p);
    lastSign = sign;
  }
  if (flips.length === 0) {
    return {
      status: "ok", approximate2D: false,
      crossoverCount: 0,
      label: "no ankle crossover detected in the approach window (x-step may be absent, truncated, or outside the sampled window)",
      source: "signed horizontal cross-product of hip-center-to-ankle vectors, approach window",
    };
  }
  const first = flips[0];
  return {
    status: "ok", approximate2D: false,
    crossoverCount: flips.length,
    crossoverTimeSec: Math.round(first.t * 1000) / 1000,
    staggerAtCrossoverMeters: Math.round(first.sep * 1000) / 1000,
    label: flips.length === 1
      ? "clean single crossover step detected"
      : "multiple crossover flips detected (feet crossed back and forth; possible detour/shuffle in the x-step)",
    source: "signed horizontal cross-product of hip-center-to-ankle vectors, approach window",
  };
}

// 8 (3D). Head-position / swing-plane stability (Overthrow #5 most common
// fault: standing up out of posture during the swing breaks the swing plane
// toward anhyzer and bleeds power). Measured directly as the vertical (y)
// range of the head joint across the swing window relative to its own
// early-window baseline range, plus horizontal (x,z) drift of the head's
// mean position - both computed from the head joint's own coordinates over
// time only (never compared against the shoulder joint's absolute position,
// per the file-header OBSERVATION above that head sits below shoulder by a
// stable, non-dynamic offset in this joint set - comparing the two directly
// would conflate that fixed offset with real postural movement).
export function headStability3D(frames3D, release) {
  // PHASE D (2026-12-11, see PHASE_D_THRESHOLD_SOURCING_20261211.md): Overthrow's
  // #5 fault ("standing up out of posture") sources the DIRECTION this check
  // exists for; no source gives a numeric shift-ratio (1.5x) or range-ratio
  // (2.5x) cutoff. Both remain this project's own tuning, unsourced.
  const window = frames3D.filter(f => f.t >= release - 0.9 && f.t <= release + 0.05).sort((a, b) => a.t - b.t);
  const headPts = window.map(f => { const h = joint3D(f, "center_head"); return pt3(h) ? { t: f.t, x: h.x, y: h.y, z: h.z } : null; }).filter(Boolean);
  if (headPts.length < 8) return withheld("insufficient 3D head-joint frames in swing window");
  const earlyPts = headPts.filter(p => p.t < release - 0.6);
  const latePts = headPts.filter(p => p.t >= release - 0.6);
  if (earlyPts.length < 3 || latePts.length < 3) return withheld("insufficient early/late head samples to compare baseline vs. swing");
  const range = pts => Math.max(...pts.map(p => p.y)) - Math.min(...pts.map(p => p.y));
  const mean = (pts, k) => pts.reduce((s, p) => s + p[k], 0) / pts.length;
  const earlyY = mean(earlyPts, "y"), lateY = mean(latePts, "y");
  const verticalShift = lateY - earlyY;
  const earlyRange = Math.max(range(earlyPts), 1e-4);
  const lateRange = range(latePts);
  const driftXZ = Math.hypot(mean(latePts, "x") - mean(earlyPts, "x"), mean(latePts, "z") - mean(earlyPts, "z"));
  const shiftRatio = Math.abs(verticalShift) / earlyRange;
  let label = "head position stable through the swing";
  if (shiftRatio > 1.5 && verticalShift > 0) label = "head rising through the swing (standing up out of posture; swing-plane/anhyzer risk)";
  else if (shiftRatio > 1.5 && verticalShift < 0) label = "head dropping through the swing (posture collapsing)";
  else if (lateRange / earlyRange > 2.5) label = "head position unstable/bouncing through the swing";
  return {
    status: "ok", approximate2D: false,
    verticalShiftMeters: Math.round(verticalShift * 1000) / 1000,
    earlyVerticalRangeMeters: Math.round(earlyRange * 1000) / 1000,
    swingVerticalRangeMeters: Math.round(lateRange * 1000) / 1000,
    horizontalDriftMeters: Math.round(driftXZ * 1000) / 1000,
    label,
    source: "head-joint vertical position shift and horizontal drift, early-setup baseline vs. swing window (own-joint comparison only, no cross-joint offset)",
  };
}

export function runReleaseChecks3D(frames3D, release, setup) {
  const hand = setup?.hand === "R" ? "right" : setup?.hand === "L" ? "left" : undefined;
  const plantFoot = setup?.plantFoot === "R" ? "right" : setup?.plantFoot === "L" ? "left" : undefined;
  return {
    schema: "hbnf-release-checks-3d-v1",
    wristStabilityAtRelease3D: wristStability3D(frames3D, release),
    rotationStateAtRelease3D: rotationState3D(frames3D, release),
    kineticChainSequencing3D: hand ? kineticChainSequencing3D(frames3D, release, hand) : withheld("setup.hand (R/L) not provided"),
    bracePlantTiming3D: (plantFoot && hand) ? bracePlantTiming3D(frames3D, release, plantFoot, hand) : withheld("setup.plantFoot and/or setup.hand (R/L) not provided"),
    xStepGeometry3D: xStepGeometry3D(frames3D, release),
    headStability3D: headStability3D(frames3D, release),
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

// HANDEDNESS (2026-12-11): which wrist is the throwing wrist, by angular
// sweep around the hip center from early-swing to release, instead of which
// wrist hit the single highest instantaneous speed sample (the field below,
// peakWristSpeedRelease3D's `side`). Rationale: a stray fast frame on the
// non-throwing arm's counter-swing, or ordinary pose jitter, can win a
// single-sample-max contest; it can't win an integrated whole-swing sweep,
// because the throwing arm covers a genuinely larger angular arc around the
// hip center, driven by the torso's own rotation, for the whole motion.
// VALIDATION STATE, stated honestly: tested against the 4 clips this project
// has actual confirmed ground truth for (1780212674, 1780212615, 1771716142,
// 1778038544 - 2 from Andrew's own confirmation, 2 from direct video-frame
// inspection this session) - this method scores 4/4; the old peak-speed
// `side` field scores 3/4 on the same 4 (it misses 1771716142, a confirmed
// real bug). n=4 is a real but small validation set - not proof this method
// is correct on the broader unconfirmed dataset, where it and the old method
// disagree on roughly 10 of 13 unconfirmed clips. Treat as the better of two
// imperfect signals, not as solved; more ground truth (ideally from
// TechDisc-paired clips where a video frame can confirm the throwing hand)
// is the real path to closing this out.
function wristAngleAroundHip(frame, side) {
  const w = jointBySuffix(frame, side + "_wrist");
  const hc = hipCenter3D(frame);
  if (!pt3(w) || !hc) return null;
  return Math.atan2(w.z - hc.z, w.x - hc.x) * 180 / Math.PI;
}
function wristSweepDeg(frames3D, release, side) {
  const sorted = [...frames3D].sort((a, b) => a.t - b.t);
  const early = sorted.find(f => wristAngleAroundHip(f, side) != null);
  const atRelease = [...sorted].reverse().find(f => f.t <= release && wristAngleAroundHip(f, side) != null)
    || sorted.find(f => wristAngleAroundHip(f, side) != null && f.t >= release);
  if (!early || !atRelease) return null;
  const a0 = wristAngleAroundHip(early, side), a1 = wristAngleAroundHip(atRelease, side);
  if (a0 == null || a1 == null) return null;
  return normalizeAngle(a1 - a0);
}

// RELEASE-TIME BUG (found 2026-12-12): on a larger confirmed-ground-truth
// set (n=13, up from n=4), the plain "global max speed sample, either side"
// pick frequently landed on a clip-boundary artifact (first/last ~0.2s,
// where pose tracking is least reliable - partial visibility, no settled
// lock-on) or a frame where BOTH wrists reported near-identical speed at
// once (a tracking glitch/occlusion jump, not a real simultaneous
// both-arms motion). Fix: exclude an edge guard window from both ends of
// the clip, and reject any candidate frame where the two wrists' speeds
// are within TIE_MARGIN of each other (likely glitch, not a real one-arm
// release). Falls back to the unguarded global max if guarding removes
// every candidate (e.g. a very short clip).
const RELEASE_EDGE_GUARD_SEC = 0.20;
const RELEASE_TIE_MARGIN = 1.25;

function pickReleaseCandidate(all, t0, t1) {
  const windowed = all.filter(p => p.t >= t0 + RELEASE_EDGE_GUARD_SEC && p.t <= t1 - RELEASE_EDGE_GUARD_SEC);
  const byT = new Map();
  for (const p of windowed) {
    const bucket = byT.get(p.t) ?? {};
    bucket[p.side] = p.speed;
    byT.set(p.t, bucket);
  }
  let best = null;
  for (const [t, bucket] of byT) {
    const l = bucket.left ?? 0, r = bucket.right ?? 0;
    const lead = Math.max(l, r), trail = Math.min(l, r) || 1e-6;
    if (lead / trail < RELEASE_TIE_MARGIN) continue; // near-tie -> likely tracking glitch, not a real release
    const side = l >= r ? "left" : "right";
    if (!best || lead > best.speed) best = { t, speed: lead, side };
  }
  return best;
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
  const times = frames3D.map(f => f.t).filter(Number.isFinite);
  const t0 = times.length ? Math.min(...times) : peak.t, t1 = times.length ? Math.max(...times) : peak.t;
  const guarded = pickReleaseCandidate(all, t0, t1);
  if (guarded) peak = guarded; // prefer the edge-guarded, tie-filtered candidate when one exists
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

  const lSweep = wristSweepDeg(frames3D, peak.t, "left");
  const rSweep = wristSweepDeg(frames3D, peak.t, "right");
  const sweepSide = (lSweep != null && rSweep != null)
    ? (Math.abs(lSweep) >= Math.abs(rSweep) ? "left" : "right")
    : null;

  // VALIDATION STATE (updated 2026-12-12, n=13, up from n=4): the hip-sweep
  // method (sweepSide) was shipped 2026-12-11 on a 4/4-vs-3/4 result. On a
  // larger, real confirmed set it actually underperforms the corrected
  // peak-speed method above (edge-guarded, tie-filtered): sweep scores
  // 8/13, corrected peak-speed scores 11/13. Root cause: sweepSide's math
  // is computed directly off whichever frame is picked as "release," so it
  // is more exposed to a wrong release-time pick than peak-speed is - but
  // even after fixing the release-time bug (above), sweep stayed at 8/13,
  // so the earlier release-time bug does not explain sweep's weaker
  // standalone performance. peak.side (guarded) is now the PRIMARY
  // throwingSide signal; sweepSide is kept only as a secondary diagnostic,
  // not because it is currently the more trusted method.
  return {
    status: "research-only",
    release: Math.round(peak.t * 1000) / 1000,
    side: peak.side,
    throwingSide: peak.side,
    throwingSideMethod: "edge-guarded, tie-filtered peak wrist speed (validated 11/13 on confirmed ground truth, see code comments above) - now PRIMARY, supersedes the 2026-12-11 hip-sweep method which scored worse (8/13) on this larger set",
    sweepSide,
    sweepSideMethod: sweepSide != null ? "hip-center angular sweep - SECONDARY/diagnostic only as of 2026-12-12, underperforms peak-speed on n=13" : "sweep angle unavailable (missing hip joints)",
    peakSpeedMps: Math.round(peak.speed * 100) / 100,
    baselineMedianMps: Math.round(median * 100) / 100,
    ratioToBaseline: Math.round(ratio * 100) / 100,
    nearbyHighSamples: clusterWindow.length,
    reason: "peak 3D wrist speed heuristic for release TIMING - not fully ground-truth validated; use as a candidate release-time estimate pending direct validation against a real device-measured release timestamp (TechDisc's own throw timestamp - not yet wired in, see SESSION_LOG.md 2026-12-12). For WHICH HAND threw, use throwingSide (now the corrected peak-speed method) - sweepSide is kept only for diagnostic comparison.",
    source: "peak Euclidean 3D wrist speed (finite difference, edge-guarded + tie-filtered) across both wrists; sweepSide via hip-center angular sweep (diagnostic only)",
  };
}
