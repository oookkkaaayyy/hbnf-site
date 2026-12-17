# Continue: hbnf
Updated: 2026-12-17 PT. Authority: LEDGER §1; DECISIONS 12-15/16.

## State
- #1005 merged/deployed 2026-12-16: hbnf-arcade Version `76992694-04a4-4c2b-a920-9e88a511c4a5` (rollback `70839393-9939-46af-a387-5ddd22f20023`). Live score-slot feed, basket-only pull safety, pad pull-safety dropped. Guard and Quick Round journey passed. Readback warned of propagation lag (not a failure); owner device confirmation still pending, not blocking.
- Jose Salcedo/Pepe alias merged live (DECISIONS L504); no app change needed.
- Tag confirmation (branch `hbnf-tag-confirmation-20261217`, not yet merged): two new Supabase functions deployed and test-passed (`hbnf_round_tag_status_v1(date,text)`, `hbnf_mark_round_untagged_v1(date,text,text,uuid)`), reusing `hbnf_round_tag_entries`/`hbnf_tag_authority_state`/`hbnf_current_tag_entries` and `hbnf_verify_round_tag_v1` -- no second tag system. `me.js`'s `tagIfKnown`/`roundTagNudge` no longer depend on round-tags.js (which is only ever loaded on the legacy admin SPA, never on mc_v3); player prompt now has a "no tag tonight" option. The dead `#tags` Tags-menu entry (previously clicked a `t-tags` element that does not exist anywhere) now opens a discreet organizer tray listing tonight's roster with status and a quick fix per player. Full `npm run guard:layout:full` run: 36 failing runs, all in `mc/round` quick-start fixtures (Quick Round Done/Add/History tap targets, contrast, overlap) -- confirmed identical in count, test, and viewport on clean main before this change (scoped rerun), so pre-existing and unrelated, not introduced here. `node scripts/test-quick-round.mjs --model` passed (QR isolation intact).

## Artifacts
- Handoff: `handoffs/HBNF_UNIFIED_OPERATIONS_20261216.md`
- RPC `hbnf_glow_live_slots_v1`: `mc_v3/sql/glow_live_slots_20261216{,_test,_rollback}.sql`
- RPCs `hbnf_round_tag_status_v1`/`hbnf_mark_round_untagged_v1`: `mc_v3/sql/round_tags_live_20261217{,_test}.sql` (no rollback file -- additive, reuses existing tables; drop both functions to revert)
- `mc_v3/site/{me.js,holemap.js}`; `scripts/test-holemap-progression.mjs` (40 assertions), `scripts/test-quick-round.mjs`

## Open
In order: merge/deploy the tag-confirmation branch above; real payouts from entry-fee/division fields (`hbnf_matrix_feed_v2`'s `pool:=paid*7` is observation-only, not policy); mobile tap race; rehearsal/release.

## Constraints
UDisc sole official scoring; no API re-research, scorecard/CardCast fetch, origin hbnf deploy, Supabase logs, added cost/external messages. Arcade Actions only. Preserve QR isolation and other lanes.

## Next step
Open a PR from `hbnf-tag-confirmation-20261217`, merge, deploy via `arcade-deploy.yml`, verify the organizer tray and player prompt live, record the release. Then real payouts, the mobile tap race fix, rehearsal, release. No restart of completed work.
