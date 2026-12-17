# Continue: hbnf
Updated 2026-12-16 PT. Authority: LEDGER §1.

## State
- #1005/#1007/#1009/#1011: live slots, tag confirm, Glow payout, tap-scroll; live, LEDGER §1.
- UI bugs (`fix-ui-bugs-20261216`): 5/6 fixed. 6th fixed on Mac, redeployed (hbnf `cb37d2c4`).
- Device check pending: tags, player prompt, payout, hole row, tree/OB, QR tray.

## Artifacts
- Handoff: `handoffs/HBNF_UNIFIED_OPERATIONS_20261216.md`
- SQL under `mc_v3/sql/`; `mc_v3/site/{me.js,holemap.js,holemap.css}`; `scripts/test-quick-round.mjs`

## Constraints
UDisc sole official scoring; no re-research, origin hbnf deploy, Supabase logs, added cost. Arcade Actions only. Preserve QR isolation and other lanes.

## Open
Merge/deploy `fix-ui-bugs-20261216`; device check above; rehearsal/release; sign-in TBD.

## Next step
Merge, deploy via `arcade-deploy.yml`, verify, record.
