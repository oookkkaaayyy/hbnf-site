import assert from 'node:assert/strict';
import { runReleaseChecks3D, peakWristSpeedRelease3D, kineticChainSequencing3D, bracePlantTiming3D, xStepGeometry3D, headStability3D } from './release_checks_3d.mjs';

// Builds a synthetic throw where hip, shoulder and elbow rotation each follow
// an independent sigmoid (centered at the given times) so their peak angular
// velocities land at those centers with no geometric coupling between
// segments (segments do not share a parent joint in this construction, only
// in a real skeleton) - this isolates the sequencing MATH from any
// particular kinematic chain's geometry.
function syntheticKineticChainFrames({ hipT = 0.25, shoulderT = 0.35, elbowT = 0.45, n = 100, dt = 1 / 60 } = {}) {
  const sigmoidAngle = (t, center, amp) => (amp * Math.PI / 180) / (1 + Math.exp(-(t - center) / 0.04));
  const frames = [];
  for (let i = 0; i < n; i++) {
    const t = i * dt;
    const hipA = sigmoidAngle(t, hipT, 40), shA = sigmoidAngle(t, shoulderT, 60), elA = (20 * Math.PI / 180) + sigmoidAngle(t, elbowT, 140);
    frames.push({
      t,
      joints: {
        human_left_hip_3D: { x: 0.1 * Math.cos(hipA), y: -0.9, z: 0.1 * Math.sin(hipA) },
        human_right_hip_3D: { x: -0.1 * Math.cos(hipA), y: -0.9, z: -0.1 * Math.sin(hipA) },
        human_left_shoulder_3D: { x: 0.2 * Math.cos(shA), y: 0.3, z: 0.2 * Math.sin(shA) },
        human_right_shoulder_3D: { x: -0.2 * Math.cos(shA), y: 0.3, z: -0.2 * Math.sin(shA) },
        human_right_elbow_3D: { x: -0.2, y: 0.2, z: 0 },
        human_right_wrist_3D: { x: -0.2 + 0.25 * Math.cos(elA), y: 0.2, z: 0.25 * Math.sin(elA) },
        human_left_elbow_3D: { x: -1, y: 0.2, z: 0 },
        human_left_wrist_3D: { x: -1.3, y: 0.2, z: 0 },
        human_right_ankle_3D: { x: 0, y: -1.5, z: 0 },
        human_left_ankle_3D: { x: 0, y: -1.5, z: 0 },
      },
    });
  }
  return frames;
}
const results = [];
const test = (name, fn) => { try { fn(); results.push({ name, pass: true }); } catch (e) { results.push({ name, pass: false, error: String(e) }); } };

// Synthetic frames: right wrist's SPEED (not position) is a bell curve
// peaking at peakT (a throw's hand-speed profile), built by integrating a
// velocity profile so the finite-difference speed the function recovers
// actually peaks at peakT - differentiating a bell-shaped position curve
// instead would peak at its inflection points, not its center.
function syntheticFrames(peakT = 0.5, dt = 1 / 60, n = 90) {
  const frames = [];
  let x = 0;
  for (let i = 0; i < n; i++) {
    const t = i * dt;
    const phase = (t - peakT) / 0.08;
    const v = 0.3 + 6 * Math.exp(-phase * phase); // baseline drift + sharp speed spike at peakT
    if (i > 0) x += v * dt;
    frames.push({
      t,
      joints: {
        human_right_wrist_3D: { x, y: 0.1, z: 0 },
        human_left_wrist_3D: { x: -0.3, y: 0.1, z: 0 }, // stationary, no real peak
      },
    });
  }
  return frames;
}

test('finds the real speed peak on a synthetic throw shape', () => {
  const r = peakWristSpeedRelease3D(syntheticFrames(0.5));
  assert.equal(r.status, 'research-only');
  assert.equal(r.side, 'right');
  assert.ok(Math.abs(r.release - 0.5) < 0.05, `expected ~0.5, got ${r.release}`);
  assert.ok(r.ratioToBaseline > 2);
});

test('shifted peak tracks the shifted motion', () => {
  const r = peakWristSpeedRelease3D(syntheticFrames(1.1));
  assert.ok(Math.abs(r.release - 1.1) < 0.05, `expected ~1.1, got ${r.release}`);
});

test('too few frames withheld', () => {
  const r = peakWristSpeedRelease3D([{ t: 0, joints: {} }, { t: 1, joints: {} }]);
  assert.equal(r.status, 'withheld');
});

test('missing wrist joints withheld', () => {
  const frames = Array.from({ length: 10 }, (_, i) => ({ t: i / 30, joints: { human_right_knee_3D: { x: 0, y: 0, z: 0 } } }));
  const r = peakWristSpeedRelease3D(frames);
  assert.equal(r.status, 'withheld');
  assert.equal(r.reason, 'left/right wrist joints missing in 3D data');
});

