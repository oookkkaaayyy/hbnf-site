# LEDGER_ARCHIVE_20261211: Rollback details moved out of LEDGER.md to stay under its size cap.
Current truth stays in LEDGER.md; this file holds rollback/recovery detail only. Nothing here is more current than LEDGER.md.

## 1. HBNF
- Origin historical v397/9e9b27a1/9d549e5c; PUT workers/scripts/hbnf/schedules [{cron:'* * * * *'}]. Full oneoff/edge ID list in LEDGER_ARCHIVE_20261206.md. hbnf 12-09 rollback: redeploy prior Version ID 6fcd9ce4-cc0f-495e-9276-3db90080a29e via wrangler deploy on commit 41bb22a (pre-PR773/774/775), or `wrangler rollback` to that Version ID from Andrew's Mac.
- Builder revert #224/prior Doc, layout150408 restore17; SVGv1/#622. Opal opal_backup_pre_<ID>.tgz list for 12-01/02 in LEDGER_ARCHIVE_20261206.md. /root/nginx_pre_frame_20261201.tgz; remove hbnf-frame.conf and restart nginx.
- 12-09 wind arrow rollback: revert PR #773 (squash d331993f519ac0c9ae5c46cc272dddc042904bd2) and redeploy prior Version ID.
- 12-09 Layout Builder drag-reorder rollback: revert PR #465 on oookkkaaayyy/local-roots (squash 7818dcf9687c78d673a04663cb2333984f184631).
- 12-09 remember-me/tag-input rollback: revert PR #774/#775 (squash fc1856bd9e24c1135ed53ed4c70dce0df68ad97d, 8aaebb3f314dd15cdccc8a8c7969d952db019d73) and redeploy prior Version ID.
- 12-11 Quick Round rollback: drop the four new tables/functions listed above in project phcpbvuqibyarpfrftgx (nothing else reads them, so dropping is harmless), or just leave unused; close/do not merge local-roots PR #466 (branch quick-round-foundation-20261211), or revert its squash commit if merged.


## 2. Cart
- GameBridge r3/r2/stable-seq rollback binaries/hashes: mc_v3/firmware_g165_pause/artifacts/gamebridge-r4-pause-20261207/ (full set).
- Opal 12-09 rollback: /root/opal_network_rollback_20261209_1613/ (repeater.current, wireless.current; exact hashes in LEDGER_ARCHIVE_20261209_1836_PRE_GB10.md); follow that folder's own notes.


## 6. Good Work
- Site project appgprj_6b089e02a9f48191b46d5b0c4a314d4e; v146 appgver_903f97354e5081918166f98c3e76759; v145 6d3bf94ec908819192f2595f099c66c2; v144-v62 in LEDGER_ARCHIVE_20261206.md. v151 rollback appgver_3080a4f705c8a19193c94993eacae23, deployment appgdep_6b15ddebea148191b33bb058053cbc9e.
- Ingest v15/v9/v5; digest 30c44ef; drop good_work_home_work; revoke EXECUTE on supabase/rollback/20261204232600_good_work_activity_overview.sql, 20261203173500_good_work_owner_account_activity.sql. HBNF restore functions from D&U/migration history.

