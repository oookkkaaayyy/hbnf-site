// General rules engine: five research-grounded form checks, independent of
// any per-user history. Works identically for every player from their first
// throw. No invented numbers; a check withholds rather than guesses when
// joint confidence is insufficient at the frames it needs.
//
// NOTE ON FIDELITY: these checks currently read 2D normalized joints (the
// coordinate system pose_candidates.mjs already produces). A 2D side camera
// can only partially see shoulder/hip rotation around the vertical axis and
// true wrist roll (both are partly out-of-plane motion); results that depend
// on those are explicitly marked approximate2D:true below and should be
// upgraded once native capture switches to Apple's 3D body-pose API. The
// forearm-angle and torso-lean checks are in-plane for a side camera and are
// NOT degraded by this limitation.

const MIN_CONF = 0.6; // same floor as pose_candidates.mjs, justified there
const pt = p => p && Number.isFinite(p.x) && Number.isFinite(p.y) &&
  Number.isFinite(p.confidence) && p.confidence >= MIN_CONF;

const withheld = reason => ({ status: "withheld", reason, value: null });

// Signed deviation from horizontal, in [-90,90]: 0 = level, positive = the
// b-point is higher than the a-point, regardless of which horizontal
// direction (left or right) the limb happens to point in. A raw atan2 angle
// is NOT usable directly here: an arm pointing up-and-back reads as ~150deg
// on the compass but is only slightly off level, and a naive threshold on
// the raw angle misreads that as a huge deviation (caught by testing against
// real clips, where it produced nonsense values above 100deg).
function deviationFromHorizontalDeg(ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const raw = Math.atan2(dy, dx) * 180 / Math.PI; // [-180,180]
  const fromHorizontal = Math.abs(raw) <= 90 ? raw : (raw > 0 ? 180 - raw : -180 - raw);
  return fromHorizontal; // [-90,90], sign preserved (positive = b higher than a)
}

function nearestFrame(frames, t) {
  let best = null, bestDelta = Infinity;
  for (const f of frames) {
    const d = Math.abs(f.t - t);
    if (d < bestDelta) { bestDelta = d; best = f; }
  }
  return best;
}

// 1. Forearm-to-ground angle at release. Coaching rule: disc parallel to
// forearm avoids nose-up releases (Ultiworld's "Maintaining Consistent
// Release Angles"). In-plane for a side camera: reliable even in 2D.
// PHASE D (2026-12-11, see PHASE_D_THRESHOLD_SOURCING_20261211.md): the
// disc-parallel-to-forearm DIRECTION is sourced to Ultiworld above; the +-8deg
// tolerance band is this project's own working number, not literature-sourced.
function forearmAngle(frames, release, hand) {
  const f = nearestFrame(frames, release);
  if (!f) return withheld("no frame at release");
  const j = f.joints ?? {};
  const elbow = j[hand + "Elbow"], wrist = j[hand + "Wrist"];
  if (!pt(elbow) || !pt(wrist)) return withheld("elbow/wrist confidence too low at release");
  const deg = deviationFromHorizontalDeg(elbow.x, elbow.y, wrist.x, wrist.y);
  // 0deg = forearm level with ground (elbow and wrist at same height).
  // Positive = wrist above elbow (forearm angled up = nose-up risk).
  let label = "level";
  if (deg > 8) label = "angled up (nose-up risk)";
  else if (deg < -8) label = "angled down (nose-down risk)";
  return { status: "ok", degreesFromLevel: Math.round(deg * 10) / 10, label,
    source: "forearm-to-ground angle at release frame; disc-parallel-to-forearm rule" };
}

// 2. Torso lean angle at release. Rule: acute lean = hyzer, upright = flat,
// backward lean = anhyzer. In-plane for a side camera: reliable in 2D.
// PHASE D (2026-12-11): no disc-golf or closely-analogous source found
// stating a numeric lean-angle cutoff. The 10deg threshold below is this
// project's own heuristic, unsourced. See PHASE_D_THRESHOLD_SOURCING_20261211.md.
function torsoLean(frames, release, hand) {
  const f = nearestFrame(frames, release);
  if (!f) return withheld("no frame at release");
  const j = f.joints ?? {};
  const shoulder = j[hand + "Shoulder"], hip = j[hand + "Hip"];
  if (!pt(shoulder) || !pt(hip)) return withheld("shoulder/hip confidence too low at release");
  const raw = Math.atan2(shoulder.y - hip.y, shoulder.x - hip.x) * 180 / Math.PI;
  // 90deg (or -90deg) = perfectly upright (flat). Deviation toward the throw
  // side = forward lean (hyzer tendency); deviation away = backward lean
  // (anhyzer tendency). We report deviation from upright, direction-agnostic
  // label since "forward/backward" depends on throwDirection sign already
  // encoded upstream.
  const deviation = Math.abs(Math.abs(raw) - 90);
  let label = "upright (flat tendency)";
  if (deviation > 10) label = "leaning (hyzer or anhyzer tendency, see interval)";
  return { status: "ok", deviationFromUprightDeg: Math.round(deviation * 10) / 10, label,
    source: "torso lean angle at release frame; lean-angle-sets-hyzer/flat/anhyzer rule" };
}

