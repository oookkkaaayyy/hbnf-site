# LEDGER: current truth, 2026-12-09 PT
Recompacted; exact pre-checkpoint ledger at LEDGER_ARCHIVE_20261209_1836_PRE_GB10.md (base 5812a5e01f427681cb62d5a52121c806ece36b9b). Prior archives retained. Verify current device state before mutation.

## 0. Live snapshot
- hbnf | hbnightflyers.com v441, Version ID d7a8aa78-3dee-451c-9e79-694115ca3d5b (12-09, wind arrow fix + every-player tag prompt, deployed from main 31ab3fb) | rollback prior 6fcd9ce4-cc0f-495e-9276-3db90080a29e, then 5d2dc545, then 1fedce2a (v438); only sanctioned deploy is `wrangler deploy -c worker/hbnf-v441/hbnf.jsonc` from Andrew's own Mac terminal OR directly via the Cloudflare API MCP connection (approved 2026-12-09, see OWNER_RULES.md); GitHub Actions is BANNED as a deploy path.
- hbnf-edge | hbnightflyers.com, 12-04 14:00 admin removal | rollback 7934bd6d-4976-446f-af08-da7f72867b06; prev9 retained.
- hbnf-oneoff | 10535705-f1fe-480b-bf9d-fdf0b66fa9f3 | f0c44554.
- hbnf-arcade | arcade.hbnightflyers.com 903af5e2-1035-498f-a735-3d833a70b916 | rollback 1c427784-3cd2-4eba-8535-8c21ab92bad3.
- Relay | full publish 96e29a9 12-06 15:35; hbnf-cart-remote a3043a30 last explicit version | prior bundle d8f6da7a/cece3b1b, 7451ade.
- Elite | 192.168.77.10 WLED16.0.1 g164 (reports g163), on Opal LAN since 12-06 00:50 | fw_g163.bin via fl.sh.
- Opal | MC 96e29a9 + Arcade host 27b3cae; Frontier 5GHz sta1 BSSID d8:47:32:27:87:ff ch44, WAN 192.168.68.90; repeater auto=1/smart_reconnect=0 (changed 12-09 16:15 PT, see Cart lane); HBNF-Cart wlan0 2.4GHz ch4, wlan1 5GHz (shares radio1 with Frontier uplink/sta1). Rollback /root/opal_network_rollback_20261209_1613/. 12-09 16:15 PT: root cause identified and fixed, live-verified clean restart with no client drops (see Cart lane for full detail); sustained multi-hour field verification still pending.
- Opal captive-portal "Log In" sheet DISABLED 12-10 ~21:30 PT: root cause was the 11-25 guest-Welcome gate whitelisting by IP in tmpfs, wiped by reboots, retriggering per join (Wi-Fi association itself healthy). `hbnf-cp-probe.lua` now always answers success, permanently. Verified live. Detail: WHERE_THINGS_ARE.md 12-10 entry.
- GameBridge | gb10-rearm-scan-shortcuts-r1, OTA valid, both pads/cart connected, IDs preserved; owner verified Minus hold/tap all lighting incl UV after Aux restart (12-09 ~15:52). Private recovery archive and exact hashes: handoffs/CART_GB10_SHORTCUTS_20261209.md. Earlier r3 obsolete as live identity; verify current device before any change.
- Aux | SP803E 192.168.77.11 OFFLINE as of 12-10 23:04 (ping 100% loss, ARP incomplete) - likely just unpowered (cart off); GND reseated, boot preset 1 (UV full on), cfg def.ps=1 | preset 250 fallback.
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
- 12-09 Putting game wind arrow fix: PR #773 (squash d331993f519ac0c9ae5c46cc272dddc042904bd2); arrow anchored above basket.
- 12-09 remember-me / live-round tag-input: PR #774 (squash fc1856bd9e24c1135ed53ed4c70dce0df68ad97d) base flow; PR #775 (squash 8aaebb3f314dd15cdccc8a8c7969d952db019d73) widened to every player every round, prefilled, single-tap save.
- 12-09 ~23:48 PT: DEPLOYED LIVE, Version ID d7a8aa78-3dee-451c-9e79-694115ca3d5b (main @ 31ab3fb, incl PR #772-775). Wrangler clean. NOT yet runtime-tested against a live round.
### Open
- 12-08 Glow verifies weekly sync, live board/map, DB load; next casual round end timings. Owner grades Stats/Tags/picker/first load/profile/live views; real iPhone Apply + print guide on course; confirm basket variants/lengths in UDisc, Path-by-16 approximate, not field-verified. Finals format owner-adjustable.
- 12-08: UDisc sync stuck appearance self-resolved (export was empty, not a pipeline bug); pull-tags confirmed operational; owner-device shared identity (me.js hbnf-owner-device) merged PR #768, live on relay control.hbnightflyers.com/me.js; NOT yet on hbnf-arcade Worker (no CLOUDFLARE_API_TOKEN) or Opal's MC copy (no LAN path).
- Staged laneb-g74 glow.html draft and scripts/buy-tag.mjs not deployed. hbnf_cart_bridge_report_v1 SECDEF_AUDIT_20261123.sql needs approval. DB hbnf_season_standings_v1 different round definition; reconcile.
- Whole-site new-user pass, page-by-page guard, Stats/Tags visual review, owner cookie/cart drawer; use scoped policy (prior full MC timeout).
- Tee Mylar v2 / vinyl v1 fit trials unverified. Apply after stake seated.
- 12-08 Glow Doubles tag-swap fix (harley<->fox, 2026-12-08) in hbnf_current_tag_entries/hbnf_round_tag_finalizations; human data-entry, no algorithm defect; audit row logged, hbnf_tag_authority_state rev 20->21, verified fox=7/harley=9. Hole 18 for 2026-12-08 corrected (Practice 1 not Basket 9); PR #771 merged.
- 12-08/09 scope (Andrew 12-08 23:52 PT): remember-me/tag-input + wind arrow DEPLOYED (in d7a8aa78); manual tag edit also exists via live Round Tags admin panel (data-rt-tag/data-rt-current-tag). Layout Builder drag handle DONE, live (PR #465, squash 7818dcf9687c78d673a04663cb2333984f184631).
- Cart tray PR #770 DONE 12-10; pause build-base mismatch RESOLVED 12-10, candidate not yet installed; Opal repaired 12-09 16:15, field verification pending (Cart lane).
### Blocked
- Disk IO DONE (verdict 2026-12-09 09:25 PT): reserve refilled 0->78%, no new Supabase warning since 12-04, DB stable, no cron failures over 12-08 round night. Tripwire: new Supabase Disk IO email reopens with staged D1 plan (DISK_IO_20261204.md option 2). No migration.
- Log overage not proven resolved: 12-04 Egress1.55/5GB grace12-09, Query156/100GB, Ingestion1.11/1GB. Never read Supabase logs directly; dashboard/pg_stat_statements/cron/net/CF only; preserve live freshness.
- RSEC exposed, keyless page fixed e252bc0 (rollback a8337398); owner decides rotation.
### Rollbacks
- Origin historical v397/9e9b27a1/9d549e5c; PUT workers/scripts/hbnf/schedules [{cron:'* * * * *'}]. Full oneoff/edge ID list in LEDGER_ARCHIVE_20261206.md. hbnf 12-09 rollback: redeploy prior Version ID 6fcd9ce4-cc0f-495e-9276-3db90080a29e via wrangler deploy on commit 41bb22a (pre-PR773/774/775), or `wrangler rollback` to that Version ID from Andrew's Mac.
- Builder revert #224/prior Doc, layout150408 restore17; SVGv1/#622. Opal opal_backup_pre_<ID>.tgz list for 12-01/02 in LEDGER_ARCHIVE_20261206.md. /root/nginx_pre_frame_20261201.tgz; remove hbnf-frame.conf and restart nginx.
- 12-09 wind arrow rollback: revert PR #773 (squash d331993f519ac0c9ae5c46cc272dddc042904bd2) and redeploy prior Version ID.
- 12-09 Layout Builder drag-reorder rollback: revert PR #465 on oookkkaaayyy/local-roots (squash 7818dcf9687c78d673a04663cb2333984f184631).
- 12-09 remember-me/tag-input rollback: revert PR #774/#775 (squash fc1856bd9e24c1135ed53ed4c70dce0df68ad97d, 8aaebb3f314dd15cdccc8a8c7969d952db019d73) and redeploy prior Version ID.

## 2. Cart
### Live now
- PR #751/#750 merged 2026-12-07 (6022c7ce); candidate sources, r4+rollback binaries, 214-commit index on main. No deployment/install; physical acceptance pending.
- Elite last verified WLED16.0.1 g164 over Ethernet; API marker fw=g163 stale. Preserve g164 binary, Matrix, pairing/NVS, Opal, UV. Rollback g164 SHA256 in WHERE_THINGS_ARE.md.
- Opal Frontier 5GHz sta1/ch44 and HBNF-Cart 2.4GHz wlan0/ch4 retained. 20/20 upstream pings, 20/20 paced Elite API reads (Dec7).
- 12-09 16:15 Opal: gl-repeater's first-listed-hotspot bug fixed via reorder + smart_reconnect=0/auto=1; one clean verified restart. Narrative: LEDGER_ARCHIVE_20261209_1836_PRE_GB10.md. Do not touch BSSID/SSID. Outage/failover + sustained field test still pending.
- A2/A3 audited 12-10 22:05 PT: guest control default-on/LAN-only/no cloud quota - satisfied. Latency 3/3 under 1.1s; past slowness was the hung-agent bug (fixed). Watchdog INSTALLED 12-10 22:15 PT: cron `* * * * * /root/hbnf_agent_guard.sh` live, clean first run. Detail: WHERE_THINGS_ARE.md.
- 12-09 GameBridge: gb10-rearm-scan-shortcuts-r1 installed + owner-verified lighting; manifests/tests rerun. Mac binaries hash-verified, backed up (gb10-actual-build-20261209.zip). See handoffs/CART_GB10_SHORTCUTS_20261209.md. PR #788 (draft, older base) not current, do not merge/install.
- Arcade polling repair deployed to Opal 12-07; live cache v142; rollback /root/cart-arcade-rollback-20261207-eaed3d7/. Official host arcade.hbnightflyers.com; do not use router IP.
- Matrix output restored after owner reseated data wire. Preserve working output and UV safety.
- Throw v0.6 #758 merged; 86 tests, pose CLI Mac build reported.
### Open
- Remote OTA: Elite + GameBridge VERIFIED 12-10. Opal safety plan given 12-10 23:10 (OS flash vs script update split); SP803E likely WLED but OFFLINE, can't verify yet. Not proven on hotspot/cellular. Detail: opal/README.md, WHERE_THINGS_ARE.md.
- Watchdog bug fixed 12-10: 90s threshold falsely restarted hbnf-agent (300s idle backoff, not a hang). Raised to 420s/120s. Detail: opal/README.md.
- iPad mini Cart tray defect DONE 12-10 ~22:10 PT: PR #770 (proxy_pass, not 302) swapped live on the Opal, nginx -t clean, restarted, verified 200 on both /index.html and /stats/index.html with correct no-store/CSP headers. Merged. Old PR #753 superseded, left unmerged.
- Opal 12-09 repair installed, one clean restart; sustained field connectivity + true automatic hotspot failover still unverified.
- X/Y browser bridge SOFTWARE SIDE LIVE 12-10 ~21:10 PT, physical press pending. GameBridge's `/s` handler and Opal's `/gb/` proxy both predate this session; only gap was serving `cart-shortcuts.js`, now live (page/JS/proxy all 200). Detail in WHERE_THINGS_ARE.md 12-10 entry.
- Pause: build-base mismatch RESOLVED 12-10. Real base is layers/b160_tree_20261202.tgz, not dirty g102_s57; missing IRAM fix added. Candidate LINKS clean (source/fw_g165_pause_candidate.bin). Still open: GameBridge r4 integration, flash, install, physical test. Do NOT install alone. Detail: BUILD.md.
- Targeted pause tests: state 7/7, Elite contract 6/6, GameBridge/Arcade checks PASS. Physical acceptance remains; do not claim verified from host tests.
- Cold-start handoff: handoffs/NEXT_SESSION.md; older chronology in CLAUDE_HANDOFF_CART_20261207.md/MAIN_CHANGE_INDEX_20261204_07.md/CART_CONTROLLER_HANDOFF_20261207.md.
- Music v0.4 #779 MERGED 2026-12-09 a02e6b2 (detail SESSION_LOG, v0.3 history in LEDGER_ARCHIVE_20261209.md): band-split chroma, density/brightness axes, new scene `.warp`. Installed on phone (post #783 roster) via Xcode, Andrew confirmed. Real-music A/B still pending.
- Music #781-783: .warp fixed, 7 redundant scenes cut, .bars/.sparks reverted (owner pref), .reaction/.swarm added; 16 scenes, #783 merged 1bc5db9. Narrative: LEDGER_ARCHIVE_20261209_1836_PRE_GB10.md.
- `.swarm` second bug (drift missing dt scaling) fixed PR #797 MERGED; `testNoSceneFreezesOrFloodsOverSustainedClip` (all 16 scenes) generalizes it, PR #801 MERGED.
- README 2026-12-08 "Next design" structural proposals MERGED: `.vortex` divide/rejoin/reverse PR #806 (split ramp 0.5-1.3 stage, was 1.0-2.0/imperceptible); `.cells`/`.ribbon`/`.aurora` PR #807 (cells' extra cell now born at cell 0 and drifts out; ribbon split into two copies; aurora curtain emerges additively). Lattice moot, cut in #781-783. 32/32 tests, both synced to Mac/hash-verified.
- Ribbon self-review (rendered contact sheet, not just numeric) found PR #807's offset-duplicate branch too weak to read; owner rejected magnitude-tuning fix as "polishing," not real technique work. Replaced with harmonograph/Lissajous frequency-divergence model (freqRatio up to 1.9, phase offset 1.1*branch - tuned against the scene's own 32x16 grid/width so peak separation (~0.5) clears gaussian width (~0.17), confirmed by re-rendering). Vortex/cells/aurora judged to already rest on real techniques (dueling spirals, metaball fission, wave interference) needing only calibration, not redesign. 32/32 tests. PR pending.
- Throw analysis: PR #776 MERGED 12-09; 2D+3D five-check engine + human-review renderer (requiresHumanReview enforced). y=vertical axis CONFIRMED on 2nd real clip. ThrowCaptureApp.swift BUILD SUCCEEDED real Xcode 12-09; phone install his, not blocking. Open: release-moment detection missing (3D-only can't find it; clip IDs rarely in throws.csv) - actual next gap, not UI. Batch extraction one-liner ready.
### Rollbacks
- GameBridge r3/r2/stable-seq rollback binaries/hashes: mc_v3/firmware_g165_pause/artifacts/gamebridge-r4-pause-20261207/ (full set).
- Opal 12-09 rollback: /root/opal_network_rollback_20261209_1613/ (repeater.current, wireless.current; exact hashes in LEDGER_ARCHIVE_20261209_1836_PRE_GB10.md); follow that folder's own notes.

## 3. Local Roots
### Live now
- Events completeness/provenance/coverage/integrity #315/316; 11-30 five UDisc series rechecked, Dog Haus 12-01/08 added. Weather18+ #302/304; a11y #314/318, CSS #308.
- Owner dashboard #441-459 edgev6 signed in; visits, not bot-contaminated uniques, owner exclusion since Dec4.
- 12-09 Layout Builder: drag-to-reorder holes, merged to main (PR #465, squash 7818dcf9687c78d673a04663cb2333984f184631) and live. See HBNF Open above.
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
- Canonical memory since 11-21; AGENTS/CLAUDE/hooks/PR template/auto-log/Drive pointers. Conductor disabled; PR689 closed. 12-05: LEDGER compacted (PR696, archive _20261205.md); tiered boot in START_HERE/PERMISSIONS/HANDOFF/OWNER_RULES/CLAUDE/AGENTS; scripts/memory_check.cjs enforces records, file index, append-only history, LEDGER cap 20,000 (PR692).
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
### Rollbacks
- Site project appgprj_6b089e02a9f48191b46d5b0c4a314d4e; v146 appgver_903f97354e5081918166f98c3e76759; v145 6d3bf94ec908819192f2595f099c66c2; v144-v62 in LEDGER_ARCHIVE_20261206.md. v151 rollback appgver_3080a4f705c8a19193c94993eacae23, deployment appgdep_6b15ddebea148191b33bb058053cbc9e.
- Ingest v15/v9/v5; digest 30c44ef; drop good_work_home_work; revoke EXECUTE on supabase/rollback/20261204232600_good_work_activity_overview.sql, 20261203173500_good_work_owner_account_activity.sql. HBNF restore functions from D&U/migration history.
