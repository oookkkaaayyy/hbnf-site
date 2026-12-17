# Continue: hbnf
Updated 2026-12-16 PT. Authority: LEDGER §1.

## State
- #1005/#1007/#1009: live slots, tag confirmation, Glow payout; live. Device check pending.
- Tap-race fix (branch `tap-scroll-fix-20261217`, not merged): `qrTrayClose` no longer scrolls on close.
- UI bugs (branch `fix-ui-bugs-20261216`): 5/6 fixed, detail LEDGER §1. 6th fixed on Mac, not redeployed.

## Artifacts
- Handoff: `handoffs/HBNF_UNIFIED_OPERATIONS_20261216.md`
- SQL under `mc_v3/sql/`: `glow_live_slots_20261216`, `round_tags_live_20261217`, `glow_payout_live_20261216`
- `mc_v3/site/{me.js,holemap.js,holemap.css}`; `scripts/test-quick-round.mjs`

## Constraints
UDisc sole official scoring; no API re-research, origin hbnf deploy, Supabase logs, added cost. Arcade Actions only. Preserve QR isolation and other lanes.

## Open
PR+merge+deploy both branches above; owner device check; tell Andrew to redeploy `hbnf-v441`; account/sign-in feature needs scoping.

## Next step
PR `fix-ui-bugs-20261216`, hosted checks, merge, deploy via `arcade-deploy.yml`, verify, record.
