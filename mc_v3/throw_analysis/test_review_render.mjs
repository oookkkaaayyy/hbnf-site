import { renderReviewHTML } from './review_render.mjs';

let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; } else { fail++; console.error(`FAIL: ${name}`); }
}

const baseReport = {
  schema: 'hbnf-form-video-review-v1',
  sourceSHA256: 'abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789',
  sourceDimensions: [1920, 1080],
  timestampBasis: 'media-presentation-not-certified-capture',
  requiresHumanReview: true,
};

// 1. Rejects a report missing the human-review flag (safety gate itself).
{
  let threw = false;
  try { renderReviewHTML({ ...baseReport, requiresHumanReview: false }); }
  catch { threw = true; }
  check('refuses report without requiresHumanReview:true', threw);
}

// 2. Rejects wrong schema.
{
  let threw = false;
  try { renderReviewHTML({ ...baseReport, schema: 'something-else' }); }
  catch { threw = true; }
  check('refuses wrong schema', threw);
}

// 3. All-2D report: every check renders, labels present, approximate2D badge shown.
{
  const report = {
    ...baseReport,
    releaseChecks: {
      schema: 'hbnf-release-checks-v1',
      forearmAngleAtRelease: { status: 'ok', degreesFromLevel: 3.2, label: 'level', source: 'x' },
      torsoLeanAtRelease: { status: 'ok', deviationFromUprightDeg: 4.1, label: 'upright (flat tendency)', source: 'x' },
      wristStabilityAtRelease: { status: 'ok', approximate2D: true, jitterRatioToBaseline: 2.1, label: 'unstable at release (possible off-axis wobble)', source: 'x' },
      rotationStateAtRelease: { status: 'ok', approximate2D: true, shoulderWidthRatio: 0.6, label: 'early release tendency (rounding; for RHBH, hard-left miss signature)', source: 'x' },
      powerPocket: { status: 'withheld', reason: 'no qualified reachback timestamp available' },
    },
  };
  const html = renderReviewHTML(report);
  check('contains forearm label', html.includes('level'));
  check('contains torso label', html.includes('upright (flat tendency)'));
  check('contains wrist-instability label', html.includes('unstable at release'));
  check('contains rotation label', html.includes('early release tendency'));
  check('marks 2D-approximate checks with badge', (html.match(/class="badge badge-2d"/g) || []).length === 2);
  check('shows withheld power pocket reason', html.includes('no qualified reachback timestamp available'));
  check('shows research-only banner', html.includes('RESEARCH ONLY'));
  check('escapes nothing broken (valid-looking html)', html.startsWith('<!DOCTYPE html>'));
}

