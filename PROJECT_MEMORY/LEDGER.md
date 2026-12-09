# LEDGER: current truth, 2026-12-07 PT
Recompacted from main 65a20f42 (narrative moved verbatim to LEDGER_ARCHIVE_20261206.md); first compaction from main ca584f74. Last recorded state, not a new live audit. Archive = LEDGER_ARCHIVE_20261205.md (exact original plus header); earlier LEDGER_ARCHIVE_20261203.md, HISTORY_LEDGER_20261122.md. Verify live identity and rollback before mutation. Check historical IDs in archives.

## 0. Live snapshot
- hbnf | hbnightflyers.com v441 5d2dc545 | rollback 1fedce2a (v438); never deploy this repo to origin.
- hbnf-edge | hbnightflyers.com, 12-04 14:00 admin removal | rollback 7934bd6d-4976-446f-af08-da7f72867b06; prev9 retained.
- hbnf-oneoff | 10535705-f1fe-480b-bf9d-fdf0b66fb9f3 | f0c44554; hbnf_internal.fn_backup_20261205, oneoff_rounds_backup_20261205.
- hbnf-arcade | arcade.hbnightflyers.com 903af5e2-1035-498f-a735-3d833a70b916 | 1c427784-3cd2-4eba-8535-8c21ba2baed3.
- Relay | full publish 96e29a9 12-06 15:35 (all 200, rollback not executed); hbnf-cart-remote a3043a30 last explicit version | prior bundle; d8f6ad7a/cece3b1b, 7451ade.
- Elite | 192.168.77.10 WLED16.0.1 g164 (reports g163), wired to Opal LAN since 12-06 00:50 | fw_g163.bin via fl.sh.
- Opal | MC 96e29a9 + Arcade host 27b3cae; Frontier 5 GHz restored 2026-12-07 on sta1, BSSID d8:47:32:27:87:ff, channel 44, WAN 192.168.68.90; repeater auto=0/smart_reconnect=0, netwatch switch calls=0; HBNF-Cart wlan0 2.4 GHz channel 4 enabled with 3 associated clients. Verification: 20/20 upstream pings (0% loss, 8.6–12.5 ms); 20/20 paced Elite API GETs (max 0.18 s). Rollback: /root/opal_network_rollback_20261207_144911/{wireless.current,repeater.current}; source backup /root/wireless.working_5g_20261206, /root/repeater.working_5g_20261206.
- GameBridge | Installed `gb8-bp32-rbguard-r3` by authenticated alternate-slot OTA after PR #748 merge. Direct and Opal-proxy `/s` both HTTP200, ota:stable, boot 897154823, IDs [770301,770302] preserved, c:[0,0] while controllers off, cart0 idle. r3 routes either seat to player one in solo sessions; two-player mapping unchanged. Pinned 4.1.0 build, solo logic + menu tests pass. Artifact/hash/build and r2 + stable rollback images: `mc_v3/gamebridge/bluepad32/artifacts/gb8-bp32-rbguard-r3-solo-anyseat-20261207/`. Stable Frontier 5GHz uplink and Cart 2.4GHz AP verified unchanged. Physical Controller2 gameplay, vibration, and hold-A acceptance remains.
- GameBridge menu and gameplay seat corrections: menu input tracks edges per seat; solo gameplay accepts either seat and routes to player one. Menu and logic host tests pass. r3 firmware identity distinguishes it; build/test/artifact evidence and rollback images are checkpointed. Preinstall board state r2 stable, both seats connected, pair IDs retained.
- Aux | SP803E 192.168.77.11 online; GND reseated, boot preset 1 (UV full on), cfg def.ps=1; both UV lit (owner 22:45) | preset 250 kept as fallback.
- HBNF DB | phcpbvuqibyarpfrftgx, one-off guards and consolidated crons | backups above; cron_consolidate_matrix_cycle_on_demand.
- LR | localrootsdg.com Pages, #459 dashboard, Builder v91 | prior Pages deployments (Archive).
- D&U DB | wtymjxscneufjlkkywyg, du-stencil-gen v10/dye v12/owner-dashboard v6; lr-integrity-watch v15/lr-coverage-watch v1/lr-sync-hbnf v10 last recorded | stencil v8 unavailable, dashboard v5, integrity v14.
- Good Work | v152 goodworkgreatjob.com; source b200a1256b5e7fe983441ce9f3c089a1ba6cbbf2, deploy appgdep_6b15efc4475881918b9df7b4041e03e6, rollback v151 appgver_3080a4f705c8819193c94993ea8cae23; ingest v16/digest v7; backend fixes open.
- 11-22 historical workers: hbnf-round, hbnf-cart2-private-stage-20261010, hbnf-matrix-firmware-stable, hbnf-opal-ipk-1-2-1/2/3, dyedandunattached, pias-glow-monitor, jennyandrewchores. Archive 11-22 audit; 12-04 deleted edge prev..prev8 and hbnf-seq20-recovery-pointer-temp.
- AKS | private PROJECT_MEMORY canonical, conductor disabled | prior main/archive.

