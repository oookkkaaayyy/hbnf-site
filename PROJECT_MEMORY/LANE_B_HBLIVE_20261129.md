# Lane B: hbnightflyers.com live-snapshot layout guard, 2026-11-29 PT

## Result
- PR 410 merged to main (squash 2abf103). Ready, not deployed: worker not touched.
- Guard `--site hblive --no-large`, all 10 served pages (index, glow, skins, skills, random, admin, standings, live, ace-ledger, cart): 255 runs, 0 failures, 283 warnings (was 1,277).
- Guard `--site mc` rerun after merge: dashboard, round, messages 170 runs 0 failures; v2 34 runs 0 failures; play, stats, admin, classic, games ran clean until the 170 s tool timeout (the one reported failure was the timeout closing the browser).
- Remaining warnings are `ios12-css` only (clamp, :has, :is, min, max already degrade to earlier declarations on iOS 12).

## Changes
- scripts/layout_guard/hblive_defenses.css: line-height 1.4 for headings, strong, .round-title, .amt, .big, .brand-title (text-tight).
- live-snapshot/*.html (10): lg-defenses block refreshed.
- live-snapshot admin, glow, random, skills, skins: `inset:0` replaced by explicit offsets.
- Patch copy: PROJECT_MEMORY/patches/hblive_layout_guard_20261129.patch.

## Open
- iOS 12 clamp/:has/min/max rewrite (design change).
- Screenshot eyes-on review iPad mini and iPhone 390.
- Repo-root *.html pages are not deployed and were not audited.
- Owner deploy of the worker is required for the live site to pick up the fix.

## Environment notes
- VM Playwright cache and libxdamage1 reset between sessions; reinstall with `npx playwright install chromium-headless-shell`.
- Full guard exceeds the 178 s tool limit; run per site or per page.