test('flat/still wrist (pose jitter only) withheld, not reported as a false peak', () => {
  const frames = Array.from({ length: 40 }, (_, i) => ({
    t: i / 60,
    joints: { human_right_wrist_3D: { x: 0.3 + 0.0003 * Math.sin(i * 1.7), y: 0.1, z: 0 }, human_left_wrist_3D: { x: -0.3, y: 0.1, z: 0 } },
  }));
  const r = peakWristSpeedRelease3D(frames);
  assert.equal(r.status, 'withheld');
  assert.equal(r.reason, 'peak wrist speed too low to be a plausible release candidate');
});

test('moderate but even hand speed (no real spike) withheld as ambiguous', () => {
  // Steady ~1.5 m/s drift, same on both wrists: a real speed well above the
  // jitter floor, but with no distinct peak anywhere - should not be read as
  // a release moment just because it clears the absolute-speed floor.
  const frames = Array.from({ length: 40 }, (_, i) => ({
    t: i / 60,
    joints: { human_right_wrist_3D: { x: 1.5 * (i / 60), y: 0.1, z: 0 }, human_left_wrist_3D: { x: -0.3, y: 0.1, z: 0 } },
  }));
  const r = peakWristSpeedRelease3D(frames);
  assert.equal(r.status, 'withheld');
  assert.equal(r.reason, 'no distinct wrist-speed peak - ambiguous release candidate');
});

test('not an array / malformed input withheld, not thrown', () => {
  assert.equal(peakWristSpeedRelease3D(null).status, 'withheld');
  assert.equal(peakWristSpeedRelease3D(undefined).status, 'withheld');
});

test('large timestamp gaps are skipped rather than producing a bogus huge speed', () => {
  const frames = [
    { t: 0, joints: { human_right_wrist_3D: { x: 0, y: 0, z: 0 } } },
    { t: 5, joints: { human_right_wrist_3D: { x: 5, y: 0, z: 0 } } }, // 5s gap, 1 m/s avg but must be skipped (>0.2s rule)
    { t: 5.02, joints: { human_right_wrist_3D: { x: 5.3, y: 0, z: 0 } } },
    { t: 5.04, joints: { human_right_wrist_3D: { x: 5.9, y: 0, z: 0 } } },
    { t: 5.06, joints: { human_right_wrist_3D: { x: 6.8, y: 0, z: 0 } } },
    { t: 5.08, joints: { human_right_wrist_3D: { x: 7.0, y: 0, z: 0 } } },
    { t: 5.10, joints: { human_left_wrist_3D: { x: -1, y: 0, z: 0 } } },
  ];
  const r = peakWristSpeedRelease3D(frames);
  // whatever the result, it must not be anchored at t~2.5 (the midpoint of the skipped 5s gap)
  if (r.status === 'research-only') assert.ok(r.release > 5, `gap must not produce a candidate inside it, got ${r.release}`);
});

test('runReleaseChecks3D still unaffected by the new export (no signature change)', () => {
  const frames = syntheticFrames(0.5);
  const out = runReleaseChecks3D(frames, 0.5);
  assert.equal(out.schema, 'hbnf-release-checks-3d-v1');
  assert.ok('wristStabilityAtRelease3D' in out && 'rotationStateAtRelease3D' in out);
});

test('kineticChainSequencing3D: hip before shoulder before elbow before wrist is detected as in-order', () => {
  const frames = syntheticKineticChainFrames({ hipT: 0.25, shoulderT: 0.35, elbowT: 0.45 });
  const r = kineticChainSequencing3D(frames, 0.6, 'right');
  assert.equal(r.status, 'ok');
  assert.equal(r.inProximodistalOrder, true);
  assert.deepEqual(r.observedOrder, ['hip', 'shoulder', 'elbow', 'wrist']);
});

test('kineticChainSequencing3D: shoulder/elbow swapped relative to hip timing is detected as out-of-order', () => {
  // Elbow fires BEFORE shoulder here (reversed from the proximodistal case above).
  const frames = syntheticKineticChainFrames({ hipT: 0.25, shoulderT: 0.50, elbowT: 0.35 });
  const r = kineticChainSequencing3D(frames, 0.6, 'right');
  assert.equal(r.status, 'ok');
  assert.equal(r.inProximodistalOrder, false);
});

test('kineticChainSequencing3D: withheld on an invalid side argument', () => {
  const r = kineticChainSequencing3D(syntheticKineticChainFrames(), 0.6, 'up');
  assert.equal(r.status, 'withheld');
});

test('kineticChainSequencing3D: withheld on too few frames', () => {
  const r = kineticChainSequencing3D(syntheticKineticChainFrames({ n: 3 }), 0.6, 'right');
  assert.equal(r.status, 'withheld');
});

