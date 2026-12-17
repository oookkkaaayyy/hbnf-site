# Continue: hbnf
Updated: 2026-12-17 PT. Authority: LEDGER §1; DECISIONS 12-15/16.

## State
- #1005 merged/deployed 2026-12-16: hbnf-arcade Version `76992694-04a4-4c2b-a920-9e88a511c4a5` (rollback `70839393-9939-46af-a387-5ddd22f20023`). Live score-slot feed, basket-only pull safety, pad pull-safety dropped. Guard and Quick Round journey passed. Readback warned of propagation lag (not a failure); owner device confirmation still pending, not blocking.
- Jose Salcedo/Pepe alias merged live (DECISIONS L504); no app change needed.
- Tag confirmation (branch `hbnf-tag-confirmation-20261217`, not merged): root cause was round-tags.js never loading on mc_v3. Added `hbnf_round_tag_status_v1`/`hbnf_mark_round_untagged_v1` (deployed, tested; reuse existing tag tables). `me.js` calls them directly, no-tag option added. Dead `#tags` menu entry opens an organizer tray. Full guard: 36 failing runs, all pre-existing `mc/round` quick-start issues (confirmed on clean main). QR model checks pass.

## Artifacts
- Handoff: `handoffs/HBNF_UNIFIED_OPERATIONS_20261216.md`
- RPC `hbnf_glow_live_slots_v1`: `mc_v3/sql/glow_live_slots_20261216{,_test,_rollback}.sql`
- RPCs `hbnf_round_tag_status_v1`/`hbnf_mark_round_untagged_v1`: `mc_v3/sql/round_tags_live_20261217{,_test}.sql` (additive, drop both to revert)
- `mc_v3/site/{me.js,holemap.js}`; `scripts/test-holemap-progression.mjs`, `scripts/test-quick-round.mjs`

## Open
In order: merge/deploy the tag-confirmation branch above; real payouts from entry-fee/division fields (`hbnf_matrix_feed_v2`'s `pool:=paid*7` is observation-only, not policy); mobile tap race; rehearsal/release.

## Constraints
UDisc sole official scoring; no API re-research, scorecard/CardCast fetch, origin hbnf deploy, Supabase logs, added cost/external comms. Arcade Actions only. Preserve QR isolation and other lanes.

## Next step
PR from `hbnf-tag-confirmation-20261217`, merge, deploy, verify live, record. Then payouts, tap race fix, rehearsal, release. No restart of completed work.