## 1. HBNF
### Live now
- Scoring, conflict-safe league_state, ace parity, stage/autoclose, provisional tags, backup restore/security audit complete (#115/#147; Archive 11-22); B1 buyer tags DB done, caller pending.
- Jan-Dec season average to par, min max(3,ceil(40% rounds)); shared hbseason.js (#511, LR #433); winners/ties #516/518/519/523; Matt L.=Matt, Matt S distinct, Alejandro corrected (12-04). Finals recommended Jan5 2027 top8 incl ties.
- Shared home/offline Stats, Tags/profile/picker/menu/cart tray, /_sb cache-first, casual next-hole map live (Archive 12-01/02). Admin404; Glow/Skins links removed, pages retained. Rejected restyles superseded.
- One-off wake/end live (ONEOFF_WAKE_20261203.md; Archive 12-05 18:50, 13 SQL/6 parser tests). Glow cron WED0-7,TUE23,daily18 UTC; daily verified 12-04; conditional Matrix cron/hourly checks/idle guard/single-state names live.
- Builder v91 geometry/stats/print (Archive 11-29 to 12-02); v84 closed by owner. 107-point table, Glo sequence and guides optimized_glo_layout_2026-11-24.md / optimized_glo_light_guide_2026-11-24.md; layout150408 hole8 17 Short to Basket A physical8,274ft par3.
### Open
- 12-08 Glow verifies weekly sync, live board/map and DB load; next casual round end timings. Owner grades Stats/Tags/picker/first load/profile/live views; real iPhone Apply and print, two-person guide on course; confirm basket variants/lengths in UDisc, Path-by-16 approximate, route not field-verified. Finals format owner-adjustable.
- Staged laneb-g74 glow.html durable unsent draft and scripts/buy-tag.mjs not deployed. hbnf_cart_bridge_report_v1 secret-check remediation SECDEF_AUDIT_20261123.sql requires approval. DB hbnf_season_standings_v1 different round definition (arcade_card); reconcile. Remaining direct arcade_me/name reads to /_sb as caches refresh.
- Whole-site new-user pass, page-by-page guard, Stats/Tags visual review, owner cookie/cart drawer; prior full MC timeout, use scoped policy.
- Tee Mylar v2 (#622,21 x3in gaps1-1/8 and3/8), vinyl v1 (21 x2.9in no aperture): retry Explore4 12x24 mat "26 inches" error, clean sensors/On Mat; Fine-Point350/3x 10mil trial/import/cut/peg fit/bond/durability unverified. Apply after stake seated (12-03).
### Blocked
- Disk IO quiet-day 379 samples/0 FAIL,3.8-4.1MB/s vs5 baseline, swap active/thin margin. No migration; 12-08 round then 12-09 09:20 PT trig_014aFCxMeeHwLWf2FiCjjPNd; DISK_IO_20261204.md, work/_mc/db_analyze.py. D1/Pro only if needed/approved.
- Log overage not proven resolved: 12-04 Egress1.55/5GB grace12-09, Query156/100GB, Ingestion1.11/1GB. Never read Supabase logs; dashboard/pg_stat_statements/cron/net/CF; new polling >=120s idle and row estimate; preserve live freshness.
- RSEC exposed, keyless page fixed e252ccb0 (rollback a8337398); owner decides rotation.
### Rollbacks
- Origin historical v397/9e9b27a1/9d549e5c; PUT workers/scripts/hbnf/schedules [{cron:'* * * * *'}]. Oneoff e8dde5a3-f73c-4f00-be90-3a9fbe06087f/f3d6a38f/f0c44554/c06f2c3e; edge 9f47e4fb-59b9-4e44-b16d-fb55da2db92d,0720db82-ac17-4a87-8534-fd4212b70bb1,e3aaa052-d622-4c55-af3b-cddb7392b79a,9f5d1568,e9880b71-5ffe-4726-a021-dd29ddb83eef,7934bd6d-4976-446f-af08-da7f72867b06,prev9. Alias rollback12 keys (11-22 names); legacy admin work/_mc/legacy_hbnf_admin_20261204/.
- Builder revert #224/prior Doc, layout150408 restore17 Main/"8. 17 to 8"; SVGv1/#622. Opal opal_backup_pre_<ID>.tgz list for 12-01/02 in LEDGER_ARCHIVE_20261206.md (HBNF Rollbacks). /root/nginx_pre_frame_20261201.tgz; remove hbnf-frame.conf and restart nginx. Archive.

## 2. Cart
### Live now
- Handoff closeout receipt PR #751 merged to main as `3c68fd404644adf4a2af4207ff437fc5a3c13bdd`; PROJECT_MEMORY check 869 and Layout guard 660 passed. Drive Cart STATE appended and retrieved with PR #750 outcome.
- PR #750 merged 2026-12-07 PT as `6022c7683b5b100df1fd68b8fe3206863528d016`; PROJECT_MEMORY check and automatic layout guard both passed. Candidate sources, r4 and rollback binaries, hashes, build limits, Claude handoff and 214-commit index are now on main. No deployment/install; physical acceptance pending.
- Elite last verified WLED16.0.1 g164 over Ethernet; API marker fw=g163 is stale. Preserve g164 binary, Matrix, pairing/NVS, Opal and UV. Rollback g164 SHA256 aab448b6a4c3f3f3357785862f86b41ac4e65125378669cc495384f27a7237ea.
- Opal Frontier 5GHz sta1/BSSID d8:47:32:27:87:ff/channel44 and HBNF-Cart 2.4GHz wlan0/channel4 retained. 20/20 upstream pings and 20/20 paced Elite API reads (Dec7). Network rollback `/root/opal_network_rollback_20261207_144911/`.
- 2026-12-07 20:45 PT restore set `auto=1/smart=1/switch_interval=45` live, verified clean at the time. 21:12 PT owner reports Wi-Fi still dropping (Mac + iPad) and admin panel shows Frontier3920 2.4G again; owner moved Mac to home Wi-Fi (not Opal) pending real fix. NOT actually fixed; re-open investigation, do not re-claim fixed without a live drop captured in logs. Rollback `/root/opal_network_rollback_20261207_201500/`.
- GameBridge installed r3 `gb8-bp32-rbguard-r3`, OTA stable, IDs [770301,770302] retained. PR #748 `9cdc44b`; #749 `1276df7`; r2/stable-seq rollback in r3 artifact folder.
- Arcade polling repair deployed to Opal 12-07 13:12 PT; live cache v142; local rollback `/root/cart-arcade-rollback-20261207-eaed3d7/`. Official host `http://arcade.hbnightflyers.com/`; do not use router IP as Arcade URL.
- Matrix output restored after owner reseated data wire. Preserve working Matrix output and UV safety.
### Open
- iPad mini Cart tray defect: `arcade.hbnightflyers.com` HTTP now uses same-origin `/index.html` (Opal redirects to local Cart); LAN/public HTTPS retained. Branch `codex/ipad-mini-cart-tray-20261207`, baseline `334369f02c5e3acca0f10859e10505ed8b4c70d8`; rollback = revert PR. PR #753 checks green; not merged, pending iPad preview acceptance.
- 2026-12-07 candidate Start/Pause/Resume + Home/Quit is source/test complete; not released. GameBridge r4 OTA SHA256 `47a95f1c82f29d8d74a9ba23176b160128122a5480ca3a4b543d9f6d5b08d024`, merged SHA256 `533bd4805a245bce7530bab870335c9bc343cf9ab250a5596146b4881f93645e`; packaged with r3/r2/stable rollback in `mc_v3/firmware_g165_pause/artifacts/gamebridge-r4-pause-20261207/`. Do NOT install alone: current Elite lacks pause API. Elite source/tests in same folder; candidate did not link.
- Elite build base mismatch demonstrated: available `/Users/andrew/local-roots/work/g102_s57` has 361 dirty/untracked paths and is not frozen. With pinned `hbnf_elite_slim2`, candidate overflowed IRAM by 5956 bytes; unchanged g164 source also overflowed by 5236 bytes. Recover the exact g164 source/build base before further build; do not trim unrelated features. Exact source hashes, repeat script and error in `mc_v3/firmware_g165_pause/BUILD.md`.
- Targeted pause tests: state 7/7; Elite source contract 6/6; GameBridge C++ logic PASS (includes C2 Start solo route); Arcade `node --check` and diff check PASS. Actual simultaneous-controller, navigation/gameplay per seat, rumble, pause/quit, hold-A and inactivity acceptance remains physical. Do not claim verified from host tests.
- Complete cold-start handoff and 214-commit changed-path index: `PROJECT_MEMORY/CLAUDE_HANDOFF_CART_20261207.md`, `PROJECT_MEMORY/handoffs/NEXT_SESSION.md`, `PROJECT_MEMORY/handoffs/MAIN_CHANGE_INDEX_20261204_07.md`. Older detailed controller chronology: `CART_CONTROLLER_HANDOFF_20261207.md`; pre-update ledger archived as `LEDGER_ARCHIVE_20261207_PRE_PAUSE.md`.
- Throw v0.4 #746 merged (86 tests, reverified `f7c6300`); music v0.2 #721 merged `76c5638`. Offline, no device/field acceptance. Owner ran `xcrun swiftc` himself: PoseClipReader/PoseExtractCLI compiled clean on real Apple SDK, first real compile. v0.6 added `native/ios_app/` SwiftUI capture app (unchanged ThrowCapture.swift + Xcode project) so field capture doesn't wait on a clip; not compiled this session. See README v0.5/v0.6, CART_NEW_LANES_20261207.md.
- 2026-12-09 PT: PR #776 (not yet merged, `feat/throw-analysis-capture-app-20261207`) fixes `pose_candidates.mjs`'s universal-withheld bug: confidence floor .85->.6, verified against real pose JSON (shoulder/wrist mean ~.82 during the throw, below old floor; genuinely occluded ankle on one clip measured .04-.19, still correctly withheld at .6). Prominence thresholds made relative-to-clip instead of fixed absolute. Added `release_checks.mjs`: general five-check rules engine (forearm angle, torso lean, wrist stability, rotation timing, power-pocket at release), research-sourced, no personal calibration needed, wired into `reviewFormClip`. Verified against all 5 real reachback-eligible clips; caught/fixed a real angle-math bug (raw compass vs. deviation-from-horizontal) during that testing. Added but NOT wired: `outcome_link.mjs` (per-user TechDisc outcome linking) - owner decision 2026-12-09 to defer personal calibration to a later phase. Known limitation disclosed: `wristStabilityAtRelease` is a 2D jitter proxy, over-triggers, slated for replacement by native 3D body-pose capture (Apple `VNDetectHumanBodyPose3DRequest`, iOS17+), not further 2D tuning. Next: native 3D-pose swap (owner's Xcode/Mac), then real on-course test.
### Rollbacks
- GameBridge immediate r3 OTA SHA256 80ec69820562d96d26915327465111195b3ed1db4df03976aac18b6ec144d57c; r3 merged SHA256 82e94cfaaaa37edd0609b4bc1f174b3ecf7114da5a7a68c690d81296419c4445. r2 OTA SHA256 3bb8163446dec97e0fdb937b24aabd6011a528f933ddc5182cd4be296fbf443b; stable-seq SHA256 ad6123bb3c9a46cc9978361a2b410c34f0b3c2cb08ac725579154c53ae73db57. Full rollback binaries under r4 artifact directory.

## 3. Local Roots
### Live now
- Events completeness/provenance/coverage/integrity #315/316; prior backlog cleared11-22; 11-30 five UDisc series rechecked29+2 rows, Dog Haus12-01/08 added. Weather18+ #302/304; a11y #314/318, CSS #308.
- Owner dashboard #441-459 edgev6 signed in; visits, not bot-contaminated uniques, owner exclusion since Dec4, prior history inseparable. Header/menu and icon served.
### Open
- Events lane #162/#10, drafts #163/#123; 11-30 queue124 incl112 fields,5 completeness,1 series evidence; integrity request2924 unread; other11-17 events not rechecked, refresh expiring HBNF Glow/oak-grove-howards-weekly. La Mirada reflag, Cowtown no readable2026 source, Eldo11-22 five fields at audit; verify.
- Real iOS; visits/cache readback; Home Screen letter tile (fresh /admin/?v=2, installed icon/other sites); mark iPhone/iPad Pro/mini localrootsdg.com/?me=owner. Menu-open guard intentionally omitted; responsive-overrides.css dead.
- Patches ~60 six-up prints, borrowed15x15 press; no-sew heat-activated hook or72F muslin/edge seal/adhesive trial one logo+URL; peel/durability after cure; 0143/PS-47/Fabric Fusion91024, price/heat settings unconfirmed, no purchase/build (11-29).
### Blocked
- conejo,dog_haus,ladgc_cdgs_series,murrieta,nadgt,riverside_parks_martha,san_diego_aces,ventura disabled: data/permission; other agent owns pipeline. No unapproved extraction/outreach.
- Rollback integrityv14; dashboardv2 bd26d7a4,v3 (uniques not recommended),v4,v5; revert #454/#456/#457; cron.alter_job prior commands via cron_consolidate_matrix_cycle_on_demand/gate_notify_and_digest_crons; patch docs revert.

## 4. D&U
### Live now
- Gallery/Stencil/photo/gestures/170mm #300, Dye lab/admin spend/downloads #312, stencil-genv10 (v9 superseded). Disc panel #395 fd0b0a2 (#394 reverted), physical iPhone pending. Accuracyv12 #325/hbnf-disc-dye-preview #4, controlled photos pending #62. du-notify due-only cron.
### Open
- C2 gallery stencils/C4 device checks. Rig frame done, no braces; laser1/4-20 single rail pending. IMG_3788/3789/3790 DNG unreadable, JPEG/PNG/HEIC needed. Fixture11in opening/spindle datum/two parallel hinge pins/stop; build/test sacrificial disc, Oracal bubbles/edge lift (11-30).
- Controlled actual-disc swatches, preserve glow, replace estimates with photos; palette purchases not accepted. Onyx trial8.50g powder/197.50g acetone/0 water unvalidated; settle/filter; 11mL barrel assumption, Tandy2098-04/07 remove tip with cap/prime, acetone reuse unverified. Amazon10-20mL reusable multipack NORM-JECT PP/PE preferred listing unverified; B09PHN9NN2/B0C6F4YDWK/B09STNVK24/B00BQLI27U price/seals/leaks unverified.
- Heating HANJION75W B08R3MG45H ~8.5in reflector, LUCKY HERP250W red separate; four more not bought/tested, fixture model/rating unknown; rated ceramic sockets (12-02).
- 12-07 owner tested portable three-disc rig; under one 75W reflector, an edge-reaching Floetrol stencil dyed at center but almost not at outer rim despite full wet coverage. Cause NOT measured; assess covered-disc center-vs-edge temperatures and lamp spread, avoid buying/rebuilding before test. No claim of resolved heating or safe fixture mounting.
### Blocked
- Physical owner checks; predictor other worker; C5 business owner-go only ($15 stencil/dye up to3 colors in person). Rollback stencilv8 absent, redeploy source minus cost changes; docs revert; gate_notify_and_digest_crons.

## 5. AKS
### Live now
- GameBridge source is in the repo at mc_v3/gamebridge/gamebridge/. Build toolchain on the Mac at ~/local-roots/work/gbbuf/toolchain/ (arduino-cli + bluepad32 core, esptool shim to pio_venv python); OTA via curl to 192.168.77.30/update with gamebridge/.otakey.
- Canonical memory since11-21; AGENTS/CLAUDE/hooks/PR template/auto-log/Drive/client pointers. Conductor disabled; PR689 closed (REVISE). 12-05: LEDGER compacted (PR696, history LEDGER_ARCHIVE_20261205.md); tiered boot in START_HERE/PERMISSIONS/HANDOFF/OWNER_RULES/CLAUDE/AGENTS and Claude memory; scripts/memory_check.cjs in memory-check.yml enforces records, file index, append-only history, LEDGER cap 20,000 (PR692). Rollback: revert PR692/PR696.
- 12-03 guard speedup/cleanup/boot archives; t_arcade/t_arc2/t_arc3 deleted; 3 MC messages text fixes unpublished.
### Open
- Measure boot size on the next three chats against the prior ~330k-char read.
- 12-06: LEDGER regrew to 33k overnight because PRs merged before or despite a red PROJECT_MEMORY check, and one commit went straight to main. GitHub Free private repos cannot require checks or protect branches (API 403), so enforcement is the merge rule in START_HERE: merge only after the check is green. Recompacted (archive LEDGER_ARCHIVE_20261206.md).
- 11-22 LR drafts201/198/170 dye,163 events,123 watchdog; issues162/116/62/10 lane-owned; hbnf-site33 superseded; verify current state before action. LR149/151/192/117/121 and115/147 closed. Publish MC messages fix if applicable, scoped check.
### Blocked
- No rollout/delegation/new integration; savings unmeasured; rollback prior main/archive.

## 6. Good Work
### Live now
- 12-06: Site v152 deployed; live Jobs UI keeps stale/unreadable listings in review as unconfirmed. Sites source b200a1256b5e7fe983441ce9f3c089a1ba6cbbf2; mirror main 4488d112; review ZIP unchanged, file 1KO2CTpA4aCgrnNmJr9bzPtSi0TXCGzc4. 31 review, 0 marked; no applicant data changed.
- D&U cutover11-28/v53 config fix; HBNF retired schema preserved, old cron/triggers/functions/secrets retired. Member/owner guards, SMTP, cron14 due-only digestv6 JWTfalse, ingestv16 JWTtrue Workable API. v147 saved-job description enrichment; v146 tailored summary/skills and one-page real Oula PDF verified, v145 Git auth restored. v137-143 Home/Jobs/preferences/docs/interview/owner activity; v139 reverted then superseded. good_work_home_work/activity_overview migrations live. Archive12-04; becca-site/docs/document-generation-standards.md.
### Open
- v152 freshness/review UI is live. Open: exact employer persistence, digest parity, researched Becca/Jenny refresh, full authenticated/mobile usability, and rendered-package retrieval. Document engine unchanged; ZIP preserved. Employer coverage/owner device checks remain.
- Activity/home-work RPC auth/isolation and owner readback, staged migration source durability. First digest pending11-28 zero opted-in/dispatches; no test email. HBNF job-search-ingest-public remains, delete only approved dashboard route; retired schema drop around12-28 if D&U healthy/authorized.
### Blocked
- Persistence/digest migration rejected twice for SQL syntax; offline PostgreSQL parsing is required before a new live attempt. No Edge Function or job rows changed; no owner action needed.
### Rollbacks
- Site project appgprj_6b089e02a9f48191b46d5b0c4a314d4d; saved IDs append "~appgver_": v146 903f97354e5081918166fe98c3e76759; v145 6d3bf94ec908819192f2595f099c66c2; v144 to v62 saved IDs in LEDGER_ARCHIVE_20261206.md (Good Work Rollbacks). v107 source9c935a2cb6003e3c8e533ca0b502e2aaca6d2733; v138 rollback deployment appgdep_6b134fe1f634819187b7bc25433f7e63. No safe pre-v53 bundle.
- v151 rollback appgver_3080a4f705c8819193c94993ea8cae23; deployment appgdep_6b15ddebea148191b33bb058053cbc9e.
- Ingestv15/v9/v5; digest30c44ef; drop good_work_home_work; revoke authenticated EXECUTE supabase/rollback/20261204232600_good_work_activity_overview.sql; 20261203173500_good_work_owner_account_activity.sql; GRANT EXECUTE authenticated. HBNF restore functions from D&U/migration history and retired schema data. Cutover folder1kEsNo7YYOWNVab2lnauHoY6XtYfmIqaL, archive1kO4dM65fqvXw0FC5oIUE3n4_-hcyzUNM.






