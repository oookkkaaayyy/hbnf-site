# Continue: hbnf
Updated: 2026-12-16 PT. Authority: LEDGER §1; DECISIONS 12-15/16.

## State
- #1004 deployed; prior guard/QR checks passed, edge readback confirmed, Arcade readback unresolved. Version/rollback in LEDGER.
- Score-slot helper and unsafe light-advice suppression built; #16 passed 35 new and 28 prior assertions. Candidate only.
- #17 preflight failed; missing Open heading and excessive context text corrected here.

## Artifacts
- PROJECT_MEMORY/handoffs/HBNF_UNIFIED_OPERATIONS_20261216.md
- mc_v3/site/holemap.js, scripts/test-holemap-progression.mjs
- Private bridge receipts #8–#10, #16–#17; plain-English status issue #15.

## Open
Verified event/layout/roster data, score-slot map integration, safe light collection, physical tag/no-tag confirmation, payouts, organizer controls, QR tap race, device acceptance.

## Constraints
UDisc sole official scoring. No API re-research, scorecard/CardCast fetch, origin hbnf deploy, Supabase logs, unapproved cost or external messages. Arcade Actions only.

## Next step
Preflight and draft PR; wire verified score slots into the live map, then tags, payouts and organizer flow. Rehearse real journeys before release.
