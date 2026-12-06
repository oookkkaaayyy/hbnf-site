Archived from LEDGER.md at main 763c6a56f276314d28e0d610606744f167b0497d
# LEDGER: current truth, 2026-12-05 PT
Source main ca584f74e41dcf6f9394538cbcc092279f752acd. Last recorded state, not a new live audit. Archive = LEDGER_ARCHIVE_20261205.md (exact original plus header); earlier LEDGER_ARCHIVE_20261203.md, HISTORY_LEDGER_20261122.md. Verify live identity and rollback before mutation. Check historical IDs in archives.

## 0. Live snapshot
- hbnf | hbnightflyers.com v441 5d2dc545 | rollback 1fedce2a (v438); never deploy this repo to origin.
- hbnf-edge | hbnightflyers.com, 12-04 14:00 admin removal | rollback 7934bd6d-4976-446f-af08-da7f72867b06; prev9 retained.
- hbnf-oneoff | 10535705-f1fe-480b-bf9d-fdf0b66fb9f3 | f0c44554; hbnf_internal.fn_backup_20261205, oneoff_rounds_backup_20261205.
- hbnf-arcade | arcade.hbnightflyers.com 903af5e2-1035-498f-a735-3d833a70b916 | 1c427784-3cd2-4eba-8535-8c21ba2baed3.
- Relay | control/round.hbnightflyers.com last explicit full publish 7451ade; hbnf-cart-remote a3043a30 last explicit version | prior bundle; d8f6ad7a/cece3b1b.
- Elite | 192.168.77.10 WLED16.0.1 g164 (reports g163) | fw_g163.bin via fl.sh.
- Opal | 192.168.77.1 MC26f1bed v134 | work/_mc/opal_backup_pre_26f1bed_20261205181955.tgz.
- GameBridge | 192.168.77.30 gb4, online per 21:45 handoff; powered by Mac USB at 22:10 | gamebridge_gb3.ino.bin.
- Aux | SP803E 192.168.77.11 offline; loose shared GND found 22:20 | reseat wire.
- HBNF DB | phcpbvuqibyarpfrftgx, one-off guards and consolidated crons | backups above; cron_consolidate_matrix_cycle_on_demand.
- LR | localrootsdg.com Pages, #459 dashboard, Builder v91 | prior Pages deployments (Archive).
- D&U DB | wtymjxscneufjlkkywyg, du-stencil-gen v10/dye v12/owner-dashboard v6; lr-integrity-watch v15/lr-coverage-watch v1/lr-sync-hbnf v10 last recorded | stencil v8 unavailable, dashboard v5, integrity v14.
- Good Work | goodworkgreatjob.com v147, fc591d39e1fdb265a6086b32c5b23cd456316404, appgdep_6b13ac6d8c64819192082273f9df69df, appgver_3f95008c8dcc81918d2b808112bc5747 | v146 appgver_903f97354e5081918166fe98c3e76759; D&U ingest v16/digest v6 | v15/30c44ef.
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
- Builder revert #224/prior Doc, layout150408 restore17 Main/"8. 17 to 8"; SVGv1/#622. Opal opal_backup_pre_<ID>.tgz: 45f5fb2_20261201045243,1dbd2e1_20261201125812,fcd499f_20261201134821,8ea4f4f_20261201142850,ef9a1d6,72ec39a_20261201175957,a85db7b_20261201220035,2874c1b_20261201222047,ae65658_20261201230415,6d80495_20261202020619,b4de9e5_20261202022414,4a57693_20261202034818. /root/nginx_pre_frame_20261201.tgz; remove hbnf-frame.conf and restart nginx. Archive.