// Front ankle settles (plant) well before throw-side wrist accelerates: braced correctly.
function syntheticBraceFrames({ plantAt = 0.2, throwAccelAt = 0.5, n = 100, dt = 1 / 60 } = {}) {
  const frames = [];
  let ankleY = -1.5, wristX = -0.3;
  for (let i = 0; i < n; i++) {
    const t = i * dt;
    // Ankle drops then settles flat at plantAt (sigmoid settle, not a hard step,
    // so the "vy near zero for 3 samples" settle detector has something to find).
    const ankleVy = 0.6 * Math.exp(-Math.pow((t - (plantAt - 0.08)) / 0.05, 2));
    ankleY += (t < plantAt ? ankleVy : ankleVy * 0.02) * dt;
    // Wrist speed spikes sharply at throwAccelAt (acceleration onset = derivative of this speed).
    const speed = 0.2 + 6 * Math.exp(-Math.pow((t - throwAccelAt) / 0.06, 2));
    wristX += speed * dt;
    frames.push({
      t,
      joints: {
        human_left_ankle_3D: { x: 0, y: ankleY, z: 0 },
        human_right_wrist_3D: { x: wristX, y: 0.1, z: 0 },
        human_left_wrist_3D: { x: -0.3, y: 0.1, z: 0 },
      },
    });
  }
  return frames;
}

test('bracePlantTiming3D: plant well before throw acceleration is braced correctly', () => {
  const frames = syntheticBraceFrames({ plantAt: 0.2, throwAccelAt: 0.5 });
  const r = bracePlantTiming3D(frames, 0.6, 'left', 'right');
  assert.equal(r.status, 'ok');
  assert.equal(r.plantBeforeThrow, true);
  assert.ok(r.gapSec > 0.1, `expected a clear positive gap, got ${r.gapSec}`);
});

test('bracePlantTiming3D: throw acceleration before plant settles is a brace-timing fault', () => {
  const frames = syntheticBraceFrames({ plantAt: 0.5, throwAccelAt: 0.2 });
  const r = bracePlantTiming3D(frames, 0.6, 'left', 'right');
  assert.equal(r.status, 'ok');
  assert.equal(r.plantBeforeThrow, false);
  assert.match(r.label, /throwing before fully planted/);
});

test('bracePlantTiming3D: withheld on invalid side arguments', () => {
  const r = bracePlantTiming3D(syntheticBraceFrames(), 0.6, 'front', 'right');
  assert.equal(r.status, 'withheld');
});

// X-step crossover geometry. Hip center fixed at origin; ankles move in the
// horizontal (x,z) plane only. The right ankle sweeps from one side of the
// hip center to the other (a real crossover), the left ankle stays put at an
// asymmetric position (not mirrored) so the cross-product sign genuinely
// depends on the crossover, not on construction symmetry that would cancel.
function syntheticXStepFrames({ crossovers = [0.3], n = 100, dt = 1 / 60, leftAnkle = { x: 0.1, z: -0.05 } } = {}) {
  const frames = [];
  for (let i = 0; i < n; i++) {
    const t = i * dt;
    let phase = -0.5;
    for (const c of crossovers) phase += 1 / (1 + Math.exp(-(t - c) / 0.03));
    const rx = -0.3 + 0.6 * Math.max(0, Math.min(1, phase + 0.5));
    const rz = rx; // move diagonally through the hip center for a clean single-sign-change path
    frames.push({
      t,
      joints: {
        human_left_hip_3D: { x: 0, y: -0.9, z: 0 },
        human_right_hip_3D: { x: 0, y: -0.9, z: 0 },
        human_left_ankle_3D: { x: leftAnkle.x, y: -1.5, z: leftAnkle.z },
        human_right_ankle_3D: { x: rx, y: -1.5, z: rz },
      },
    });
  }
  return frames;
}

test('xStepGeometry3D: a clean single crossover is detected', () => {
  const frames = syntheticXStepFrames({ crossovers: [0.3] });
  const r = xStepGeometry3D(frames, 0.6);
  assert.equal(r.status, 'ok');
  assert.equal(r.crossoverCount, 1);
  assert.ok(Math.abs(r.crossoverTimeSec - 0.3) < 0.05, `expected ~0.3, got ${r.crossoverTimeSec}`);
});

test('xStepGeometry3D: stationary well-separated ankles show no crossover', () => {
  const frames = [];
  for (let i = 0; i < 100; i++) {
    const t = i / 60;
    frames.push({
      t,
      joints: {
        human_left_hip_3D: { x: 0, y: -0.9, z: 0 },
        human_right_hip_3D: { x: 0, y: -0.9, z: 0 },
        human_left_ankle_3D: { x: 0.1, y: -1.5, z: 0.3 },
        human_right_ankle_3D: { x: -0.1, y: -1.5, z: -0.3 },
      },
    });
  }
  const r = xStepGeometry3D(frames, 0.6);
  assert.equal(r.status, 'ok');
  assert.equal(r.crossoverCount, 0);
});

