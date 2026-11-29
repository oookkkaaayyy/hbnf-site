# MC v117 Opal deploy and audit, 2026-11-29 PT

LEDGER / SESSION_LOG / DECISIONS entry (kept in this file because those files are too large to rewrite through the connector; fold into them on the next session with a local push).

## Deploy
- Opal /www/mission-control-local now equals repo commit fc3db59806d8e6b1458ce0f50c70d70738f90ec6 (MC v117). /root/mc_repo_sha written.
- Drift reconciled before deploy: Opal sha 39e96ac was not in GitHub. 11 files compared by git blob hash with the live RSEC mapped back to __RSEC__; all differences were v116 vs v117 or older code. No Opal-only content lost.
- Files deployed (10): board.js, dash.js, holemap.css, holemap.js, index.html, mapx.js, messages.html, play/index.html, round/index.html, stats/index.html. admin/index.html untouched.
- Matrix footprint kept: /root/hbnf_matrix_guard.sh and its cron entry untouched.
- Backup: work/_mc/opal_backup_pre_v117_20261129093153.tgz on the Mac (restore into /www on the Opal to roll back).

## Live test (PR 364 round)
- Round scorecard_kyqassmld0m5tnq2ge75u6z2 started and ended from the dashboard (Andrew only). Test row 11 in hbnf_oneoff_rounds deleted; historical rows 7 to 10 kept.
- Cart set to allOff true via POST /json/state {"v":true,"HBNF":{"allOff":true}}. The UI All off button did not change the cart in this run (open item).

## Layout guard (main e41d0c6, Playwright Chromium, --no-large)
- mc dashboard 136 runs, round 51, messages 51, play 51, stats 51, admin 85, classic 34, games 34, v2 34: 0 failures on every page. Warnings only: ios15-css fallbacks, one ellipsis on a very long player name, one tight minus glyph.
- guest page is not covered by the guard.

## Open items
- UI All off button does not reach the cart.
- ERR_BLOCKED_BY_CLIENT console errors unidentified; one-off "Cart is not defined" not reproduced.
- hbnightflyers.com live-snapshot, Local Roots and Layout Builder audits not done.
- Mac disk was 100% full; cleared npm, Codex and Spotify caches (about 5 GB). Free space is still low.
- Guard in the Linux VM needs libxdamage1 extracted to /tmp/debs and LD_LIBRARY_PATH set; the VM has no GitHub credentials, so pushes go through the GitHub connector.