// 4. 3D result present and ok: should be preferred over 2D for that check,
//    tagged with the 3D badge, and the 2D result demoted to a cross-check note.
{
  const report = {
    ...baseReport,
    releaseChecks: {
      schema: 'hbnf-release-checks-v1',
      forearmAngleAtRelease: { status: 'ok', degreesFromLevel: 1, label: 'level', source: 'x' },
      torsoLeanAtRelease: { status: 'ok', deviationFromUprightDeg: 1, label: 'upright (flat tendency)', source: 'x' },
      wristStabilityAtRelease: { status: 'ok', approximate2D: true, jitterRatioToBaseline: 2.5, label: 'unstable at release (possible off-axis wobble)', source: 'x' },
      rotationStateAtRelease: { status: 'ok', approximate2D: true, shoulderWidthRatio: 1.3, label: 'late release tendency (griplock; for RHBH, shanked-right miss signature)', source: 'x' },
      powerPocket: { status: 'ok', approximate2D: true, elbowAngleDeg: 90, reachbackToReleaseSec: 0.3, label: 'solid power pocket', source: 'x' },
    },
    releaseChecks3D: {
      schema: 'hbnf-release-checks-3d-v1',
      wristStabilityAtRelease3D: { status: 'ok', approximate2D: false, forearmAngularJitterRatioToBaseline: 1.1, label: 'stable at release', source: 'x' },
      rotationStateAtRelease3D: { status: 'ok', approximate2D: false, shoulderHipSeparationAtReleaseDeg: 40, shoulderHipSeparationEarlyDeg: 60, label: 'release timing looks on-time', source: 'x' },
    },
  };
  const html = renderReviewHTML(report);
  check('3D wrist verdict overrides 2D verdict', /check-verdict">stable at release</.test(html));
  check('3D rotation verdict overrides 2D verdict', /check-verdict">release timing looks on-time</.test(html));
  check('3D badge shown for both upgraded checks', (html.match(/class="badge badge-3d"/g) || []).length === 2);
  check('demoted 2D results kept as cross-check notes', html.includes('2D-only cross-check'));
  check('power pocket (2D-only check) still rendered unchanged', html.includes('solid power pocket'));
  // BUGFIX 2026-12-11 (vision-roadmap Phase C): powerPocket measures an
  // out-of-plane reach-back angle and now correctly carries approximate2D
  // like wristStability/rotationState do - it has no 3D equivalent (unit3D:
  // false in CHECK_META) so this is the only place its own badge can show.
  check('power pocket now also gets its own 2D-approximate badge', (html.match(/class="badge badge-2d"/g) || []).length === 1);
}

// 5. No checks at all (no release timestamp set): must not crash, must say so plainly.
{
  const html = renderReviewHTML({ ...baseReport });
  check('no-checks report renders without crashing', html.includes('No checks available'));
  check('no-checks report still carries research banner', html.includes('RESEARCH ONLY'));
}

// 6. The 4 new 3D-only checks (no 2D equivalent at all) render when present,
//    each tagged with the 3D badge and no demoted "2D-only cross-check" note
//    (since there is nothing to demote for a check with no 2D path).
{
  const report = {
    ...baseReport,
    releaseChecks3D: {
      schema: 'hbnf-release-checks-3d-v1',
      kineticChainSequencing3D: { status: 'ok', approximate2D: false, inProximodistalOrder: true, label: 'kinetic chain sequenced correctly (hip before shoulder before elbow before wrist)', source: 'x' },
      bracePlantTiming3D: { status: 'ok', approximate2D: false, plantBeforeThrow: false, label: 'throwing before fully planted (brace timing fault)', source: 'x' },
      xStepGeometry3D: { status: 'ok', approximate2D: false, crossoverCount: 1, label: 'clean single crossover step detected', source: 'x' },
      headStability3D: { status: 'ok', approximate2D: false, label: 'head position stable through the swing', source: 'x' },
    },
  };
  const html = renderReviewHTML(report);
  check('kinetic chain sequencing label rendered', html.includes('kinetic chain sequenced correctly'));
  check('brace/plant timing label rendered', html.includes('throwing before fully planted'));
  check('x-step geometry label rendered', html.includes('clean single crossover step detected'));
  check('head stability label rendered', html.includes('head position stable through the swing'));
  check('all 4 new checks get the 3D badge (plus any other 3D checks present)', (html.match(/class="badge badge-3d"/g) || []).length === 4);
  check('no spurious 2D-only cross-check note for checks with no 2D equivalent', !html.includes('2D-only cross-check'));
}

// 7. A withheld 3D-only check (e.g. insufficient frames) shows its real
//    reason, not the generic "check not run" fallback meant for checks that
//    were never computed at all.
{
  const report = {
    ...baseReport,
    releaseChecks3D: {
      schema: 'hbnf-release-checks-3d-v1',
      xStepGeometry3D: { status: 'withheld', reason: 'insufficient 3D ankle/hip frames in approach window', value: null },
    },
  };
  const html = renderReviewHTML(report);
  check('withheld 3D-only check shows its real withheld reason', html.includes('insufficient 3D ankle/hip frames in approach window'));
  // The other 7 unset checks correctly still show the generic placeholder -
  // this only asserts the X-STEP row itself carries its real reason, not a
  // blanket absence of the placeholder text elsewhere on the page.
  const xStepRowMatch = html.match(/X-step footwork<\/div>[\s\S]*?check-note">([^<]*)</);
  check('the X-step row itself does not use the generic placeholder', xStepRowMatch && xStepRowMatch[1] === 'insufficient 3D ankle/hip frames in approach window');
}

console.log(`${pass} passed, ${fail} failed`);
process.exitCode = fail ? 1 : 0;
