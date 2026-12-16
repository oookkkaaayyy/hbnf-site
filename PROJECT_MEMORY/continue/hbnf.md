# Continue: hbnf
Updated: 2026-12-16 PT. Authority: LEDGER §1; DECISIONS 12-15/16.

## State
- #1005 merged to main (`38cc867`) and deployed: hbnf-arcade Version `76992694-04a4-4c2b-a920-9e88a511c4a5` (rollback `70839393-9939-46af-a387-5ddd22f20023`). Live score-slot feed in the Glow map, cross-card basket-only pull safety, a live-breaking dangling `free()` fixed, pad pull-safety dropped (tee pads now semi-permanent markers). Guard (1800 runs, 0 cached) and Quick Round journey both passed on deploy. Readback check warned of propagation lag (not a failure) -- confirm `arcade.hbnightflyers.com` on a phone when convenient; owner device acceptance otherwise pending.
- Jose Salcedo/Pepe alias merged live (DECISIONS L504); no app change needed.

## Artifacts
- Handoff: `handoffs/HBNF_UNIFIED_OPERATIONS_20261216.md`
- RPC `hbnf_glow_live_slots_v1`: `mc_v3/sql/glow_live_slots_20261216{,_test,_rollback}.sql`
- `mc_v3/site/{me.js,holemap.js}`; `scripts/test-holemap-progression.mjs` (40 assertions)

## Open
In order: event physical tag confirmation (incl. no-tag players); real payouts from entry-fee/division fields (`hbnf_matrix_feed_v2`'s `pool:=paid*7` is observation-only, not policy); discreet organizer controls; mobile tap race; rehearsal/release.

## Constraints
UDisc sole official scoring; no API re-research, scorecard/CardCast fetch, origin hbnf deploy, Supabase logs, added cost/external messages. Arcade Actions only. Preserve QR isolation and other lanes.

## Next step
Confirm arcade readback on a phone when convenient (not blocking). Then build, in order: event-specific physical tag confirmation, real payouts, discreet organizer controls, the mobile tap race fix, then rehearse player/organizer journeys and release. No restart of completed work.