test('xStepGeometry3D: a shuffle (cross then cross back) is flagged as multiple flips', () => {
  // Build directly: right ankle crosses at 0.25, crosses back at 0.45.
  const frames = [];
  for (let i = 0; i < 100; i++) {
    const t = i / 60;
    const phase1 = 1 / (1 + Math.exp(-(t - 0.25) / 0.03));
    const phase2 = 1 / (1 + Math.exp(-(t - 0.45) / 0.03));
    const r = -0.3 + 0.6 * phase1 - 0.6 * phase2;
    frames.push({
      t,
      joints: {
        human_left_hip_3D: { x: 0, y: -0.9, z: 0 },
        human_right_hip_3D: { x: 0, y: -0.9, z: 0 },
        human_left_ankle_3D: { x: 0.1, y: -1.5, z: -0.05 },
        human_right_ankle_3D: { x: r, y: -1.5, z: r },
      },
    });
  }
  const r = xStepGeometry3D(frames, 0.6);
  assert.equal(r.status, 'ok');
  assert.equal(r.crossoverCount, 2);
  assert.match(r.label, /multiple crossover flips/);
});

test('xStepGeometry3D: withheld on insufficient frames', () => {
  const r = xStepGeometry3D([{ t: 0.5, joints: {} }], 0.6);
  assert.equal(r.status, 'withheld');
});

// Head-position stability. Early-setup window (t < release-0.6) establishes
// a quiet baseline; the swing window (t >= release-0.6) is where the
// vertical shift or bounce is injected.
function syntheticHeadFrames({ n = 150, dt = 1 / 60, release = 1.2, yFn } = {}) {
  const frames = [];
  for (let i = 0; i < n; i++) {
    const t = i * dt;
    frames.push({ t, joints: { human_center_head_3D: { x: 0, y: yFn(t, i, release), z: 0 } } });
  }
  return frames;
}

test('headStability3D: small jitter around a constant height is stable', () => {
  const release = 1.2;
  const frames = syntheticHeadFrames({ release, yFn: (t, i) => 0.30 + 0.005 * Math.sin(i * 2) });
  const r = headStability3D(frames, release);
  assert.equal(r.status, 'ok');
  assert.equal(r.label, 'head position stable through the swing');
});

test('headStability3D: a sustained rise during the swing window is detected', () => {
  const release = 1.2;
  const frames = syntheticHeadFrames({
    release,
    yFn: (t, i, rel) => 0.30 + 0.005 * Math.sin(i * 2) + (t < rel - 0.6 ? 0 : 0.25 * ((t - (rel - 0.6)) / 0.6)),
  });
  const r = headStability3D(frames, release);
  assert.equal(r.status, 'ok');
  assert.match(r.label, /rising through the swing/);
  assert.ok(r.verticalShiftMeters > 0.1, `expected a clear positive shift, got ${r.verticalShiftMeters}`);
});

test('headStability3D: a sustained drop during the swing window is detected', () => {
  const release = 1.2;
  const frames = syntheticHeadFrames({
    release,
    yFn: (t, i, rel) => 0.30 + 0.005 * Math.sin(i * 2) - (t < rel - 0.6 ? 0 : 0.25 * ((t - (rel - 0.6)) / 0.6)),
  });
  const r = headStability3D(frames, release);
  assert.equal(r.status, 'ok');
  assert.match(r.label, /dropping through the swing/);
});

test('headStability3D: amplified jitter with no net shift is flagged as unstable/bouncing', () => {
  const release = 1.2;
  const frames = syntheticHeadFrames({
    release,
    yFn: (t, i, rel) => 0.30 + (t < rel - 0.6 ? 0.005 : 0.08) * Math.sin(i * 2),
  });
  const r = headStability3D(frames, release);
  assert.equal(r.status, 'ok');
  assert.match(r.label, /unstable\/bouncing/);
});

test('headStability3D: withheld on insufficient head-joint frames', () => {
  const r = headStability3D([{ t: 0.5, joints: {} }], 0.6);
  assert.equal(r.status, 'withheld');
});

test('runReleaseChecks3D includes the new xStep and head-stability keys', () => {
  const frames = syntheticFrames(0.5);
  const out = runReleaseChecks3D(frames, 0.5);
  assert.ok('xStepGeometry3D' in out && 'headStability3D' in out);
});

console.log(JSON.stringify({ kind: 'synthetic unit tests for peakWristSpeedRelease3D heuristic only - not field-validated', total: results.length, passed: results.filter(r => r.pass).length, results }, null, 2));
if (results.some(r => !r.pass)) process.exitCode = 1;
