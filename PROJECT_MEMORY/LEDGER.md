# LEDGER: current truth, 2026-12-11 PT
Recompacted; pre-checkpoint ledger at LEDGER_ARCHIVE_20261209_1836_PRE_GB10.md (base 5812a5e01f427681cb62d5a52121c806ece36b9b). Rollback/recovery detail per lane moved to LEDGER_ARCHIVE_20261211_ROLLBACKS.md (size cap) - status stays here, only rollback steps moved. Prior archives retained. Verify device state before mutation.

## 0. Live snapshot
- hbnf | hbnightflyers.com v441, Version ID d7a8aa78 (12-09, wind arrow fix + every-player tag prompt, deployed from main 31ab3fb) | rollback prior 6fcd9ce4, then 5d2dc545, then 1fedce2a (v438); only sanctioned deploy is `wrangler deploy -c worker/hbnf-v441/hbnf.jsonc` from Andrew's own Mac terminal OR directly via the Cloudflare API MCP connection (approved 2026-12-09, see OWNER_RULES.md); GitHub Actions is BANNED as a deploy path.
- hbnf-edge | hbnightflyers.com, 12-04 14:00 admin removal | rollback 7934bd6d-4976-446f-af08-da7f72867b06; prev9 retained.
- hbnf-oneoff | 10535705-f1fe-480b-bf9d-fdf0b66fb9f3 | f0c44554.
- hbnf-arcade | arcade.hbnightflyers.com 903af5e2-1035-498f-a735-3d833a70b916 | rollback 1c427784-3cd2-4eba-8535-8c21ab92bad3.
- Relay | full publish 96e29a9 12-06 15:35; hbnf-cart-remote a3043a30 last explicit version | prior bundle d8f6da7a/cece3b1b, 7451ade.
- Elite | 192.168.77.10 WLED16.0.1 g164 (reports g163), on Opal LAN since 12-06 00:50 | fw_g163.bin via fl.sh.
- Opal | MC 96e29a9 + Arcade host 27b3cae; Frontier 5GHz sta1 BSSID d8:47:32:27:87:ff ch44, WAN 192.168.68.90; repeater auto=1/smart_reconnect=0 (12-09 16:15 PT, see Cart lane); HBNF-Cart wlan0 2.4GHz ch4, wlan1 5GHz (shares radio1 with Frontier uplink). Rollback /root/opal_network_rollback_20261209_1613/. Root cause fixed, live-verified clean restart, no client drops; sustained multi-hour field verification still pending.
- Opal captive-portal "Log In" sheet DISABLED 12-10 ~21:30 PT: root cause was 11-25 guest-Welcome gate IP-whitelisting in tmpfs, wiped by reboots. `hbnf-cp-probe.lua` now always answers success, permanently. Verified live. Detail: WHERE_THINGS_ARE.md 12-10.
- GameBridge | gb10-rearm-scan-shortcuts-r1, OTA valid, pads/cart connected, IDs preserved; owner verified Minus hold/tap all lighting incl UV after Aux restart (12-09 ~15:52). Recovery archive: handoffs/CART_GB10_SHORTCUTS_20261209.md. Earlier r3 obsolete; verify current device before any change.
- Aux UV died silently 2x before (23:04/23:17), power-cycle fixed both. 12-12 ~20:40 PT: reported again, power-cycle did NOT fix it, escalated to "can't control anything via Cart tray" while Matrix/underglow stayed lit in last state - this is hbnf_remote.lua's known silent-hang bug (same as hbnf_agent.lua, 12-10), not Aux hardware: relay hangs, tray can't send anything. Told Andrew http://192.168.77.1/mission-control-local/ on HBNF-Cart WiFi bypasses it (LAN-direct); offered the already-written hbnf_agent_guard.sh watchdog (staged 12-10, needs his go-ahead to cron it). WHERE_THINGS_ARE.md 23:10/22:05.
- HBNF DB | phcpbvuqibyarfrftgx, one-off guards + consolidated crons | backups above; cron_consolidate_matrix_cycle_on_demand.
- LR | localrootsdg.com Pages, #459 dashboard, Builder v91 | prior Pages deployments (Archive).
- D&U DB | wtymjsxcneufjlkkywyg, stencil-gen v10/dye v12/owner-dashboard v6 | stencil v8 unavailable, dashboard v5, integrity v14.
- Good Work | v152 goodworkgreatjob.com; source b200a1256b5e7fe983441ce9f9c089a1ba6bbf2; rollback v151 appgver_3080a4f705c8a19193c94993eacae23; ingest v16/digest v7; backend fixes open.
- 11-22 historical workers archived; 12-04 deleted edge prev..prev8.
- AKS | private PROJECT_MEMORY canonical, conductor disabled | prior main/archive.

