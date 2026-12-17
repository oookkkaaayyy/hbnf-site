# Continue: hbnf
Updated 2026-12-17 PT. Authority: LEDGER §1.

## State
- #1005/#1007 (2026-12-16/17): live slots + tag confirmation, live; detail LEDGER §1. Owner check of `#tags` pending.
- #1009 (2026-12-17): Version `6fab6b14-f3e7-41fd-9139-a9b5fc9e394c` (rollback `2546932a-c40b-4798-901e-43e5b5d853a5`). Live Glow payout (`hbnf_glow_payout_v1`); detail LEDGER §1. Owner device check pending.
- Tap-race fix (branch `tap-scroll-fix-20261217`, not merged): `qrTrayClose` no longer scrolls on close; detail LEDGER §1.

## Artifacts
- Handoff: `handoffs/HBNF_UNIFIED_OPERATIONS_20261216.md`
- SQL (all additive, drop to revert) under `mc_v3/sql/`: `glow_live_slots_20261216`, `round_tags_live_20261217`, `glow_payout_live_20261216`
- `mc_v3/site/{me.js,holemap.js}`; `scripts/test-quick-round.mjs`

## Constraints
UDisc sole official scoring; no API re-research, origin hbnf deploy, Supabase logs, added cost. Arcade Actions only. Preserve QR isolation and other lanes.

## Next step
In order, no restart: PR from `tap-scroll-fix-20261217`, merge, deploy, verify, record; owner device check (`#tags`, player prompt, payout line); rehearsal/release.
