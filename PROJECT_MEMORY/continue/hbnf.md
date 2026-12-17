# Continue: hbnf
Updated 2026-12-17 PT. Authority: LEDGER §1.

## State
- #1005/#1007/#1009/#1011 (2026-12-16/17): live slots, tag confirmation, Glow payout, tap-scroll fix, all live; versions/rollbacks LEDGER §1. Owner device check pending (`#tags`, player prompt, payout line).

## Artifacts
- Handoff: `handoffs/HBNF_UNIFIED_OPERATIONS_20261216.md`
- SQL (all additive, drop to revert) under `mc_v3/sql/`: `glow_live_slots_20261216`, `round_tags_live_20261217`, `glow_payout_live_20261216`
- `mc_v3/site/{me.js,holemap.js}`; `scripts/test-quick-round.mjs`

## Constraints
UDisc sole official scoring; no API re-research, origin hbnf deploy, Supabase logs, added cost. Arcade Actions only. Preserve QR isolation and other lanes.

## Open
In order, no restart: owner device check (`#tags`, player prompt, payout line); rehearsal/release.

## Next step
Owner device check, then rehearsal/release.