## 1. HBNF
### Live now
- Scoring, conflict-safe league_state, ace parity, stage/autoclose, provisional tags, backup/security audit done (#115/#147); B1 buyer tags DB done, caller pending.
- Jan-Dec season average to par, min max(3,ceil(40% rounds)); shared hbseason.js (#511, LR #433); winners/ties #516/518/519/523. Finals recommended Jan5 2027 top8 incl ties.
- Shared home/offline Stats, Tags/profile/picker/menu/cart tray, /_sb cache-first, casual next-hole map live. Admin404; Glow/Skins links removed.
- One-off wake/end live; Glow cron WED0-7,TUE23,daily18 UTC verified 12-04; conditional Matrix cron/hourly checks/idle guard live.
- Builder v91 geometry/stats/print; 107-point table, Glo sequence/guides optimized_glo_layout_2026-11-24.md / optimized_glo_light_guide_2026-11-24.md; layout150408 hole8 17 Short to Basket A physical8,274ft par3.
- 12-08 mandatory tag confirmation + live-at-scorecard-creation: PR #772 (squash 346be9334af7ea6f2c67a944e011ec9c04b02ce6). Hard finalize gate (no unresolved players); round goes live at UDisc scorecard creation not first score.
- 12-09 Putting wind arrow fix: PR #773 (d331993f); anchored above basket.
- 12-09 remember-me/tag-input: PR #774 (fc1856bd) base flow; PR #775 (8aaebb3f) widened to every player/round, prefilled, single-tap save.
- 12-09 ~23:48 PT: DEPLOYED LIVE, Version ID d7a8aa78 (main @ 31ab3fb, incl PR #772-775). Wrangler clean. NOT yet runtime-tested against a live round.
### Open
- 12-08 Glow verifies weekly sync, live board/map, DB load; next casual round end timings. Owner grades Stats/Tags/picker/first load/profile/live views; real iPhone Apply + print guide on course; confirm basket variants/lengths in UDisc, Path-by-16 approximate, not field-verified. Finals format owner-adjustable.
- 12-08: UDisc sync stuck appearance self-resolved (export was empty, not a pipeline bug); pull-tags confirmed operational; owner-device shared identity (me.js hbnf-owner-device) merged PR #768, live on relay control.hbnightflyers.com/me.js; NOT yet on hbnf-arcade Worker (no CLOUDFLARE_API_TOKEN) or Opal's MC copy (no LAN path).
- Staged laneb-g74 glow.html draft and scripts/buy-tag.mjs not deployed. hbnf_cart_bridge_report_v1 SECDEF_AUDIT_20261123.sql needs approval. DB hbnf_season_standings_v1 different round definition; reconcile.
- Whole-site new-user pass, page-by-page guard, Stats/Tags visual review, owner cookie/cart drawer; use scoped policy (prior full MC timeout).
- Tee Mylar v2 / vinyl v1 fit trials unverified. Apply after stake seated.
- 12-08 Glow Doubles tag-swap fix (harley<->fox) in hbnf_current_tag_entries/hbnf_round_tag_finalizations; human data-entry, no algorithm defect; audit row logged, rev 20->21, verified fox=7/harley=9. Hole 18 for 2026-12-08 corrected; PR #771 merged.
- 12-08/09 scope (Andrew 12-08 23:52 PT): remember-me/tag-input + wind arrow DEPLOYED (in d7a8aa78); manual tag edit also exists via live Round Tags admin panel. Layout Builder drag handle DONE, live (PR #465, squash 7818dcf).
- Cart tray PR #770 DONE 12-10; pause build-base mismatch RESOLVED 12-10, candidate not yet installed; Opal repaired 12-09 16:15, field verification pending (Cart lane).
- 12-12 Quick Round: merged (local-roots PR #466, #467). Matrix now shows Quick Round scores without UDisc via new hbnf_quick_round_feed() in the hbnf_matrix_feed_v2 fallback chain (same Mission Control "Show scores" button, zero firmware/holemap.js changes). See Local Roots Live now below for full detail and what remains (live-view-everywhere wiring, MC decommission call, trees/shot-shapes).
### Blocked
- Disk IO DONE (verdict 2026-12-09 09:25 PT): reserve refilled 0->78%, no new Supabase warning since 12-04, DB stable, no cron failures over 12-08 round night. Tripwire: new Supabase Disk IO email reopens with staged D1 plan (DISK_IO_20261204.md option 2). No migration.
- Log overage not proven resolved: 12-04 Egress1.55/5GB grace12-09, Query156/100GB, Ingestion1.11/1GB. Never read Supabase logs directly; dashboard/pg_stat_statements/cron/net/CF only; preserve live freshness.
- RSEC exposed, keyless page fixed e252bc0 (rollback a8337398); owner decides rotation.
## 2. Cart
### Live now
- PR #751/#750 merged 2026-12-07 (6022c7ce); candidate sources, r4+rollback binaries, 214-commit index on main. No install; physical acceptance pending.
- Elite last verified WLED16.0.1 g164 over Ethernet; API marker fw=g163 stale. Preserve g164 binary, Matrix, pairing/NVS, UV. Rollback SHA256 in WHERE_THINGS_ARE.md.
- Opal Frontier 5GHz sta1/ch44 and HBNF-Cart 2.4GHz wlan0/ch4 retained.
- 12-09 Opal: gl-repeater first-listed-hotspot bug fixed (reorder+smart_reconnect=0/auto=1), one clean restart verified. Do not touch BSSID/SSID.
- A2/A3 audited 12-10: guest control default-on/LAN-only satisfied; latency 3/3 under 1.1s, past slowness was hung-agent. Watchdog INSTALLED, clean first run.
- 12-09 GameBridge: gb10-rearm-scan-shortcuts-r1 installed + owner-verified lighting; binaries hash-verified/backed up. See handoffs/CART_GB10_SHORTCUTS_20261209.md. PR #788 (stale draft) do not merge.
- Arcade polling repair deployed to Opal 12-07; live cache v142; rollback /root/cart-arcade-rollback-20261207-eaed3d7/. Official host arcade.hbnightflyers.com, not router IP.
- Matrix output restored after owner reseated data wire. Preserve output and UV safety.
- Throw v0.6 #758 merged; 86 tests, pose CLI Mac build OK.
### Open
- Remote OTA: Elite+GameBridge VERIFIED. Opal: power-cycle-safe only. SP803E likely WLED, unconfirmed.
- iPad mini Cart tray defect DONE 12-10 ~22:10 PT: PR #770 (proxy_pass, not 302) swapped live on Opal, nginx -t clean, restarted, 200 verified on /index.html and /stats/index.html with correct headers. Merged; old PR #753 superseded, left unmerged.
- Opal 12-09 repair installed, one clean restart; sustained field/failover unverified.
- X/Y browser bridge SOFTWARE SIDE LIVE 12-10 ~21:10 PT, physical press pending. `/s` handler + `/gb/` proxy predate this session; only gap was serving `cart-shortcuts.js`, now live (all 200). Detail: WHERE_THINGS_ARE.md 12-10.
- Pause: build-base mismatch RESOLVED 12-10 (real base layers/b160_tree_20261202.tgz, not dirty g102_s57; IRAM fix added). Candidate clean (source/fw_g165_pause_candidate.bin). Open: GameBridge r4 integration, flash, install, physical test. Do NOT install alone. Detail: BUILD.md.
- Targeted pause tests: state 7/7, Elite contract 6/6, GameBridge/Arcade PASS. Physical acceptance remains; do not claim verified from host tests.
- Cold-start handoff: handoffs/NEXT_SESSION.md; older chronology CLAUDE_HANDOFF_CART_20261207.md.
- Music v0.4: scenes at 20, 38/38 tests. 12-11 PR #845 (not merged) fixes 3 root causes of owner-tested "still broken" audio; Apple SDK compile/on-device NOT verified, blocked on Mac disk space. Detail: LEDGER_ARCHIVE_20261211_MUSIC.md, handoffs/PHONELIVE_HANDOFF_20261211.md, SESSION_LOG.md.
- Throw: PR #776 MERGED. 2026-12-11 Andrew rejected prior shallow direction; `mc_v3/throw_analysis/VISION_ROADMAP_20261211.md` is now the plan (MERGED PR #841). Phase B DONE: TechDisc account pull resolved all 9 garage pairings; account holds 1026 own throws with real video+sensor ground truth (`garage_data/throws_account_history_with_video_20261211.csv`). Phase C DONE for now: `release_checks_3d.mjs` already correct; fixed `release_checks.mjs`'s `powerPocket` missing its `approximate2D` badge. Phase E STARTED: 8 fresh real clips extracted on Andrew's Mac (cloud session cannot run Swift/Vision); `peakWristSpeedRelease3D()` vs real TechDisc speed gives Pearson r=0.909 (`garage_data/wrist_speed_vs_techdisc_validation_20261211.json`) - first real external signal the pipeline measures something real, not yet an accuracy number (pending AthletePose3D fine-tune). Open: 3 of 8 clips' wrist-side detection said "left", only 1 confirmed left-handed - not investigated. Detail: VISION_ROADMAP_20261211.md + SESSION_LOG.md.
## 3. Local Roots
### Live now
- Events completeness/provenance/coverage/integrity #315/316; 11-30 five UDisc series rechecked, Dog Haus 12-01/08 added. Weather18+ #302/304; a11y #314/318, CSS #308.
- Owner dashboard #441-459 edgev6 signed in; visits, not bot-contaminated uniques, owner exclusion since Dec4.
- 12-09 Layout Builder: drag-to-reorder holes, merged to main (PR #465, squash 7818dcf) and live. See HBNF Open above.
- 12-11/12 Quick Round: merged (PR #466/#467). Matrix-without-UDisc solved via hbnf_quick_round_feed() in hbnf_matrix_feed_v2's oneoff fallback chain (revision quickround-, exempt from stale suppression). Tested with a throwaway row.
- 12-12 owner request done: Matrix auto-refresh (dash.js autoBoard(), every poll tick, Glow/oneoff/Quick Round alike, manual button left in place) and Quick Round live map (hbnf_quick_round_layout() RPC -> holemap.js quick: event branch + me.js liveTab/fetchLive, hole-count in event string forces re-fetch on new hole). Commit 3410bf7. DEPLOYED LIVE 12-12 ~04:30 UTC (me.js/dash.js/holemap.js pushed via admin/put to the shared relay DO, verified byte-identical on control. and round.hbnightflyers.com). Side effect: also deployed PR #774/#775 tag-nudge feature, pre-existing undeployed since 12-09, not this session's doing.
- 12-12 (a) home page done: liveTab() shows a "Quick Round" start affordance (players only) when nothing is live, via hbnf_quick_round_upsert; holes still added in Layout Builder (tap-to-place/pending-location review not duplicated). Found+fixed 2 real bugs testing end to end: hbnf_quick_round_upsert's gen_random_bytes() failed on every no-id call (pgcrypto schema not on search_path - also broke Layout Builder's own new-round button); hbnf_quick_round_feed() was null/invisible for a 0-hole round (now HOLE 1 placeholder) and silently dropped unscored players (bare "-" failed downstream regex, now shows 0). Commit 357edf2, me.js?v=126, LIVE 12-12 ~04:40 UTC, verified both hosts.
- 12-12 (a) done, round.hbnightflyers.com: quick: pattern ported into its own sync() (board from matrix feed entries, no UDisc fetch, same start affordance). LIVE BROWSER TEST caught a real bug: page keeps a scheduled/past Glow event_id to preview the course even when nothing live, so gating start-button on "no event_id" hid it almost always; fixed with anyLive flag (active oneoff/Quick Round/Glow-today only, same def as me.js). Verified live end to end incl a scored hole via SQL; cleaned up. Commits 357edf2+d874777, LIVE.
- 12-12 (c) RESOLVED, owner decision: nothing to decommission. Inventory found control.hbnightflyers.com is not a redundant legacy page - start.html's Start-on-Cart flow (share a UDisc link -> hbnf_oneoff_start -> hardcoded redirect to control.hbnightflyers.com/mission-control-local/index.html) and cartguide.js's GameBridge/Aux proxying (/gb,/aux, gated on that hostname) both depend on it directly, not just via the tray's iframe. One system, not two; tray already is MC. Owner closed as no-action.
- (f) tree/shot-shape: RHBH/LHBH distance-banded curves + hideable tree/OB-mando layers live in holemap.js and local-roots main (PR #468 merge carried studio.js/index.html wiring in, live) - end-to-end verify of curves on a real hole still pending. Handoff QUICK_ROUND_20261211.md (stale).
- 12-11/12 Cart tray + Quick Round "weakest link" fixes, all live (real-browser inspection, not owner-reported): (1) Quick Round hole rows wrapped letter-by-letter - new `.qhole`; (2) live round board empty space below short content - centers when no map; (3) Cart UV bar/rim split into 2 cols at iPad mini portrait - single col; (4) layout_guard (now covers `quick`) caught pre-existing "OB" chip contrast regression - fixed; (1)+(4) PR #468, (2)+(3) admin/put from cloud Bash (staged .rk via device_stage_files, no device_bash). (5) Quick Round map drew the full base layout underneath, numbering every pad - suppressed; basket pins show real hole_n. PR #469. (6) Quick Round "Pick a tee" always said "No nearby spots" - all 37 tee rows had active=false (baskets: 1/hole active, tees: 0). Andrew approved; activated "Main" tee per hole (18 rows), matching basket pattern. Verified end-to-end on mobile.
### Open
- Events lane #162/#10, drafts #163/#123; integrity request2924 unread; other events not rechecked. La Mirada reflag, Cowtown no readable2026 source, Eldo audit.
- Real iOS; visits/cache readback; Home Screen letter tile; mark iPhone/iPad Pro/mini ?me=owner. Menu guard omitted; responsive-overrides.css dead.
- Patches ~60 six-up prints, no-sew heat-adhesive trial one logo+URL; peel/durability unconfirmed, no purchase/build.
### Blocked
- conejo,dog_haus,ladgc_cdgs_series,murrieta,nadgt,riverside_parks_martha,san_diego_aces,ventura disabled: data/permission; other agent owns pipeline. No unapproved extraction/outreach.
- Rollback integrityv14; dashboardv2 bd26d7a4,v3,v4,v5; revert #454/#456; cron.alter_job prior commands; patch docs revert.

## 4. D&U
### Live now
- Gallery/Stencil/photo/gestures/170mm #300, Dye lab/admin spend/downloads #312, stencil-genv10 (v9 superseded). Disc panel #395 fd0b0a0 (#394 reverted), physical iPhone pending. Accuracyv12 #325/#4, controlled photos pending #62. du-notify due-only cron.
### Open
- C2 gallery stencils/C4 device checks. Rig frame done, no braces; laser rail pending. IMG_3788/3789/3790 DNG unreadable, JPEG/PNG/HEIC needed. Fixture 11in opening/spindle datum/hinge pins/stop; build/test sacrificial disc, Oracal bubbles/edge lift.
- Controlled actual-disc swatches, preserve glow, replace estimates with photos; no palette purchases. Onyx trial 8.50g/197.50g acetone unvalidated; barrel/tip/prime, syringe reuse unverified
- Heating HANJION75W ~8.5in reflector, LUCKY HERP250W red separate; four more not bought/tested, fixture rating unknown.
- Owner test: one 75W reflector dyed Floetrol stencil center but not outer rim despite full wet coverage; cause NOT measured, assess temp/lamp spread before buying/rebuilding.
### Blocked
- Physical owner checks; predictor other worker; C5 owner-go only. Rollback stencilv8 absent, redeploy source minus cost changes; docs revert; gate_notify_and_digest_crons.

## 5. AKS
### Live now
- GameBridge latest recovered source authority: handoffs/CART_GB10_SHORTCUTS_20261209.md; older repository source is NOT the installed gb10 candidate. Mac toolchain ~/local-roots/work/gbbuf/toolchain. Secret names only in private handoff.
- Canonical memory since 11-21; AGENTS/CLAUDE/hooks/PR template/auto-log/Drive pointers. Conductor disabled. 12-05: LEDGER compacted (PR696); tiered boot in START_HERE/PERMISSIONS/HANDOFF/OWNER_RULES; memory_check.cjs enforces records, append-only history, LEDGER cap 20,000 (PR692).
- Guard speedup/cleanup/boot archives; t_arcade/t_arc2/t_arc3 deleted; 3 MC messages text fixes unpublished.
### Open
- Measure boot size next 3 chats vs prior ~330k-char read.
- 12-09: "Actions outage" was quota exhaustion (OWNER_RULES.md); workflows now workflow_dispatch-only, local checks are the real gate. All 4 repos (hbnf-site/good-work/hbnf-disc-dye-preview/hbnf-w1-qualification) now public (Andrew approval), closing the shared-pool problem for good.
- LEDGER regrown/recompacted twice (archives _20261206.md, _20261209.md); GitHub Free can't require checks (API 403), enforcement is the merge rule in START_HERE. Check cap before merging, not before opening PR.
- LR drafts/issues lane-owned; hbnf-site33 superseded; verify state first. Publish MC messages fix if applicable, scoped check.
### Blocked
- No rollout/delegation/new integration; savings unmeasured; rollback prior main/archive.

## 6. Good Work
### Live now
- 12-06: Site v152 deployed (source/rollback in Live snapshot above); live Jobs UI keeps stale/unreadable listings in review as unconfirmed; mirror main 4488d112; review ZIP unchanged. 31 review, 0 marked; no applicant data changed.
- D&U cutover 11-28/v53; HBNF retired schema preserved, old cron/triggers/functions/secrets retired. Member/owner guards, SMTP, cron14 due-only digestv6/ingestv16 Workable API. v147 job description enrichment; v146 tailored summary + Oula PDF verified, v145 Git auth restored. good_work_home_work/activity_overview migrations live.
### Open
- v152 freshness/review UI live. Open: exact employer persistence, digest parity, Becca/Jenny refresh, full authenticated/mobile usability, rendered-package retrieval.
- Activity/home-work RPC auth/isolation and owner readback, staged migration source durability. First digest pending (zero opted-in); no test email yet. HBNF job-search-ingest-public remains; retired schema drop ~12-28 if D&U healthy/authorized.
### Blocked
- Persistence/digest migration rejected twice for SQL syntax; offline PostgreSQL parsing required before a new live attempt. No owner action needed.