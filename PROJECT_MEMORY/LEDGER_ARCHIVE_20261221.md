# Archived from LEDGER.md section "1. HBNF" > Rollbacks, 2026-12-21

Superseded hbnf-arcade deploy rollback pointers: each was the live Version briefly, then replaced by the next sequential deploy on the same worker. Only the last (b7df8bae, kept live in LEDGER.md) is current. Full PR/deploy detail for all of these is already in LEDGER_ARCHIVE_20261216.md and SESSION_LOG.md.

- Quick Round/unified-ops: live Version `76992694-04a4-4c2b-a920-9e88a511c4a5`; rollback `70839393-9939-46af-a387-5ddd22f20023` (`npx wrangler rollback 70839393-9939-46af-a387-5ddd22f20023 --name hbnf-arcade`).
- Tag confirmation: live Version `050828e3-e10e-4016-bc8c-f76ad1b3b1cb`; rollback `9567b91e-c9d5-471e-b464-981ae892ae67` (`npx wrangler rollback 9567b91e-c9d5-471e-b464-981ae892ae67 --name hbnf-arcade`).
- Glow payout: live Version `6fab6b14-f3e7-41fd-9139-a9b5fc9e394c`; rollback `2546932a-c40b-4798-901e-43e5b5d853a5` (`npx wrangler rollback 2546932a-c40b-4798-901e-43e5b5d853a5 --name hbnf-arcade`); SQL rollback `mc_v3/sql/glow_payout_live_20261216_rollback.sql` drops `hbnf_glow_payout_v1`.
- Tap-scroll fix: live Version `acbc93ec-a822-45c2-9e96-a1a74b0eff1e`; rollback `d5f07a84-c832-4628-aff0-97d6bc42e5f4` (`npx wrangler rollback d5f07a84-c832-4628-aff0-97d6bc42e5f4 --name hbnf-arcade`).

## Superseded "Live now" PR detail lines (compressed in LEDGER.md to one pointer line)
- 2026-12-17 07:03 UTC (2026-12-16 PT): PR #1013 merged (`287368a`): 5/6 owner-reported home bugs fixed (me.js/holemap.js/holemap.css). Full detail: LEDGER_ARCHIVE_20261216.md.
- 2026-12-15 18:24 PT: PR #1002 (`2e5a394`) fixes the Glow home map default to the signed-in player's own team hole via `glowHole(rows)` in `mc_v3/site/me.js`.
- 2026-12-15 PT: wrong basket labels root-caused and fixed (single-match guard, `69544aa3`). Full detail: LEDGER_ARCHIVE_20261216.md.
- 2026-12-15 PT: PR #1005 merged (`38cc867`), live Glow score-slot feed + pull safety, deployed. Full detail: LEDGER_ARCHIVE_20261216.md.
- 2026-12-17 00:26 UTC: PR #1007 merged (`315ece9`), tag confirmation (`#tags` organizer tray), deployed as hbnf-arcade `050828e3-e10e-4016-bc8c-f76ad1b3b1cb`; owner device check pending. Full detail: LEDGER_ARCHIVE_20261216.md.
- 2026-12-17 PT: PR #1011 merged (`cab3cdc`), mobile tap race fix, deployed as hbnf-arcade `acbc93ec-a822-45c2-9e96-a1a74b0eff1e`. Full detail: LEDGER_ARCHIVE_20261216.md.
- Arcade UI safeguards stable; rollback: LEDGER_ARCHIVE_20261216.md.
- Quick Round main-screen scoring #993 (`29af325`), deployed; archive has details.
