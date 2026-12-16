# Continue: hbnf
Updated: 2026-12-16 PT. Authority: LEDGER §1; DECISIONS 12-15/16.

## State
- #1004 deployed (Version 70839393-9939-46af-a387-5ddd22f20023); edge readback passed, Arcade readback unresolved (root-caused: wrong host, me.js on arcade.* is live and correct).
- Draft #1005 on unified-operations-foundation-20261216 at 4636f19: live score-slot feed wired in, real cross-card pull safety replaces the fail-closed stub, a live-breaking dangling free() call in render() fixed. Not released; full layout guard (shared modules touched) was still running when this record was written.
- Andrew transferred HBNF to Claude; ChatGPT connection work separate; finite continuation schedule exhausted.

## Artifacts
- PROJECT_MEMORY/handoffs/HBNF_UNIFIED_OPERATIONS_20261216.md (complete handoff)
- New Supabase function `hbnf_glow_live_slots_v1` (read-only, same staleness/grant pattern as hbnf_matrix_feed_v2): mc_v3/sql/glow_live_slots_20261216{,_test,_rollback}.sql
- mc_v3/site/{me.js,holemap.js}; scripts/test-holemap-progression.mjs (38 assertions, covers scoreProgress and physicalClear/pulls)
- Private Mac bridge #8–#10, #16–#18; #1005 at 4636f19.

## Open
Confirm full `npm run guard:layout -- --full` is clean before merging #1005 (shared-module change, mandatory per UI checklist). Then: event physical tag confirmation and no-tag participation; accurate accessible payouts (hbnf_matrix_feed_v2's `pool := paid*7` is observation-only, not a proven policy — real fee/division fields must be read first); discreet organizer controls; QR tap race; real-device acceptance and release.

## Constraints
UDisc sole official scoring; no API re-research, scorecard/CardCast fetch, origin hbnf deploy, Supabase logs, added cost/external messages. Arcade Actions only. Preserve QR isolation and other lanes.

## Next step
Check the full layout guard result (if a fresh session picks this up, it may need re-running: `npm run guard:layout -- --full`). On a clean run, merge #1005 via Arcade Actions per the UI checklist's deploy gate. Then implement, in order: event-specific physical tag confirmation (incl. no-tag players), real payouts read from entry fee/division fields, discreet organizer controls, the mobile tap race fix, then rehearse player/organizer journeys and release. No restart of completed work.