## 2. Cart
### Live now
- Opal GL-SFT1200, Elite4D-EXMU matrix512 pin16/under22 pin12, Aux UDP4048; limiter/latency/guest v36 fixed. Brightness255/all off after tests; no online animations, non-restorative live taps or admin/index.html overwrite.
- g164 GP3/Pong7 (#675); g160 white-edge output guard, g159 layer optimization. Arcade15 games, gesture/guide/challenge/leaderboard/star/push/FX/MOVONE live (Archive 12-02 to 12-05). Dirt Track removed. g161 rebuild not byte-identical (scripts/firmware/rebuild_cart_fw.sh).
- gb4 Opal isolation/DNAT 192.168.77.1:8010 to Elite and /gb/ proxy (#666/676), gb3 buzz owner confirmed. iOS12 fixes live both surfaces 21:40. Router cuts 12-03 agent300s/bridge/telemetry off, relay retained; do not rerun cart_update_g163.sh/cart_router_usage.sh. Duplicate IP fixed, wlan0 recovered; nginx new conf needs restart.
### Open
- Pair controller, GET 192.168.77.30/s expect "cart":1, Pong2P feel/latency; board online per handoff, DNAT200. work/gamebridge/link.log; USB gamebridge_merged_gb4.bin. MOVONE current iPhone Safari unverified; iOS12 no native support.
- iPad mini previews/full game/Pause/chip; phone Pause/racer/challenge/share/landing/feel, all15 game difficulty/guides/2P; arcade item3 challenge/leaderboard clarity then polish. Installed iPhone push pending, haptics tap-only. Original Pong/Snake/Flappy constants and cart2P human judgement; real MC iPhone/iPad.
- Owner real music half-resolution/new kernels, Remembrance swells5/6:30/7:30, white bars under strong signal (g160 150 frames zero, g159 owner saw bars); fps26-42 target33, residual layer cost6-8ms, vocal/part stability/lag; g147 rejected. Archive 11-30/12-02.
- Durable home5GHz uplink preserving hotspot failover: gl-repeater rewrites sta, netwatch v3 monitor only, do not repeat uci/BSSID pin. #116 away field test and switch_interval45 power-up; use cart reachability not stale .87. Guest password deploy-time injection consideration.
- Handle33in deployed/14in lid/fold ideal<=12 hard<=18; retain mounts/grip, 9-12 discs. Locked midmast near17in candidate, cardboard loaded clearance/receiver and rear view, lid/accessory transport decision before purchase/cut (12-02).
### Blocked
- Aux offline; 22:20 owner found loose white wire from TOBSUN input minus, belongs on Aux left TOP GND per 2026-11-15 Drive wiring record. Owner reseats/powers up; no replacement indicated, restoration pending. Bar PWM1 pin27 bus2/rim PWM3 pin25 bus1 (PWM2 stale). Opal cron /root/hbnf_uv_restore.sh every5min, log /root/hbnf_uv_restore.log; full UV/DDP readback then self-removes.
- Online2P not built: owner requires certainty all quotas safe; not established. RSEC owner-gated.
### Rollbacks
- Firmware fw_g163.bin eee184fccc8e55f1f7e739e20b51223a; fw_g161.bin,fw_g160.bin e36a6d2562c95393739b462a822c2899,fw_g159.bin,fw_g158.bin ec579fc47c3a8b38d2fd6befaf33cda4,g148,fw_g146.bin,fw_g129 95231025...,g128,g127,fw_g127 5c13b065...,fw_g125 759066...,fw_g124 cda34465...,fw_g123 446f3da4...,fw_g122g 2193e1d8...,fw_g122e.bin,fw_g120.bin; matrix_elite_g60_candidate.bin,matrix_elite_g59_candidate.bin,elite_cfg_pre_g60/g61_20261122.json; g57d/g57c/g57b/g57/g56/g55/g54/g53. Mac work/layers, work/g102_s57.
- GameBridge gamebridge_gb3.ino.bin,gamebridge_gb2.ino.bin (c27e0d56...),build/gamebridge_gb1_merged.bin,gamebridge_merged_gb2_prev.bin,flash_gamebridge.sh.bak,publish_ready.654757a; launchctl bootout gui/<uid>/com.hbnf.gamebridge. Opal /root/hostapd.sh.orig_20261205,/root/firewall.user.pre_gb4,/root/repeater.pre_sta5g_20261205,/root/wireless.pre_sta5g_20261205,*.bak_20261203.
- Opal work/_mc/opal_backup_pre_<ID>.tgz: v66,be052e0_20261202224814,9920589_20261203003704,21563ab_20261203201632,52badf6_20261205133511,6ada786_20261205135410,7451ade_20261205153956,585c9fa_20261205162818,26f1bed_20261205181955.
- Arcade CF prior versions 1c427784-3cd2-4eba-8535-8c21ba2baed3,1709721b-e634-43b6-b5fe-ce33f802d0aa,246f8658-6f8b-49b7-a8b0-79b1a086ea8c,89499a87-31ba-40f1-bf96-499215807e99,c1010682-7753-4f53-bf02-73e3eafdb248,1c4c7608-aac5-4b0b-92f6-58b7461a3a8a,cc2d0cd3-852f-40f5-a027-ebafcbf92ce7,59089dbe-a7fb-4ea0-ba52-c804c448c5c1,5321b803,e069d48a-13bc-401a-abd0-75922a08d761. Mac work/hbnf-arcade/worker_prev_<ID>.js: de3850ca (without custom_domain),2e2f2639,df3cb55f5b,ae65658,9920589,9fe6d42,7a16598,b14a7ec,c17a0e3,3a98441; SPEC_20261201_phone_arcade_personalization.md.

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
### Blocked
- Physical owner checks; predictor other worker; C5 business owner-go only ($15 stencil/dye up to3 colors in person). Rollback stencilv8 absent, redeploy source minus cost changes; docs revert; gate_notify_and_digest_crons.

## 5. AKS
### Live now
- Canonical memory since11-21; AGENTS/CLAUDE/hooks/PR template/auto-log/Drive/client pointers. Conductor disabled; PR689 closed (REVISE). 12-05: LEDGER compacted (PR696, history LEDGER_ARCHIVE_20261205.md); tiered boot in START_HERE/PERMISSIONS/HANDOFF/OWNER_RULES/CLAUDE/AGENTS and Claude memory; scripts/memory_check.cjs in memory-check.yml enforces records, file index, append-only history, LEDGER cap 20,000 (PR692). Rollback: revert PR692/PR696.
- 12-03 guard speedup/cleanup/boot archives; t_arcade/t_arc2/t_arc3 deleted; 3 MC messages text fixes unpublished.
### Open
- Measure boot size on the next three chats against the prior ~330k-char read.
- 11-22 LR drafts201/198/170 dye,163 events,123 watchdog; issues162/116/62/10 lane-owned; hbnf-site33 superseded; verify current state before action. LR149/151/192/117/121 and115/147 closed. Publish MC messages fix if applicable, scoped check.
### Blocked
- No rollout/delegation/new integration; savings unmeasured; rollback prior main/archive.

## 6. Good Work
### Live now
- D&U cutover11-28/v53 config fix; HBNF retired schema preserved, old cron/triggers/functions/secrets retired. Member/owner guards, SMTP, cron14 due-only digestv6 JWTfalse, ingestv16 JWTtrue Workable API. v147 saved-job description enrichment; v146 tailored summary/skills and one-page real Oula PDF verified, v145 Git auth restored. v137-143 Home/Jobs/preferences/docs/interview/owner activity; v139 reverted then superseded. good_work_home_work/activity_overview migrations live. Archive12-04; becca-site/docs/document-generation-standards.md.
### Open
- v147 Oula signed-in enrichment readback (148 tests/build pass); v16 live reader, some third-party descriptions unavailable; specialty/pay relevance Renovo$500K, broader VeritaHire/employer coverage, no LinkedIn scraping. Full UX/search/editor/preferences/link/admin/privacy acceptance pending; iPhone, fresh registration, restoration (v125 timed out), Becca retry/profile, mobile filter tap, owner action/failure QA. Synthetic export not all employer uploads; JS>500KB; sparse profile needs real examples.
- Activity/home-work RPC auth/isolation and owner readback, staged migration source durability. First digest pending11-28 zero opted-in/dispatches; no test email. HBNF job-search-ingest-public remains, delete only approved dashboard route; retired schema drop around12-28 if D&U healthy/authorized.
### Blocked
- Owner/device acceptance/source availability; no test accounts/email/HBNF changes/user writes.
### Rollbacks
- Site project appgprj_6b089e02a9f48191b46d5b0c4a314d4d; saved IDs append "~appgver_": v146 903f97354e5081918166fe98c3e76759; v145 6d3bf94ec908819192f2595f099c66c2; v144 968834412aac8191a37e6ac4574e9991; v142 cf22bfffbe588191833800af6a553b3b; v138 8d25f5ccad448191bb9b12529ae7f4c3; v137 5f4221d60ed081918a08ad106da1b01a; v136 593fec126a688191b150afe2cad2200f; v135 46a4476e29008191bed9f0c0a30a5053; v134 b9b85c04fad881918a576d8d4a37b61d; v131 d3b09e808f7c8191a957e899846cc7b6; v130 080eb3e0c79c819183f85d9519d8351a; v128 afdff37f82408191bba3c375a44add32; v124 8075e113c3a48191a314bf91e9bc716c; v123 9ea0c065347c81919362557ce6d78e8a; v122 1bee643d1880819185af290972727d46; v121 9444cd6f3a88819193cff732e224689c; v119 4c2ed021d50881919900044804c40aab; v116 e3b813133cb081918f152c1b65de2c01 (also labeled v114/v115 in Archive, verify); v113 c4a8014d104881919487a8fc4a8af62c; v112 60fddec7472c8191a704634a11423254; v106 854e4accacbc8191b63647303efb1f38; v105 f59060979d1c8191a6acbc305f8576f5; v104 2f07d14f837c819186052c620cecb299; v103 34efed94af548191ab919b9f1b43e6d0; v102 0488b4471e8c8191a1f37fa24de3aa63; v101 f073fda8c3988191845bd138ea808da0; v88 5f93d6287be48191b6cd627fc1e1c869; v86 f9c7c8def7e08191a3faa97ad0a9d38a; v84 c95751b516a481919d7d767556d5fe8d; v68 37299ba130cc8191aa8a88a15acde214; v62 7defc30429d08191a6dd0d4e7458c5fd. v107 source9c935a2cb6003e3c8e533ca0b502e2aaca6d2733; v138 rollback deployment appgdep_6b134fe1f634819187b7bc25433f7e63. No safe pre-v53 bundle.
- Ingestv15/v9/v5; digest30c44ef; drop good_work_home_work; revoke authenticated EXECUTE supabase/rollback/20261204232600_good_work_activity_overview.sql; 20261203173500_good_work_owner_account_activity.sql; GRANT EXECUTE authenticated. HBNF restore functions from D&U/migration history and retired schema data. Cutover folder1kEsNo7YYOWNVab2lnauHoY6XtYfmIqaL, archive1kO4dM65fqvXw0FC5oIUE3n4_-hcyzUNM.
- 2026-12-05 22:40 PT | Aux boot preset was switching both UV channels off at every power-up (FIXED) | After the ground wire was reseated the Aux came back online (DDP live from the Elite) but with master on false and both UV segments off. Cause: boot preset 250 "HBNF AUX UV safe startup", applied by cfg def.ps=250, stores seg 1 (pin 25, rim) and seg 2 (pin 27, bar) as on:false bri:0, so every Aux power cycle killed the UV in software. This is the same fault recorded at 12-05 as "Aux power off in software" and it would have recurred on every reboot. psave into 250 returned success but never rewrote that preset, so the fix is a new preset 1 "HBNF AUX UV full startup" (master on, bri 255, segments 0, 1 and 2 all on at 255) with cfg def now {"ps":1,"on":true,"bri":255}; preset 250 left intact as a fallback. Live state verified all on. Aux bus map confirmed: bus1 pin 16 len 22 (seg 0), bus2 pin 25 type 41 (seg 1, rim UV, PWM3), bus3 pin 27 type 41 (seg 2, bar UV, PWM1). Opal cron /root/hbnf_uv_restore.sh ran at 22:10 and removed itself as designed. | next: bar UV lit, rim UV still dark with seg 1 commanded on at 255 and the Elite sending rim 255, so the rim fault is physical on its own circuit (rim red in the 5-way lever, rim return on the Aux PWM3 screw, or the rim lamp in its new USB pigtail).
- 2026-12-05 22:45 PT | UV FIXED, cart fully powered (owner confirmed) | Owner: everything powered and working, both UV lamps lit. Chain of causes today: (1) the Aux left GND white wire to TOBSUN input minus came off, killing the Aux and the whole 5 V rail (rim V, bar V, ELEGOO) while the Elite kept the matrix and underglow alive on its own feed; (2) once reseated, boot preset 250 came back with both UV segments off, fixed permanently by new preset 1 and cfg def.ps=1; (3) rim stayed dark until its own connections were reseated. Owner statement: lever connectors are the weakest link, wires lose contact even when tug-safe, and ferrules he bought pull off the wire, which means the crimp tool is wrong rather than the ferrules. Harness redesign advice sent 22:45 (strain relief first, correct four-indent ferrule crimper for the Aux screw terminals, solder-seal joins or a busbar instead of the 5-way lever, plug and socket per device). | next: owner physical pass on controllers (pair both, confirm /s cart:1, Pong 2P, vibration) and an eyes-on of the iPad mini arcade; no further software work is known to be outstanding.
- 2026-12-05 22:55 PT | GameBridge pairing doc corrected; owner manual written | The README said to hold "the small round sync button on the top edge"; the MOVONE controllers have no such button and the owner reported so at 16:00. Verified method is HOLD HOME until the controller vibrates and the light sweep settles (controller 1 = light 1, controller 2 = lights 1 and 2); a short HOME press reconnects an already paired controller. README updated. Reference for the owner: seats pinned by Bluetooth address in flash, A/B/Plus = ready and rematch, HOME leaves the game, GET /s status (c = connected, bat, cart = Elite link, rssi, sent/fail/drop, rb = rumble pulses), GET /swap exchanges players, GET /buzz?p=1|2 tests vibration. Full owner walkthrough sent in chat 22:55.
