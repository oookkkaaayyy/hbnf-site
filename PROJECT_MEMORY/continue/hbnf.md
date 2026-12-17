# Continue: hbnf
Updated: 2026-12-17 PT. Authority: LEDGER §1; DECISIONS 12-15/16.

## State
- #1005 merged/deployed 2026-12-16: hbnf-arcade Version `76992694-04a4-4c2b-a920-9e88a511c4a5` (rollback `70839393-9939-46af-a387-5ddd22f20023`). Live score-slot feed, basket-only pull safety, pad pull-safety dropped. Guard and Quick Round journey passed. Readback warned of propagation lag (not a failure); owner device confirmation still pending, not blocking.
- Jose Salcedo/Pepe alias merged live (DECISIONS L504); no app change needed.
- #1007 merged/deployed 2026-12-17: hbnf-arcade Version `050828e3-e10e-4016-bc8c-f76ad1b3b1cb` (rollback `9567b91e-c9d5-471e-b464-981ae892ae67`). Tag confirmation fix (root cause: round-tags.js never loaded on mc_v3); detail in LEDGER §1. Guard and QR journey passed; owner device check of `#tags` pending, not blocking.

## Artifacts
- Handoff: `handoffs/HBNF_UNIFIED_OPERATIONS_20261216.md`
- RPC `hbnf_glow_live_slots_v1`: `mc_v3/sql/glow_live_slots_20261216{,_test,_rollback}.sql`
- RPCs `hbnf_round_tag_status_v1`/`hbnf_mark_round_untagged_v1`: `mc_v3/sql/round_tags_live_20261217{,_test}.sql` (additive, drop both to revert)
- `mc_v3/site/{me.js,holemap.js}`; `scripts/test-holemap-progression.mjs`, `scripts/test-quick-round.mjs`

## Open
In order: owner device check of `#tags` tray and player prompt; real payouts from entry-fee/division fields (`hbnf_matrix_feed_v2`'s `pool:=paid*7` is observation-only, not policy); mobile tap race; rehearsal/release.

## Constraints
UDisc sole official scoring; no API re-research, scorecard/CardCast fetch, origin hbnf deploy, Supabase logs, added cost/external comms. Arcade Actions only. Preserve QR isolation and other lanes.

## Next step
Read `wk.entryFee`/`scorecardText`/division fields to build real payout logic (replacing `hbnf_matrix_feed_v2`'s `pool:=paid*7`). Then tap race, rehearsal, release. No restart of completed work.
