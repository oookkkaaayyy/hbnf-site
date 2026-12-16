# Continue: hbnf
Updated: 2026-12-16 PT. Authority: LEDGER.md §1; DECISIONS 2026-12-15/16.

## State
- #993–#998 shipped via #999, arcade version 769f33e2-ece8-4cdd-8d84-790ff73e5328 at 100% at that release; rollback cc61cbf4-d682-436a-9daa-6de3205e908f. Guard 1800 runs/0 cached; journey passed with one explicitly authorized non-gating mobile tap race.
- #1002 merged 2e5a394; arcade deployment workflow 49701838951 succeeded; Claude reports live me.js contains glowHole. Do not assume #999 is current arcade version after #1002.
- Quick Round: setup-only tray, main scorecard, 60-minute read-time expiry, discreet History, per-device edit keys, map follows round id. SQL migration quick_round_history_20261215 applied. No ordinary stats contribution. Owner acceptance pending.
- Edge label hotfix: Claude reports deployed/readback verified 69544aa3cc7f4a7abf557c749278ed1d, four corrected holes and other 14 unchanged; see LEDGER for exact guard, receipt, rollback and ground truth. Mirror still old. No hbnf origin deploy.

## Artifacts
- me.js; mc_v3/sql/quick_round_history_20261215{,_test,_rollback}.sql; scripts/test-quick-round.mjs; scripts/deploy/arcade.sh; .github/workflows/arcade-deploy.yml.
- mc_v3/site/holemap.js unified mirror; live hbnf-edge patch_home.mjs HBMAP_UNIFIED branch, content/v2 read, content PUT. Cloudflare-only edge source authority per WHERE_THINGS_ARE.
- Claude local documentation commit 195296e not on GitHub; its evidence consolidated in this branch's ledger/log. Do not duplicate.

## Open
1. Protect edge guard against replacement; port bd<8 to mirror with regression covering H2/H6/H13/H15 and existing correct matches; verify live source before changes.
2. Root-cause non-hanging Quick Round mobile tap race and restore step() from stepKnownIssue.
3. Owner device acceptance for Quick Round and Glow map.

## Constraints
- UDisc exclusive official scoring; no API re-research, duplicate score entry or replacement. Optimize available exports/layout transfer, not unofficial endpoints. Keep native Quick Round isolated.
- No deploy to worker hbnf; no source-of-truth fork, no live production mutation in handoff. GitHub Actions deploy authorization scoped only to hbnf-arcade. Keep Quick Round history in tray, not menu; preserve stats isolation and device edit rights.

## Next step
Finish docs-only preflight/PR first. Then verify edge guard durability and mirror regression; trace available UDisc export fields and existing event/geometry/identity/settlement contracts; prioritize layout/card correctness, event tag/no-tag confirmation, one-tap payouts and discreet organizer controls. Preserve established rules, history, rollback; no production changes before scoped gates. Do not repeat freeze diagnosis.
