import assert from 'node:assert/strict';
import { runReleaseChecks3D, peakWristSpeedRelease3D } from './release_checks_3d.mjs';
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

console.log(JSON.stringify({ kind: 'synthetic unit tests for peakWristSpeedRelease3D heuristic only - not field-validated', total: results.length, passed: results.filter(r => r.pass).length, results }, null, 2));
if (results.some(r => !r.pass)) process.exitCode = 1;
