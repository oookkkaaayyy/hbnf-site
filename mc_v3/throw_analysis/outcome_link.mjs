// Outcome-first diagnosis: read TechDisc's own measured numbers for a throw,
// flag which ones are outliers relative to the player's OTHER throws (not a
// borrowed population norm), and name which checkpoint explains each flag.
// This module adds no new measurement; it only links real TechDisc columns
// (throws-2.csv) to the checkpoints pose_candidates.mjs can observe.

const METRICS = ["speedMph","spinRpm","noseAngle","hyzerAngle","wobbleAngle"];

// Each outcome metric maps to the specific visible mechanical checkpoint
// that research ties it to, and the release-relative window to look at.
const CHECKPOINT = {
  wobbleAngle: {
    checkpoint: "wristStabilityAtRelease",
    window: [-0.04, 0.02],
    note: "Wrist roll at release is the most common cause of off-axis torque; often connected to rounding or poor footwork putting the body out of position at release."
  },
  noseAngle: {
    checkpoint: "forearmAngleAtRelease",
    window: [-0.06, 0.0],
    note: "Nose angle is set by forearm/wrist orientation at the pivot just before release; disc parallel to forearm avoids nose-up releases."
  },
  hyzerAngle: {
    checkpoint: "torsoLeanAtRelease",
    window: [-0.04, 0.02],
    note: "Hyzer/flat/anhyzer is set directly by trunk lean angle at release: acute=hyzer, ~90deg=flat, backward=anhyzer."
  },
  speedMph: {
    checkpoint: "powerPocketAngleAndTiming",
    window: [-0.65, 0.0],
    note: "Speed correlates with elbow/shoulder power-pocket angle and reachback-to-plant timing; calibrated against this player's own other throws, not a borrowed norm."
  }
};

function parseRow(row) {
  const n = k => Number.isFinite(+row[k]) ? +row[k] : null;
  return {
    id: row.id,
    timeSeconds: n("timeSeconds"),
    speedMph: n("speedMph"),
    spinRpm: n("spinRpm"),
    noseAngle: n("noseAngle"),
    hyzerAngle: n("hyzerAngle"),
    wobbleAngle: n("wobbleAngle"),
    distanceFeet: n("distanceFeet"),
    throwType: row.throwType || null,
    primaryThrowType: row.primaryThrowType || null
  };
}

// Simple CSV parse (no embedded commas in the columns we read).
export function parseThrowsCsv(text) {
  const lines = text.split(/\r?\n/).filter(l => l.length);
  const header = lines[0].split(",");
  return lines.slice(1).map(line => {
    const cells = line.split(",");
    const row = {};
    header.forEach((h, i) => { row[h] = cells[i]; });
    return parseRow(row);
  });
}

// Match a clip to its TechDisc row. Prefer explicit id; fall back to the
// nearest timeSeconds within a tolerance window (clip capture clock vs
// TechDisc clock can drift by a few seconds).
export function matchThrow(throws, { id, approxEpochSeconds, toleranceSeconds = 8 } = {}) {
  if (id != null) {
    const hit = throws.find(t => String(t.id) === String(id));
    if (hit) return hit;
  }
  if (Number.isFinite(approxEpochSeconds)) {
    let best = null, bestDelta = Infinity;
    for (const t of throws) {
      if (!Number.isFinite(t.timeSeconds)) continue;
      const d = Math.abs(t.timeSeconds - approxEpochSeconds);
      if (d < bestDelta) { bestDelta = d; best = t; }
    }
    if (best && bestDelta <= toleranceSeconds) return best;
  }
  return null;
}

// Flag outliers for one throw relative to the player's OWN other throws of
// the same primaryThrowType only (Backhand vs Forehand mechanics differ).
// Uses a z-score against that player's own mean/stdev, not a population norm.
export function diagnose(throwRow, allThrows, { zThreshold = 1.0 } = {}) {
  if (!throwRow) return { status: "no-match", flags: [] };
  const peers = allThrows.filter(t =>
    t.primaryThrowType === throwRow.primaryThrowType && t.id !== throwRow.id
  );
  const flags = [];
  for (const metric of METRICS) {
    const v = throwRow[metric];
    if (!Number.isFinite(v)) continue;
    const sample = peers.map(t => t[metric]).filter(Number.isFinite);
    if (sample.length < 2) {
      flags.push({ metric, value: v, status: "insufficient-history", checkpoint: CHECKPOINT[metric] ?? null });
      continue;
    }
    const mean = sample.reduce((a, b) => a + b, 0) / sample.length;
    const variance = sample.reduce((a, b) => a + (b - mean) ** 2, 0) / sample.length;
    const sd = Math.sqrt(variance) || 1e-6;
    const z = (v - mean) / sd;
    if (Math.abs(z) >= zThreshold) {
      flags.push({
        metric, value: v, mean, sd, z,
        direction: z > 0 ? "above-personal-average" : "below-personal-average",
        checkpoint: CHECKPOINT[metric] ?? null
      });
    }
  }
  return { status: "ok", throw: throwRow, sampleSize: peers.length, flags };
}
