// Human-reviewer render: turns a hbnf-form-video-review-v1 report into a
// single self-contained HTML page a coach/owner can open and read.
//
// WHY THIS EXISTS NOW: the five-check engine (release_checks.mjs /
// release_checks_3d.mjs) and reviewFormClip() both already compute
// plain-English check labels, but nothing turns that JSON into something a
// human can actually look at. The project's own README is explicit that
// form feedback is "research-only" and requires human/coach review before
// anything is shown to a player on-course (requiresHumanReview:true on every
// report). So this is NOT an on-course player screen - it is the review tool
// a human needs before that screen can exist. Building the player-facing
// on-course screen before this step would skip the human-review gate the
// project has deliberately kept in place.
//
// Independent of the pending TechDisc clip and pending axis confirmation:
// it only consumes whatever a report already contains, 2D-only clips
// included, and degrades per-check (not per-report) when 3D data is absent.

const need = (x, m) => { if (!x) throw Error(m); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const CHECK_META = {
  forearmAngleAtRelease: { title: "Forearm angle at release", unit3D: false },
  torsoLeanAtRelease: { title: "Torso lean at release", unit3D: false },
  wristStabilityAtRelease: { title: "Wrist stability at release", unit3D: true, key3D: "wristStabilityAtRelease3D" },
  rotationStateAtRelease: { title: "Rotation timing at release", unit3D: true, key3D: "rotationStateAtRelease3D" },
  powerPocket: { title: "Power pocket (reach-back)", unit3D: false },
  // 3D-only checks (release_checks_3d.mjs): no 2D equivalent exists for any
  // of these, so there is no checks2D[name] to look up at all - key2D:null
  // marks that explicitly rather than silently looking up an unrelated key
  // that happens to share a name by coincidence.
  kineticChainSequencing: { title: "Kinetic chain sequencing (coil)", unit3D: true, key3D: "kineticChainSequencing3D", key2D: null },
  bracePlantTiming: { title: "Brace / plant timing", unit3D: true, key3D: "bracePlantTiming3D", key2D: null },
  xStepGeometry: { title: "X-step footwork", unit3D: true, key3D: "xStepGeometry3D", key2D: null },
  headStability: { title: "Head position / swing plane", unit3D: true, key3D: "headStability3D", key2D: null },
};

// Prefer the 3D result for a check when one was computed for it; the 2D
// result for that same check becomes the fallback note instead of a second
// row, so a coach sees one verdict per check, not two disagreeing ones.
// For a check with no 2D equivalent at all (key2D:null), there is nothing
// to fall back to or cross-check against - 3D result or withheld, no 2D path.
function pickResult(checks2D, checks3D, name, meta) {
  const r2 = meta.key2D === null ? undefined : checks2D?.[name];
  const r3 = meta.key3D ? checks3D?.[meta.key3D] : undefined;
  if (r3 && r3.status === "ok") return { result: r3, source3D: true, fallback2D: r2 };
  if (r2) return { result: r2, source3D: false, fallback2D: undefined };
  return { result: { status: "withheld", reason: r3?.reason ?? "check not run" }, source3D: false, fallback2D: undefined };
}

function renderCheckRow(title, picked) {
  const { result: r, source3D, fallback2D } = picked;
  if (r.status === "withheld") {
    return `<div class="check withheld">
      <div class="check-title">${esc(title)}</div>
      <div class="check-verdict">No read this throw</div>
      <div class="check-note">${esc(r.reason)}</div>
    </div>`;
  }
  const badge = source3D ? '<span class="badge badge-3d">3D</span>'
    : (r.approximate2D ? '<span class="badge badge-2d">2D approximate</span>' : '');
  const fallbackNote = (fallback2D && fallback2D.status === "ok")
    ? `<div class="check-note">2D-only cross-check: ${esc(fallback2D.label)}</div>` : '';
  return `<div class="check ok">
    <div class="check-title">${esc(title)} ${badge}</div>
    <div class="check-verdict">${esc(r.label)}</div>
    ${fallbackNote}
  </div>`;
}

export function renderReviewHTML(report) {
  need(report && typeof report === 'object', 'report required');
  need(report.schema === 'hbnf-form-video-review-v1', 'expected an hbnf-form-video-review-v1 report');
  need(report.requiresHumanReview === true, 'report does not carry the human-review flag; refusing to render as reviewed');

  const checks2D = report.releaseChecks;
  const checks3D = report.releaseChecks3D;
  const haveAnyChecks = checks2D || checks3D;

  const rows = haveAnyChecks
    ? Object.entries(CHECK_META).map(([name, meta]) => renderCheckRow(meta.title, pickResult(checks2D, checks3D, name, meta))).join('\n')
    : `<div class="check withheld"><div class="check-title">No checks available</div>
       <div class="check-note">This clip has no release timestamp set, so no per-check timing could be computed.</div></div>`;

  const source = esc(report.sourceSHA256 ? report.sourceSHA256.slice(0, 12) : 'unknown');
  const dims = report.sourceDimensions ? `${report.sourceDimensions[0]}x${report.sourceDimensions[1]}` : '';

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Throw review - ${source}</title>
<style>
  :root { color-scheme: dark; }
  body { margin:0; background:#111317; color:#e9e6da; font-family:-apple-system,system-ui,sans-serif; }
  .wrap { max-width:720px; margin:0 auto; padding:16px; }
  .banner { background:#3a2a0f; color:#f8c24c; border:1px solid #6b4a16; border-radius:8px; padding:8px 12px; font-weight:600; font-size:14px; margin-bottom:14px; }
  .meta { font-size:12px; color:#8d8a7e; margin-bottom:16px; }
  .check { border-radius:10px; padding:12px 14px; margin-bottom:10px; }
  .check.ok { background:#1a2420; border:1px solid #2e4a3c; }
  .check.withheld { background:#241f1a; border:1px solid #4a3c2e; }
  .check-title { font-size:13px; color:#a9a596; text-transform:uppercase; letter-spacing:.03em; margin-bottom:4px; }
  .check-verdict { font-size:18px; font-weight:600; }
  .check.withheld .check-verdict { color:#a9a596; font-weight:400; font-style:italic; }
  .check-note { font-size:12px; color:#8d8a7e; margin-top:4px; }
  .badge { font-size:10px; font-weight:700; border-radius:4px; padding:1px 5px; vertical-align:middle; }
  .badge-3d { background:#1e3a2e; color:#6fd9a3; }
  .badge-2d { background:#3a301e; color:#d9b36f; }
</style></head>
<body><div class="wrap">
  <div class="banner">RESEARCH ONLY - not yet validated for on-course player display. For coach/owner review of this clip only.</div>
  <div class="meta">Source ${source}${dims ? ' &middot; ' + esc(dims) : ''} &middot; ${esc(report.timestampBasis ?? '')}</div>
  ${rows}
</div></body></html>`;
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const { readFileSync, writeFileSync, existsSync } = await import('node:fs');
  try {
    const [reportPath, outPath] = process.argv.slice(2);
    need(reportPath && outPath && !existsSync(outPath), 'usage: node review_render.mjs report.json out.html');
    const report = JSON.parse(readFileSync(reportPath, 'utf8'));
    writeFileSync(outPath, renderReviewHTML(report), { flag: 'wx' });
    console.log(`wrote ${outPath}`);
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
