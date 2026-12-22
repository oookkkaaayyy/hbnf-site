# Continue: hbnf
Updated: 2026-12-21 PT. Authority: LEDGER.md section 1. Lane: PR #1044 (draft, branch shared-accounts-foundation-20261221, commit 3872188).

## State
- PR #1044 is draft. No merge, production write, auth change, external message or cost.
- Accepted: server-authoritative tag confirmation; shared menu profile control.
- Same-browser device identity is temporary. URL-fragment handoff is rejected.
- Done: tag gate passes. Menu name CSS fix not yet layout-verified.
- Not done: layout guard (Chromium download blocked by sandbox network; needs a Mac run). Preflight items below.

## Artifacts
- `mc_v3/site/me.js`; gates in `scripts/`.

## Open
1. Layout guard on the Mac for commit 3872188 (menu name fit, desktop and mobile).
2. Preflight: records, context pack budget, whitespace (see Next step).
3. Replace URL-fragment handoff with a one-time handoff.

## Constraints
- Andrew rejected the standalone full-page sign-in screen. Account and profile open in place, in a compact popup, popover or drawer.
- Do not mutate course-reference rows. Never deploy hbnf-site to worker hbnf.

## Next step
Fix the preflight items on this branch, rerun `npm run preflight` and `guard:layout` on the Mac, then report.