// 3. Wrist stability through release. Rule: wrist roll/instability at
// release is the leading cause of off-axis torque (wobble). 2D-approximate:
// true wrist roll is largely out-of-plane for a side camera; this measures
// positional jitter as a proxy, not roll itself.
// PHASE D (2026-12-11): the 1.8x ratio-to-baseline cutoff is self-calibrating
// by design (this clip's own release-window jitter vs. this clip's own
// earlier-swing baseline), not an absolute literature number, so there is no
// cutoff to source here - flagged for completeness in PHASE_D_THRESHOLD_SOURCING_20261211.md.
function wristStability(frames, release, hand) {
  const window = frames.filter(f => f.t >= release - 0.04 && f.t <= release + 0.02);
  if (window.length < 3) return withheld("insufficient frames around release");
  const pts = window.map(f => (f.joints ?? {})[hand + "Wrist"]);
  if (!pts.every(pt)) return withheld("wrist confidence too low around release");
  const dists = [];
  for (let i = 1; i < pts.length; i++) {
    dists.push(Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  }
  const maxJump = Math.max(...dists);
  // Compare the tightest window to the earlier, calmer part of the swing to
  // get a relative (not absolute) threshold, same approach as the reachback
  // fix: this clip's own motion scale, not a fixed number.
  const earlier = frames.filter(f => f.t < release - 0.3 && f.t >= release - 0.5)
    .map(f => (f.joints ?? {})[hand + "Wrist"]).filter(pt);
  if (earlier.length < 3) return withheld("insufficient earlier frames for baseline");
  const earlierDists = [];
  for (let i = 1; i < earlier.length; i++) {
    earlierDists.push(Math.hypot(earlier[i].x - earlier[i - 1].x, earlier[i].y - earlier[i - 1].y));
  }
  const baseline = earlierDists.reduce((a, b) => a + b, 0) / earlierDists.length || 1e-6;
  const ratio = maxJump / baseline;
  const label = ratio > 1.8 ? "unstable at release (possible off-axis wobble)" : "stable at release";
  return { status: "ok", approximate2D: true, jitterRatioToBaseline: Math.round(ratio * 100) / 100, label,
    source: "wrist positional jitter at release vs. earlier swing baseline; wrist-roll-causes-OAT rule" };
}

// 4. Shoulder/hip rotation state at release: early (rounding) vs. late
// (griplock). 2D-approximate: rotation toward/away from a side camera is
// partly out-of-plane; shoulder-width foreshortening is used as a proxy.
// PHASE D (2026-12-11): the 0.75/1.15 ratio cutoffs are this project's own
// tuning of the 2D foreshortening proxy, unsourced. rotationState3D below is
// the literature-grounded real version (X-factor/hip-shoulder separation);
// prefer it when 3D frames are available. See PHASE_D_THRESHOLD_SOURCING_20261211.md.
function rotationState(frames, release, hand) {
  const f = nearestFrame(frames, release);
  if (!f) return withheld("missing release frame");
  const widthAt = fr => {
    const j = fr.joints ?? {};
    const ls = j.leftShoulder, rs = j.rightShoulder;
    return pt(ls) && pt(rs) ? Math.abs(ls.x - rs.x) : null;
  };
  // BUGFIX (2026-12-09): this used to take literally the first frame of the
  // whole clip as the "early swing" reference, with no check that it had a
  // detected person. A clip that opens before the thrower is in frame (as
  // the real 5 test clips often do) made that frame empty, silently
  // withholding this check even when a perfectly good early frame existed
  // moments later. Now takes the earliest frame that actually has shoulders.
  const earlyFrames = frames.filter(fr => fr.t < release).sort((a, b) => a.t - b.t);
  let wEarly = null;
  for (const ef of earlyFrames) { const w = widthAt(ef); if (w != null) { wEarly = w; break; } }
  const wRelease = widthAt(f);
  if (wRelease == null || wEarly == null) return withheld("shoulder confidence too low");
  const ratio = wRelease / (wEarly || 1e-6);
  // Narrower apparent shoulder width at release than earlier in the swing
  // suggests the body has already rotated toward the target before release
  // (early/rounding signature); wider or unchanged suggests still side-on
  // (late/griplock signature). This is a coarse proxy pending 3D tracking.
  let label = "timing unclear";
  if (ratio < 0.75) label = "early release tendency (rounding; for RHBH, hard-left miss signature)";
  else if (ratio > 1.15) label = "late release tendency (griplock; for RHBH, shanked-right miss signature)";
  else label = "release timing looks on-time";
  return { status: "ok", approximate2D: true, shoulderWidthRatio: Math.round(ratio * 100) / 100, label,
    source: "shoulder-width foreshortening at release vs. early swing; rounding-direction rule" };
}

// 5. Elbow angle at deepest reach-back, and reach-back-to-plant timing.
// Reuses the reachback timestamp pose_candidates.mjs already computes.
//
// BUGFIX (2026-12-11, vision-roadmap Phase C): this check was the one "ok"
// check in this file with no approximate2D flag, despite measuring an
// out-of-plane angle. At deepest reach-back in a backhand throw the arm
// swings substantially BEHIND the body, toward/away from a side-on camera's
// depth (z) axis - geometrically the same out-of-plane problem that already
// correctly marks wristStability/rotationState as approximate2D, not the
// in-plane case the file header describes for forearmAngle/torsoLean (those
// genuinely stay in the camera's 2D plane at release; reach-back does not).
// A 2D camera foreshortens an out-of-plane angle, so elbowDeg here is not a
// camera-invariant measurement - the PitcherNet finding cited in
// VISION_ROADMAP_20261211.md Section 1 is explicit that only relative,
// joint-to-joint comparisons are robust to viewpoint; a bare absolute angle
// like this is exactly the kind of reading that finding warns is unreliable.
// Previously this rendered in review_render.mjs with no "2D approximate"
// badge at all (verified: it is the only check3D-less, non-approximate2D
// entry in CHECK_META) - a human reviewer had no way to know this number
// carries more camera-angle risk than forearmAngle/torsoLean do. The fixed
// 60/130deg thresholds are also not yet sourced to disc-golf literature.
// PHASE D (2026-12-11, see PHASE_D_THRESHOLD_SOURCING_20261211.md): checked
// directly. Jackson & Tanner's disc-golf drive study sources the DIRECTION
// this check exists for - elite throwers release at/near the elbow's own
// peak angular velocity simultaneous with wrist snap, novices release before
// it - but no disc-golf or closely-analogous source gives a numeric elbow-
// angle range for "collapsed" vs. "overextended" at reach-back. 60/130 remain
// this project's own unsourced heuristic, flagged rather than silently left
// looking research-backed.
function powerPocket(frames, release, hand, reachbackCandidate) {
  if (!reachbackCandidate || reachbackCandidate.status !== "research-only")
    return withheld("no qualified reachback timestamp available");
  const f = nearestFrame(frames, reachbackCandidate.value);
  if (!f) return withheld("no frame at reachback timestamp");
  const j = f.joints ?? {};
  const shoulder = j[hand + "Shoulder"], elbow = j[hand + "Elbow"], wrist = j[hand + "Wrist"];
  if (!pt(shoulder) || !pt(elbow) || !pt(wrist)) return withheld("shoulder/elbow/wrist confidence too low at reach-back");
  const v1 = { x: shoulder.x - elbow.x, y: shoulder.y - elbow.y };
  const v2 = { x: wrist.x - elbow.x, y: wrist.y - elbow.y };
  const dot = v1.x * v2.x + v1.y * v2.y;
  const mag = Math.hypot(v1.x, v1.y) * Math.hypot(v2.x, v2.y) || 1e-6;
  const elbowDeg = Math.acos(Math.max(-1, Math.min(1, dot / mag))) * 180 / Math.PI;
  const timingSec = release - reachbackCandidate.value;
  let label = "solid power pocket";
  if (elbowDeg < 60) label = "collapsed power pocket (elbow too bent)";
  else if (elbowDeg > 130) label = "overextended reach-back (elbow too straight)";
  if (timingSec < 0.1) label += "; rushed from reach-back to plant";
  return { status: "ok", approximate2D: true, elbowAngleDeg: Math.round(elbowDeg), reachbackToReleaseSec: Math.round(timingSec * 1000) / 1000, label,
    source: "elbow angle at reach-back (out-of-plane for a side camera; see BUGFIX note above) + reach-back-to-release timing; power-pocket rule" };
}

export function runReleaseChecks(frames, release, setup, reachbackCandidate) {
  const hand = setup.hand === "R" ? "right" : "left";
  return {
    schema: "hbnf-release-checks-v1",
    forearmAngleAtRelease: forearmAngle(frames, release, hand),
    torsoLeanAtRelease: torsoLean(frames, release, hand),
    wristStabilityAtRelease: wristStability(frames, release, hand),
    rotationStateAtRelease: rotationState(frames, release, hand),
    powerPocket: powerPocket(frames, release, hand, reachbackCandidate),
  };
}
