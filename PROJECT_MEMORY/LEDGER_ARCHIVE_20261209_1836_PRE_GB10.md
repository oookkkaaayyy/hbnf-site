# LEDGER: current truth, 2026-12-09 PT
Recompacted (narrative verbatim in LEDGER_ARCHIVE_20261209.md). Prior: _20261206.md, _20261205.md (+header), _20261203.md, HISTORY_LEDGER_20261122.md. Verify live identity/rollback before mutation; check historical IDs in archives.

## 0. Live snapshot
- hbnf | hbnightflyers.com v441, Version ID d7a8aa78-3dee-451c-9e79-694115ca3d5b (12-09, wind arrow fix + every-player tag prompt, deployed from main 31ab3fb) | rollback prior 6fcd9ce4-cc0f-495e-9276-3db90080a29e, then 5d2dc545, then 1fedce2a (v438); only sanctioned deploy is `wrangler deploy -c worker/hbnf-v441/hbnf.jsonc` from Andrew's own Mac terminal OR directly via the Cloudflare API MCP connection (approved 2026-12-09, see OWNER_RULES.md); GitHub Actions is BANNED as a deploy path.
- hbnf-edge | hbnightflyers.com, 12-04 14:00 admin removal | rollback 7934bd6d-4976-446f-af08-da7f72867b06; prev9 retained.
- hbnf-oneoff | 10535705-f1fe-480b-bf9d-fdf0b66fa9f3 | f0c44554.
- hbnf-arcade | arcade.hbnightflyers.com 903af5e2-1035-498f-a735-3d833a70b916 | rollback 1c427784-3cd2-4eba-8535-8c21ab92bad3.
- Relay | full publish 96e29a9 12-06 15:35; hbnf-cart-remote a3043a30 last explicit version | prior bundle d8f6da7a/cece3b1b, 7451ade.
- Elite | 192.168.77.10 WLED16.0.1 g164 (reports g163), on Opal LAN since 12-06 00:50 | fw_g163.bin via fl.sh.
- Opal | MC 96e29a9 + Arcade host 27b3cae; Frontier 5GHz sta1 BSSID d8:47:32:27:87:ff ch44, WAN 192.168.68.90; repeater auto=1/smart_reconnect=0 (changed 12-09 16:15 PT, see Cart lane); HBNF-Cart wlan0 2.4GHz ch4, wlan1 5GHz (shares radio1 with Frontier uplink/sta1). Rollback /root/opal_network_rollback_20261209_1613/. 12-09 16:15 PT: root cause identified and fixed, live-verified clean restart with no client drops (see Cart lane for full detail); sustained multi-hour field verification still pending.
- GameBridge | Installed gb8-bp32-rbguard-r3 via authenticated alternate-slot OTA after PR #748. HTTP200 both paths, ota:stable, boot 897154823, IDs [770301,770302]. r3 routes either seat to player one solo. Pinned 4.1.0, tests pass. Artifacts: mc_v3/gamebridge/bluepad32/artifacts/gb8-bp32-rbguard-r3-solo-anyseat-20261207/. Physical Controller2 gameplay/vibration/hold-A acceptance remains.
- Aux | SP803E 192.168.77.11 online; GND reseated, boot preset 1 (UV full on), cfg def.ps=1 | preset 250 fallback.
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
- 12-08/09 carried-over, NOT touched this session: Cart-tray iPad mini issue (Cart Open, PR #770 pending Opal swap); Opal Wi-Fi dropout on iPad mini (RESOLVED this session, see Cart lane); pause functionality on cart controllers (Cart Open, blocked on Elite firmware base mismatch).
### Blocked
- Disk IO DONE (verdict 2026-12-09 09:25 PT): reserve refilled 0->78%, no new Supabase warning since 12-04 01:10 PT, DB up 5d7h since 12-04 restart no stall, 0 cron failures over 12-08 round night (244 runs), league_state updated during round. Recorder stopped 12-07 03:26 UTC so no round-night disk numbers; 12-06 avg ~5.7MB/s, margin thin. Tripwire: new Supabase Disk IO email reopens with staged Cloudflare D1 plan (DISK_IO_20261204.md option 2). No migration.
- Log overage not proven resolved: 12-04 Egress1.55/5GB grace12-09, Query156/100GB, Ingestion1.11/1GB. Never read Supabase logs directly; dashboard/pg_stat_statements/cron/net/CF only; preserve live freshness.
- RSEC exposed, keyless page fixed e252bc0 (rollback a8337398); owner decides rotation.
### Rollbacks
- Origin historical v397/9e9b27a1/9d549e5c; PUT workers/scripts/hbnf/schedules [{cron:'* * * * *'}]. Oneoff e8dde3a0-f73a-4f00-be90-3a9f36ae087f/f3d6a38f/f0c44554/c06f2c3e; edge 9f47e4fb-59b9-4e44-b16d-fb55ca2db92d,0720db82-ac17-4a87-8534-fd4212b70bb1,e3aaa052-d622-4c55-af1c-cddb7392b79a,9f5d1568,e9880b71-5ffe-4726-a021-dd29bb83eef,7934bd6d-4976-446f-af08-da7f72867b06,prev9. hbnf 12-09 rollback: redeploy prior Version ID 6fcd9ce4-cc0f-495e-9276-3db90080a29e via wrangler deploy on commit 41bb22a (pre-PR773/774/775), or `wrangler rollback` to that Version ID from Andrew's Mac.
- Builder revert #224/prior Doc, layout150408 restore17; SVGv1/#622. Opal opal_backup_pre_<ID>.tgz list for 12-01/02 in LEDGER_ARCHIVE_20261206.md. /root/nginx_pre_frame_20261201.tgz; remove hbnf-frame.conf and restart nginx.
- 12-09 wind arrow rollback: revert PR #773 (squash d331993f519ac0c9ae5c46cc272dddc042904bd2) and redeploy prior Version ID.
- 12-09 Layout Builder drag-reorder rollback: revert PR #465 on oookkkaaayyy/local-roots (squash 7818dcf9687c78d673a04663cb2333984f184631).
- 12-09 remember-me/tag-input rollback: revert PR #774/#775 (squash fc1856bd9e24c1135ed53ed4c70dce0df68ad97d, 8aaebb3f314dd15cdccc8a8c7969d952db019d73) and redeploy prior Version ID.

## 2. Cart
### Live now
- Handoff closeout receipt PR #751 merged to main as 3c68fd404644af4a2af4207ff437fdbdcfa13bdd; checks passed. Drive Cart STATE appended with PR #750 outcome.
- PR #750 merged 2026-12-07 as 6022c7ce83b5b100df1fd68b5f206863528d016; checks passed. Candidate sources, r4 + rollback binaries, hashes, build limits, handoff, 214-commit index on main. No deployment/install; physical acceptance pending.
- Elite last verified WLED16.0.1 g164 over Ethernet; API marker fw=g163 stale. Preserve g164 binary, Matrix, pairing/NVS, Opal, UV. Rollback g164 SHA256 aab448b6a4c3f3f3357785862f86b41ae65a125378669cc495384f27a7237ea.
- Opal Frontier 5GHz sta1/ch44 and HBNF-Cart 2.4GHz wlan0/ch4 retained. 20/20 upstream pings, 20/20 paced Elite API reads (Dec7).
- 2026-12-09 Opal Wi-Fi RESOLVED (supersedes the 12-07 20:45 restore note above, which was not actually the fix):
  - ROOT CAUSE, live-diagnosed with SSH + logs, not just docs: gl-repeater's periodic/startup network-priority check always tried the FIRST-LISTED network in repeater.@network[] (HBNFHotspot, index 0) before the actually-selected one (Frontier3920, index 1), on every check cycle, regardless of which entry was marked selected='1'. Every such attempt tears down BOTH station interfaces (sta0/radio0 and sta1/radio1) together, even though the target network isn't on both radios.
  - The iPad mini (DHCP hostname "Home-iPad-Mini", MAC b4:18:d1:af:12:0c) connects to HBNF-Cart over wlan1 (5GHz, radio1) - the SAME physical radio as the Frontier uplink station (sta1). This is why it dropped repeatedly: every gl-repeater reconnect-check cycle rebuilt radio1, kicking the iPad off. Prior analysis (12-07 handoff) only covered radio0/wlan0 (GameBridge sharing); this was not previously identified.
  - ChatGPT's 3 flagged hypotheses, independently assessed: (1) switch_interval 120->45 (Dec3): MOOT, live config is already 45 (previously verified weeks-stable); reverting to 120 would not address this mechanism, not changed. (2) Dec5 hostapd.sh patch (ap_isolate override for GameBridge): CONFIRMED real and CONFIRMED unrelated - live greps of both hostapd confs today are clean of ap_isolate; only affects same-AP 2.4GHz device-to-device traffic, not iPad/AP stability; not touched. (3) "Frontier BSSID locking": real, previously documented (Dec5 21:40 PT band-drift note) but NOT observed live today (sta1 correctly on 5GHz throughout); left as a separate open item, not acted on.
  - Uplink MAC (:9a, Dec3 fix): confirmed unchanged, still correct at 92:83:c4:98:78:9a, not touched this session.
  - ROLLBACK TAKEN FIRST (per owner instruction): /root/opal_network_rollback_20261209_1613/ - repeater.current sha256 37e68d6ab287805c955098a4168ba635c14d62179a8d5cc2398ef1230dcf97, wireless.current sha256 a5582430354179d9de78f8afc78ed6e08a74500658411d152a5511e33f050cf.
  - CHANGE 1: `uci reorder repeater.@network[1]=0` - makes Frontier3920 the first-tried network in gl-repeater's list, config-only, no service restart needed for this part.
  - CHANGE 2: `uci set repeater.@main[0].smart_reconnect=0` (with auto=1 deliberately left on) + `/etc/init.d/repeater restart`. This stops gl-repeater from proactively probing/retrying a higher-priority network while already connected, while keeping reactive failover (auto=1) for a genuine Frontier outage - NOT independently tested this session (see Open below).
  - VERIFIED LIVE post-restart: logread showed the restart went straight to "switch to any..." and connected to Frontier3920 (ch44) in ~20s, without first trying HBNFHotspot/failing/waiting 45s/tearing down both stations (the exact loop seen in every prior restart/periodic check, e.g. Dec8 21:56-58). wlan0's two stations stayed connected throughout (1443s/1437s, no gap); the iPad's wlan1 connection was still present afterward (246s connected); ping to 1.1.1.1 clean.
  - REMAINING UNCERTAINTY (explicit): (a) whether auto=1 alone (with smart_reconnect=0) still triggers genuine failover to HBNFHotspot if Frontier actually goes down - untested, cannot safely simulate without risking a real outage; (b) only one restart cycle verified so far, not yet a sustained multi-hour field observation; (c) whether a deeper structural fix (moving the Cart AP off radio1 entirely so the iPad never shares a radio with the uplink) should be pursued is open, not acted on (owner said do not redesign).
  - PRESERVE-list items not touched/affected: HBNF-Cart SSID/credentials, Matrix/underglow/UV, both controller pairings, gb10-rearm-scan-shortcuts-r1 firmware, Minus hold/tap lighting - none modified; no firmware flashed (config repair succeeded).
- GameBridge installed r3 gb8-bp32-rbguard-r3, OTA stable, IDs [770301,770302] retained. PR #748 9cdc44b; #749 1276df7; r2/stable-seq rollback in r3 artifact folder.
- Arcade polling repair deployed to Opal 12-07 13:12 PT; live cache v142; rollback /root/cart-arcade-rollback-20261207-eaed3d7/. Official host http://arcade.hbnightflyers.com/; do not use router IP.
- Matrix output restored after owner reseated data wire. Preserve working output and UV safety.
- Throw v0.6 #758 merged; 86 tests, pose CLI Mac build reported.
- Music v0.3 #756 MERGED 2026-12-09 f2b8cd9 (detail SESSION_LOG/archive): sample-accurate clock, single-fire FastAttackReader, floor-ratchet fix, SectionEvolution (0-2 stage) wired into all 17 scenes. 26/26 tests.
### Open
- iPad mini Cart tray defect: arcade.hbnightflyers.com HTTP now uses same-origin /index.html (Opal redirects to local Cart); LAN/public HTTPS retained. Branch codex/ipad-mini-cart-tray-20261207; rollback = revert PR. PR #753 checks green; not merged, pending iPad preview acceptance. 12-08: proper fix (proxy_pass not 302, avoids iOS Safari cross-origin iframe refusal) staged on live Opal, committed as PR #770; swap not yet executed (no network path to 192.168.77.1 at that time - NOTE: a direct LAN path to the Opal via device_bash was established 12-09, so this swap may now be possible - not yet attempted); do not merge until swapped and verified live. STILL OPEN.
- Opal Wi-Fi dropout on iPad mini: RESOLVED 2026-12-09 (see Live now above); remaining uncertainty explicitly flagged there (failover-when-Frontier-actually-down untested; needs sustained observation before calling it fully verified).
- Pause functionality on controllers STILL OPEN: candidate Start/Pause/Resume + Home/Quit source/test complete, not released, packaged with rollback in mc_v3/firmware_g165_pause/artifacts/gamebridge-r4-pause-20261207/ (OTA SHA256 in BUILD.md). Do NOT install alone: Elite lacks pause API.
- Elite build base mismatch: g102_s57 has 361 dirty/untracked paths, not frozen. Pinned candidate overflowed IRAM by 5956 bytes; unchanged g164 overflowed by 5236 bytes. Recover exact g164 build base first. Detail in mc_v3/firmware_g165_pause/BUILD.md.
- Targeted pause tests: state 7/7, Elite contract 6/6, GameBridge/Arcade checks PASS. Physical acceptance remains; do not claim verified from host tests.
- Cold-start handoff + 214-commit index: CLAUDE_HANDOFF_CART_20261207.md, handoffs/NEXT_SESSION.md, handoffs/MAIN_CHANGE_INDEX_20261204_07.md; older chronology CART_CONTROLLER_HANDOFF_20261207.md.
- Music v0.3 #756 rebase: resolved append-only conflict in DECISIONS.md/SESSION_LOG.md vs main, main-first then branch appended, per memory_check.cjs. LEDGER recompacted after (full content LEDGER_ARCHIVE_20261209.md).
- Music v0.3 phone install DONE 2026-12-09: rebuilt in Xcode, signed with Andrew's personal team, ran live on his iPhone. Superseded by v0.4 install below.
- Music v0.4 #779 MERGED 2026-12-09 a02e6b2 (detail SESSION_LOG): band-split bass/lead chroma, density/brightness axes blended into shared `stage`, new scene `.warp` (cross-frame feedback, motion-gated freeze). 30/30 tests. Installed on phone 2026-12-09 (post #783, `.reaction`/`.swarm` roster) via Xcode, Andrew confirmed. Real-music A/B still pending.
- Owner pushback 12-09: self-review before owner review, curate don't grandfather. `.warp` fixed PR #781 (33aa5de): radius-dependent spiral twist + 1-2 discrete-blob injection + faster decay/twist ratio, verified by image inspection.
- Scene audit PR #782 (669e1dd, corrected by #783 below): 7 cut as static/redundant (flow, orbit, lattice, canopy, bloom, fracture, pendulum), verified by image inspection.
- `.bars`/`.sparks` (added in #782) REVERTED same day: both violated the pre-existing, GitHub-committed owner requirement in README.md (12-07 scene identity/variety/timing clarification, no fixed instrument-to-object overlays) and Andrew's stored white-dots preference. Root cause: README (PR #721, day before #782) not read before starting #782, a boot-rule failure.
- Replaced with `.reaction` (metaball field, 8 fixed cells, bass/stage-driven target radius, lead/air growth rate, peak-driven budding) and `.swarm` (24-particle flock, shared cohesion/dispersal/drift, blended glow field). Gray-Scott lattice RD tried first for `.reaction`, rejected after 3 parameter attempts (32x16 grid floods solid or dies at every constant tried; tests passed each time, only image inspection caught it). Swarm had a real collapse bug, also caught only visually: gated on/off repulsion let cohesion ratchet the flock to a point; fixed with always-on inverse-square repulsion. Roster stays 16, 30/30 tests, both re-verified via contact sheets post-fix. PR #783 MERGED 1bc5db9.
### Rollbacks
- GameBridge r3/r2/stable-seq rollback binaries/hashes: mc_v3/firmware_g165_pause/artifacts/gamebridge-r4-pause-20261207/ (full set).
- Music v0.3 #756 rollback: revert squash merge commit f2b8cd9 on main.
- Opal network 12-09 fix rollback: /root/opal_network_rollback_20261209_1613/ (repeater.current, wireless.current, sha256s above); re-apply with `uci import repeater < repeater.current` style restore per that folder's own notes.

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
- GameBridge source at mc_v3/gamebridge/gamebridge/. Build toolchain on Mac ~/local-roots/work/gbbuf/toolchain/ (arduino-cli + bluepad32, esptool shim); OTA via curl to 192.168.77.30/update with gamebridge/.otakey.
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
