// Phase E, first real external-ground-truth check (2026-12-11): compares
// peakWristSpeedRelease3D()'s own output (a research-only heuristic, not
// wired into anything shown to a player) against TechDisc's actual
// sensor-measured throw speed, for every real clip in garage_data/pose3d_new
// that has a matching row in the account-history CSV.
//
// This is NOT a claim that peak wrist speed measures release speed
// precisely - it is a sanity check of whether the pose pipeline's signal
// moves with real throw intensity at all, across throws spanning the full
// real speed range (10-74mph) and both throw types. Run it again any time
// garage_data/pose3d_new gains more real clips; it will just report on
// whatever is present.
//
// Usage: node validate_wrist_speed_vs_techdisc.mjs

import { peakWristSpeedRelease3D } from './release_checks_3d.mjs';
import { readFileSync, readdirSync } from 'node:fs';

const CSV_PATH = 'garage_data/throws_account_history_with_video_20261211.csv';
const POSE_DIR = 'garage_data/pose3d_new';

function loadGroundTruth() {
  const [header, ...lines] = readFileSync(CSV_PATH, 'utf8').trim().split('\n');
  const cols = header.split(',');
  const byId = {};
  for (const line of lines) {
    // Field values in this export never contain a comma, so a plain split
    // is safe here (unlike a general-purpose CSV parser, which this file
    // intentionally avoids pulling in as a dependency for one script).
    const cells = line.match(/(".*?"|[^,]+)(?=,|$)/g) || [];
    const row = Object.fromEntries(cols.map((c, i) => [c, (cells[i] ?? '').replace(/^"|"$/g, '')]));
    byId[row.id] = row;
  }
  return byId;
}

// PoseExtractCLI's real JSON wraps each joint key as
// VNHumanBodyPose3DObservationJointName(_rawValue: human_left_wrist_3D) -
// release_checks_3d.mjs's joint3D() already handles this via .includes(),
// so no normalization is needed before passing frames straight through.
function loadFrames(id) {
  const parsed = JSON.parse(readFileSync(`${POSE_DIR}/pose3d_${id}.json`, 'utf8'));
  return parsed.frames.map(f => ({ t: f.timestamp ?? f.t, joints: f.joints }));
}

function pearson(xs, ys) {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  const cov = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0);
  const sx = Math.sqrt(xs.reduce((s, x) => s + (x - mx) ** 2, 0));
  const sy = Math.sqrt(ys.reduce((s, y) => s + (y - my) ** 2, 0));
  return cov / (sx * sy || 1e-9);
}

const groundTruth = loadGroundTruth();
const ids = readdirSync(POSE_DIR)
  .filter(f => f.startsWith('pose3d_') && f.endsWith('.json'))
  .map(f => f.slice('pose3d_'.length, -'.json'.length));

const rows = [];
for (const id of ids) {
  const truth = groundTruth[id];
  if (!truth) { console.error(id, 'SKIPPED: no matching row in', CSV_PATH); continue; }
  const frames = loadFrames(id);
  const peak = peakWristSpeedRelease3D(frames);
  if (peak.status !== 'research-only') { console.error(id, 'SKIPPED:', peak.reason); continue; }
  rows.push({
    id, primaryThrowType: truth.primaryThrowType, realSpeedMph: Number(truth.speedMph),
    realSpinRpm: Number(truth.spinRpm), poseSide: peak.side, posePeakSpeedMps: peak.peakSpeedMps,
    poseRatioToBaseline: peak.ratioToBaseline,
  });
}

rows.sort((a, b) => a.realSpeedMph - b.realSpeedMph);
const r = rows.length >= 3 ? pearson(rows.map(x => x.realSpeedMph), rows.map(x => x.posePeakSpeedMps)) : null;

console.log(JSON.stringify({
  schema: 'hbnf-pose-vs-techdisc-validation-v1',
  generatedAt: new Date().toISOString(),
  n: rows.length,
  pearsonRealMphVsPosePeakWristMps: r,
  note: 'research-only heuristic vs. real sensor ground truth; not a precision/accuracy claim, a directional sanity check',
  rows,
}, null, 2));
