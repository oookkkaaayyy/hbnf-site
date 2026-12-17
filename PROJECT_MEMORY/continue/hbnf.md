# Continue: hbnf
Updated: 2026-12-17 PT. Authority: LEDGER §1; DECISIONS 12-15/16.

## State
- #1005 (2026-12-16): Version `76992694-04a4-4c2b-a920-9e88a511c4a5` (rollback `70839393-9939-46af-a387-5ddd22f20023`); live slots, basket-only pull safety. Jose Salcedo/Pepe alias merged live (DECISIONS L504).
- #1007 (2026-12-17): Version `050828e3-e10e-4016-bc8c-f76ad1b3b1cb` (rollback `9567b91e-c9d5-471e-b464-981ae892ae67`). Tag confirmation; detail LEDGER §1. Owner check of `#tags` pending.
- Glow payout (branch `hbnf-glow-payout-live-20261216`, not merged): $10/$3/$7 split owner-confirmed correct, not a bug. `hbnf_glow_payout_v1` shows live pool/leader/ace pot, reusing existing tie/ace math. Skins ace-pot rollover already established, LEDGER §1; no Skins code needed. Guard/QR clean.

## Artifacts
- Handoff: `handoffs/HBNF_UNIFIED_OPERATIONS_20261216.md`
- SQL (all additive, drop to revert): `glow_live_slots_20261216`, `round_tags_live_20261217`, `glow_payout_live_20261216` under `mc_v3/sql/`
- `mc_v3/site/{me.js,holemap.js}`; `scripts/test-holemap-progression.mjs`, `scripts/test-quick-round.mjs`

## Open
In order: merge/deploy the payout branch above; owner device check of `#tags` tray, player prompt, and payout line; mobile tap race; rehearsal/release.

## Constraints
UDisc sole official scoring; no API re-research, scorecard/CardCast fetch, origin hbnf deploy, Supabase logs, added cost/external comms. Arcade Actions only. Preserve QR isolation and other lanes.

## Next step
PR from `hbnf-glow-payout-live-20261216`, merge, deploy, verify live, record. Then tap race, rehearsal, release. No restart of completed work.
