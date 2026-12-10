# WHERE THINGS ARE (artifact index; one row per artifact; update the same session you create or move anything)
Format: what | host | location | hash or version | how to retrieve | rollback. Complements INVENTORY.md (systems, ids, runbooks); this file indexes concrete files and states.

## Cart firmware (Mac, ~/local-roots/work/elite_618wl_prep/src_g27/ unless noted)
| what | host | location | version | retrieve | rollback |
|---|---|---|---|---|---|
| Live matrix firmware (2026-11-30) | cart Elite | g122g, fw string "g122g"; Mac work/g102_s57/fw_g122g.bin md5 2193e1d8 | g122g | Mac | fw_g122e.bin, fw_g120.bin via mc_v3/firmware_g122/tools/fl.sh |
| Older live matrix firmware row | cart Elite | flashed g74e (reports fw "g73"); OTA limit 1,572,864 B, build 1,564,992 B | g74e | Mac: .pio build at ~/g28_build/W/.pio/build/hbnf_elite_slim2/firmware.bin | matrix_elite_g73_candidate.bin |
| Candidate bins | Mac | matrix_elite_g74_candidate.bin, g74c, g74d, g74e | g74* | same folder | g73 bin above |
| Firmware sources | GitHub | hbnf-site mc_v3/firmware_g60/ (audio_reactive_g74.patch.py, hbnf_structure.h, usermod_g60.cpp, hbnf_games.h, hbnf_subjects.h) | main | git | n/a |
| Cart config backups | Mac ~/local-roots/work | elite_cfg_pre_g74.json, _g74_flash, _g74c, _g74d; elite_cfg_live_before_ddp_restore_20261121.json; aux_cfg_live_20261121.json | | Mac | POST /json/cfg |
| Cart AR config (live) | cart | AGC 0, gain 20, squelch 3, scale 0 | | GET /json/cfg | see backups |
| Audio captures and scoring | Mac | ~/local-roots/work/matrix_tuning/g63/live6, live7; score.py; agent/stats_keep.py, stats28.py, quiet.py, quiet35.py | | Mac | n/a |

## Mission Control (Opal)
| what | host | location | version | retrieve | rollback |
|---|---|---|---|---|---|
| MC live | Opal 192.168.77.1 | /mission-control-local | v73 LIVE since 2026-11-23 20:25 PT (verified by HTTP compare; index/messages/admin differ only by injected RSEC) | | ~/local-roots/work/_mc/opal_backup_pre_v73.tgz (2,372,941 B) and pre_v72/v69; script mc_v3/deploy/1831_rollback_v73.sh |
| MC v73 deploy kit | GitHub | hbnf-site mc_v3/deploy/ site73.tgz, site73.sha256 (b0ff2e12...a112a1c0), 1830_deploy73.sh, 1831_rollback_v73.sh | v73 | git | 1831_rollback_v73.sh |
| Layout guard | GitHub | hbnf-site scripts/layout_guard; local-roots uses it via guard.mjs --site lr | | git | n/a |

## Mac agent mechanics
Write .sh into ~/local-roots/work/agent/mac_inbox, read mac_outbox/<name>.out. Always a new unique script name (inbox files cannot be deleted; appending to an existing file may run it partially). Mac scripts cannot see the VM /tmp: copy helpers into work/agent. Mac must join HBNF-Cart (networksetup -setairportnetwork en0 HBNF-Cart) to reach the cart (192.168.77.10) and Opal (192.168.77.1); the cloud container has no route to either.

## Repos and PRs
| what | host | location | notes |
|---|---|---|---|
| hbnf-site | GitHub private | oookkkaaayyy/hbnf-site | never deploy to live worker hbnf; main protected, use PR + squash |
| local-roots | GitHub public | oookkkaaayyy/local-roots | no secrets or business-private details |
| dye preview | GitHub | oookkkaaayyy/hbnf-disc-dye-preview | PRs 5,6,7,9 merged |
| Open PR 183 (glow draft flag, buy-tag CLI, SECDEF audit SQL) | hbnf-site | branch laneb-g74 (conflict with main resolved 2026-11-24; CI re-running) | SQL not run; revoke needs bridge check first; hblive guard failures: iPhone-390 Chromium crashes on hblive/live, cart, ace-ledger; missing hbnf-guest-qr.png |
| Handoff protocol | hbnf-site | PROJECT_MEMORY/HANDOFF_PROTOCOL.md, .claude/handoff-check.sh (PR 188 merged); local-roots CLAUDE.md (PR 334 merged) | | | |

## Live state not in git
Scheduled tasks (list_triggers, 2026-11-24): trig_013hLTPaPR1dt6VE5UuCfMNV 'HBNF LR DU sprint conductor' hourly :37 PT Sat-Mon, DISABLED 2026-11-24 by Andrew's instruction; stays off until he explicitly restarts it; trig_01BncNZSGqzoJP9Vq9NKd2gu 'Nov 30 evidence refresh' (one-shot 2026-11-30 17:00Z); trig_01PjTEaRph6q6vBD8581EDnK 'Refresh LR event evidence' (one-shot 2026-11-30 09:10Z); trig_018hwTcnMptPRi9vn6MfXtM5 'Local Roots weekly event discovery sweep' Mondays 06:41 PT; trig_01P1b4w5mj4hVcQPcDxLEwJT 'AKS daily peer check' daily 06:17 PT.
Share-card assets: logo apple-touch-icon.png (green neon), live-snapshot/hbnf-bone-ink-logo.png (cream, transparent); font Eckmannpsych-Small.ttf lives ONLY at Mac ~/Library/Mobile Documents/com~apple~CloudDocs/Downloads/ (outside connected folder; access request was denied). Card code: profile/hbprofile.js shareCard()/drawDisc(); live via hbnf-edge only (see LEDGER sha guard note); mc_v3/site/stats/hbprofile.js is the MC copy. Supabase security finding: hbnf_cart_bridge_report_v1 has no secret check (PROJECT_MEMORY/SECDEF_AUDIT_20261123.sql on PR 183 branch).

## Fonts
Eckmannpsych-Small.ttf (OH no Type Company, (c) 2018, all rights reserved; Andrew approved use 2026-11-24): Mac ~/local-roots/work/fonts/Eckmannpsych-Small.ttf, sha256 2387a798dbdd75d0b382691870bd48b8659aca9f8a4775e52000f859352f258e, 195,780 B, has digits 0-9. Not committed to the public repos. Share card: render tag numbers from it (prefer baking digit outlines/PNG glyphs over shipping the TTF to a public site).

Font license finding (2026-11-24, ohnotype.co): Eckmannpsych is a paid commercial font ($49 family, $30 per size), NOT free; no legitimate free download exists (do not use free-font mirror sites). Desktop license does not permit web embedding (needs the separate Web license, priced by page views; web terms forbid converting formats). Image clause allows hand-made GIF/JPEG/SVG/PNG for internet use only if not automated and made personally by a licensed user with no font transmission. Andrew says he downloaded it legally with all variants (Small, Medium, Large, Variable) in Mac iCloud Downloads; which license tier he holds is unconfirmed. Share-card must therefore NOT load the font in the browser or generate tag numbers from it automatically; options: pre-made digit images made by Andrew under his license, or buy the Web license (cost, needs Andrew approval), or no custom font.

Web-safe tag digits (2026-11-24, Andrew instructed; he states the logo designer supplied the font for the logo): profile/tagdigits.js in hbnf-site = vector outlines of digits 0-9 (11 KB), no font file shipped or loaded. API: HBTagDigits.draw(ctx,str,cx,cy,height,fill,maxWidth) centers the number on a canvas; HBTagDigits.svg(str,height,fill) returns an SVG string. Verified rendering 7, 27, 144, 1908, 3056. Share-card route A/C question is resolved: use this module for the tag number on the default icon.

## Share-card icon (2026-11-23)
| what | host | location | version | retrieve | rollback |
|---|---|---|---|---|---|
| Default icon code | GitHub | hbnf-site profile/hbprofile.js, mc_v3/site/stats/hbprofile.js, profile/tagdigits.js, logo copies in profile/ and mc_v3/site/stats/ | PR 194 | git | n/a |
| Live patch | Cloudflare worker hbnf-edge (account e3bc6b78...) | last try block in pf(): gzip+base64 payload (old/new strings for hbprofile.js, tagdigits.js) | modified 2026-11-24T05:01Z | GET workers/scripts/hbnf-edge/content/v2 | worker hbnf-edge-prev7 |

- Opal bridge script (source): ~/local-roots/work/opal_cartbridge/hbnf_cartbridge.lua (runs on Opal as /root/hbnf_cartbridge.lua). Mac folder grants this session: ~/HBNF, ~/Code, ~/aks_gh, ~/local-roots.
## Matrix audio harness and g75 to g77 firmware (2026-11-24)
| what | host | location | version | retrieve | rollback |
|---|---|---|---|---|---|
| Replay harness, corpus, runs, scores | Mac | ~/local-roots/work/matrix_tuning/g75 | 2026-11-24 | Mac or device bridge | n/a |
| g75a/g75b/g76/g76b/g77 binaries | Mac | ~/local-roots/work/elite_618wl_prep/src_g27/matrix_elite_gNN_candidate.bin | g77 live | OTA curl -F update=@bin http://192.168.77.10/update, then re-post AR cfg | g74e binary in same folder |
| Build tree | Mac | ~/g28_build/W (usermods/hbnf_foundation_v1) | g77, backup .pre_g76 | pio run -e hbnf_elite_slim2 | restore .pre_g76 |
| Watchdog logger | Mac | ~/local-roots/work/watchdog | running | csv and incidents log | n/a |
| Opal netwatch patch | Opal 192.168.77.1 | /root/hbnf_netwatch.sh, backup .bak_20261124, health log /root/hbnf_health.log, syslog /root/syslog.persist | 2026-11-24 | ssh with work/opal_patch/keys/opal_id (ssh-rsa) | cp backup back, /etc/init.d/hbnf-netwatch restart |
| Cart config backups | Mac | ~/local-roots/work/elite_cfg_pre_g75a.json, elite_cfg_pre_g75_ab.json | AGC0 gain20 squelch3 | file | POST /json/cfg |
- Cart matrix g80/g81 work (2026-11-24): session note PROJECT_MEMORY/sessions/2026-11-24_a3_a7_baseline_blocked.md (PR 210); Mac sources and binaries under ~/local-roots/work/elite_618wl_prep/src_g27 and ~/local-roots/work/matrix_tuning/g75/g80_src; rollback matrix_elite_g79c.bin.

## Target positions (2026-11-29)
| what | host | location | version | retrieve | rollback |
|---|---|---|---|---|---|
| positions.json, round_positions.json, geo.json | local-roots (public) | app/public/hbnf-holes/studio/ | builder v54 | git | revert PRs 407, 408 |
| Position sync worker | Cloudflare hbnf-positions | KV 1ad6af67...; https://hbnf-positions.azworker.workers.dev/ | cron */15 | GET /, /log | delete worker |
| hbnf-edge holemap variant patch | Cloudflare hbnf-edge | patch_home.mjs pairs (VP) | b0167baa-6fd1-40c6-992d-51a81a3191ff | content/v2 | 07868745-2b47-4bdd-abe1-3dbf2b023511 |
| Note | hbnf-site | PROJECT_MEMORY/LANE_B_TARGET_POSITIONS_20261129.md | | git | n/a |
| Live matrix firmware (2026-11-30 20:45 PT) | cart Elite | g159, md5 7b61e499; Mac work/layers/fw_g159.bin; repo mc_v3/firmware_g159 | g159 | Mac | fw_g158.bin |
- Publish Mission Control: mc_v3/publish.sh. Shared map, leaderboard and name code: mc_v3/site (holemap.*, board.js, stats/). hbnf-edge source: Cloudflare only.
- Phone arcade: https://arcade.hbnightflyers.com, worker hbnf-arcade; build `python3 mc_v3/games/build.py` then `python3 mc_v3/games/worker.py`; deploy dir Mac ~/local-roots/work/hbnf-arcade; spec and rollbacks in SPEC_20261201_phone_arcade_personalization.md. Latest game source now in mc_v3/games/src (from Mac g102_s57).
| Mission Control and shared site code (2026-12-01 05:00) | relay, Opal | hbnf-site 45f5fb2; Mac work/_mc/mc_src_45f5fb2.tgz | 45f5fb2 | publish.sh | opal_backup_pre_45f5fb2_20261201045243.tgz |
| Season avg patch (2026-12-01 13:00) | Cloudflare hbnf-edge | e3aaa052-d622-4c55-af3b-cddb7392b79a; source PROJECT_MEMORY/EDGE_PATCH_season_avg_20261201.js | | content/v2 | 0720db82-ac17-4a87-8534-fd4212b70bb1 |
| Season standings module (single source, 2026-12-01) | hbnf-site mc_v3/site/stats/hbseason.js | served at https://hbnightflyers.com/profile/hbseason.js and round.hbnightflyers.com/stats/hbseason.js; edge __hbAvg and __hbSeasonMod in hbnf-edge | |
| DB read cache proxy (2026-12-01) | hbnf-edge /_sb/* | per-route TTL in __SBC; rollback = Cloudflare versions of hbnf-edge | |

- Shared profile and Sites popup: mc_v3/site/me.js. Light guides, players' sheet, Print/Back: local-roots app/public/hbnf-holes/studio/studio.js (lightPlan, printDoc).

## Cart drawer (2026-12-01)
| what | host | location | version | retrieve | rollback |
|---|---|---|---|---|---|
| Drawer code | GitHub | hbnf-site mc_v3/site/me.js cartTab() | 2874c1b | git | opal_backup_pre_2874c1b_20261201222047.tgz |
| Public copy | Cloudflare hbnf-arcade | /arcade/me.js | 0d77a0e1 | build mc_v3/games/worker.py, wrangler deploy from Mac work/hbnf-arcade | worker_prev_46111d9.js |
| Publish script used | Mac | work/agent/mac_done/pub_46111d9.sh (write new scripts into agent/mac_inbox) | | | |
| Relay worker | Cloudflare hbnf-cart-remote | deployed script is truth; mc_v3/remote/PATCH_20261201.md | e252ccb0 | content/v2 | a8337398 |
| Early draft, superseded | Mac | ~/HBNF/cart_drawer_20261201 | not current | safe to delete | |
| Home design and Cart tray (supersedes drawer rows) | GitHub, hbnf-arcade, relay, Opal | mc_v3/site/me.js home(), cartTab(); mc_v3/site/index.html tray block | ae65658, arcade ab92d142 | git | worker_prev_ae65658.js; opal_backup_pre_ae65658_20261201230415.tgz |
| Opal framing rule | Opal | /etc/nginx/gl-conf.d/hbnf-frame.conf | 2026-12-01 | SSH from Mac | /root/nginx_pre_frame_20261201.tgz or remove file and reload |
| Menu, home Stats/Tags, tray, home icon tag | GitHub, arcade, relay, Opal | mc_v3/site/me.js ico(), menu(), sites(), views(), cartTab(), logo() | 61839fb | git | worker_prev_61839fb.js |
| Player rounds and stat rows | same | mc_v3/site/stats/hbprofile.js roundList(), last CSS+= block | 61839fb | git | opal_backup_pre_61839fb_20261202000319.tgz |

## 2026-12-02 g160 and arcade
| what | host | location | version | retrieve | rollback |
|---|---|---|---|---|---|
| Matrix firmware live | cart Elite 192.168.77.10 | Mac ~/local-roots/work/layers/fw_g160.bin, md5 e36a6d2562c95393739b462a822c2899 | g160 | Mac | layers/fw_g159.bin (7b61e499...) |
| Build inputs | Mac work/layers | src_g147.tgz, g160.cpp, g159_layers.h (as hbnf_layers.h), g160_subjects.h (as hbnf_subjects.h), g160_games.h, g160_ANIMartRIX.h, build_g160.sh | g160 | unpack to /tmp/b160/g102_s57, copy files in | n/a |
| Arcade worker, MC source | Mac | work/hbnf-arcade/arcade_worker_67a3b2a.js; work/_mc/mc_src_67a3b2a.tgz | 67a3b2a | agent/mac_done/pub_67a3b2a.sh | hbnf-arcade 5321b803 |
## 2026-12-02 arcade challenges and cart g161
| what | host | location | version | retrieve | rollback |
|---|---|---|---|---|---|
| Matrix firmware live | cart Elite 192.168.77.10 | Mac work/layers/fw_g161.bin md5 b1a80fe4d449b2355d574ddada9ecf5b | g161 | Mac; flash agent/mac_done/c161c_flash.sh, test c161c_games.sh | work/layers/fw_g160.bin md5 e36a6d2562c95393739b462a822c2899 |
| Firmware source and build | GitHub, Mac | mc_v3/firmware_g161; work/layers/g161.cpp, g161_games.h, build_g161.log | b4d4cd7 | git; env hbnf_elite_slim2 | firmware_g160 |
| Cart config backup | Mac | work/cart_backups/g161_20261202/ (cfg f3e396b2be7b20093ba1c07a636ec646, presets 38bcd646a69f4da7fce8921d4cf762ad, state 9bc152f7d7f3f64ae889150222e9f2b1) | g161 | Mac | n/a |
| Arcade worker | Cloudflare hbnf-arcade | fb6b55e5-15a6-4466-ab3c-4cf051c0e4f8; Mac work/hbnf-arcade/arcade_worker_be052e0.js | be052e0 | agent/mac_done/pub_be052e0.sh | e069d48a-13bc-401a-abd0-75922a08d761, work/hbnf-arcade/worker_prev_be052e0.js |
| Mission Control bundle | relay, Opal | Mac work/_mc/mc_src_be052e0.tgz | be052e0 | Mac | work/_mc/opal_backup_pre_be052e0_20261202224814.tgz |
| Push keys (secret) | Mac, worker secrets | work/hbnf-arcade/.push_secrets.json | 2026-12-02 | Mac only, never commit | regenerate keys, re-put secrets, update arcade_private hash |
| Challenge and push SQL | GitHub, Supabase | mc_v3/sql/arcade_h2h_push_20261203.sql (applied) | 2026-12-02 | git | rollback block at file end |
| End-of-run cleanup (2026-12-03) | GitHub, Mac | scripts/cleanup/run_cleanup.py; ~/local-roots/work/run_cleanup.py; log ~/local-roots/work/cleanup.log | git | `python3 run_cleanup.py $HOME [--apply]` | n/a (deletes only rebuildable files) |

## Current rollbacks and rebuild (2026-12-03)
| What | Where |
|---|---|
| Cart firmware live g161 | Mac ~/local-roots/work/layers/fw_g161.bin md5 b1a80fe4d449b2355d574ddada9ecf5b; rollback fw_g160.bin md5 e36a6d2562c95393739b462a822c2899 |
| Rebuild g161 (build only) | scripts/firmware/rebuild_cart_fw.sh; Mac ~/local-roots/work/rebuild_cart_fw.sh; notes scripts/firmware/README.md |
| Build inputs | Mac work/layers/b160_tree_20261202.tgz (only copy of the full tree), g161.cpp, g161_games.h. In git: mc_v3/firmware_g161 and mc_v3/games/src/hbnf_games.h |
| Web rollback | Mac work/hbnf-arcade/worker_prev_9920589.js; work/_mc/opal_backup_pre_9920589_20261203003704.tgz |
| Full record archives | LEDGER_ARCHIVE_20261203.md, DECISIONS_ARCHIVE_20261203.md, handoffs/NEXT_SESSION_ARCHIVE_20261203.md. Search these before calling anything missing |
| External drive dependency | ~/.buildcache on the Mac links to the T7 drive; builds fail with LockTimeoutError when unplugged unless PLATFORMIO_BUILD_CACHE_DIR is set |
| Not restored after 2026-12-03 deletion | .codex cart2-skins-readable-20261014 libdeps (no platformio.ini), libdeps.incomplete (partial download) |
| Pending cart publish source (21563ab) | Mac work/_mc/mc_src_21563ab.tgz, sha256 dc472ac5474ded6305aa6b522cd0be99d1189e2d3a2889cbdb3b141898c27e89; also git 21563ab mc_v3. Used by work/cart_update_g163.sh |
| Phone arcade live | hbnf-arcade 72bd968f-7349-4e50-a7af-c9b58cfe7d10 (c17a0e3); rollback Mac work/hbnf-arcade/worker_prev_c17a0e3.js |

Owner dashboard: https://localrootsdg.com/admin (Sites tab). Secrets page: https://supabase.com/dashboard/project/wtymjxscneufjlkkywyg/functions/secrets

## Current cart state (2026-12-03 20:25, supersedes older g161 rows; from PR 618)
| What | Where |
|---|---|
| Cart firmware live g163 | Mac work/layers/fw_g163.bin md5 eee184fccc8e55f1f7e739e20b51223a; rollback fw_g161.bin |
| Mission Control live 21563ab | relay and Opal; Opal rollback work/_mc/opal_backup_pre_21563ab_20261203201632.tgz |
| Cart config backup | Mac work/cart_backups/g163_pre_202612032014/ |

## Disk IO review (2026-12-04)
| What | Where |
|---|---|
| Findings | PROJECT_MEMORY/DISK_IO_20261204.md |
| Recorder analysis script | scripts/db_recorder/analyze.py (repo); run against Mac ~/local-roots/work/_mc/db_metrics |
| Recorder data | Mac ~/local-roots/work/_mc/db_metrics/2026120{2,3,4}.prom (UTC); stopped 2026-12-04 04:41 UTC |

## Owner analytics exclusion (2026-12-04)
| What | Where |
|---|---|
| HBNF, arcade, cart screens | mc_v3/site/me.js (ownGet/ownSet/ownClear + beacon block); live in hbnf-arcade 8e9ddf82 and on the relay |
| Local Roots and D&U | local-roots app/src/owner-analytics.ts, called first in app/src/main.tsx |
| Mark a device | open https://localrootsdg.com/?me=owner once per device (hops to hbnightflyers.com, cookie hbo=1 covers both domains for 2 years); undo with ?me=everyone |
| Relay-only asset push | on the Mac: KEY=$(cat ~/local-roots/work/_mc/.rk); curl -X POST -H "X-K: $KEY" --data-binary @<file> "https://control.hbnightflyers.com/admin/put?p=/<path>" |
| Admin dashboard icon | local-roots app/public/brand/local-roots-admin-icon.svg and -32/-180/-192/-512.png; /admin-manifest.webmanifest |
| Phone arcade live (UX overhaul) | Cloudflare hbnf-arcade V ux1x9to4w8 | repo mc_v3/site (PR #650); deploy method: Cloudflare API script PUT with keep_bindings secret_text, patch of live bundle; rollback via Workers version history |

## Bluetooth controllers (2026-12-04)
| What | Where |
|---|---|
| Phone arcade live with controllers | hbnf-arcade c1010682-7753-4f53-bf02-73e3eafdb248, V btpad5x9k2; rollback 1c4c7608-aac5-4b0b-92f6-58b7461a3a8a |
| Source | hbnf-site mc_v3/site/arcade.js, arcade.css (PR cart/bt-controllers) |
| Cart (Opal) copy | not yet published; mc_v3/publish.sh from the Mac on cart Wi-Fi |

## GameBridge (2026-12-04)
| What | Where |
|---|---|
| Firmware gb2 image | repo mc_v3/gamebridge/build/gamebridge_merged.bin (sha256 01f573c1fe971bfc1e02b5c0c7319e3daa31486bbcdb11ad95bdf88421201e7b); Mac ~/local-roots/work/gamebridge |
| OTA app image | build/gamebridge.ino.bin (sha256 c27e0d5646248c7e266da814add5de5ca9228b22ee01162b80b66cc4435e6da1) |
| Flash and watch | Mac ~/local-roots/work/gamebridge/flash_gamebridge.sh, gb_watch.sh (log watch.log) |
| Mission Control with Controllers launch | main 654757a (PR 662), Mac work/_mc/mc_src_654757a.tgz; publish pending (watcher runs publish_mc.sh when the cart is reachable) |
| Phone arcade live (feel pass) | hbnf-arcade 246f8658 (main 52badf6); Mac work/hbnf-arcade/arcade_worker_52badf6.js; deploy agent/mac_done/pub_52badf6.sh | rollback Cloudflare version 89499a87 |
| Cart Mission Control | relay and Opal 52badf6; work/_mc/mc_src_52badf6.tgz | Opal rollback work/_mc/opal_backup_pre_52badf6_20261205133511.tgz |
| Phone arcade and cart (mph) | hbnf-arcade 1709721b, relay and Opal 6ada786; Mac work/hbnf-arcade/arcade_worker_6ada786.js, work/_mc/mc_src_6ada786.tgz | rollback Cloudflare 246f8658; Opal work/_mc/opal_backup_pre_6ada786_20261205135410.tgz |

## 2026-12-05 g164 and gb3 (staged)
| What | Where |
|---|---|
| Cart firmware g164 | Mac work/layers/fw_g164.bin md5 a9a84309d6f71d916270055d7a7f5027 (reports fw "g163"); rollback fw_g163.bin md5 eee184fccc8e55f1f7e739e20b51223a |
| g164 flash and deploy watcher | Mac work/fl164b_watch.sh, log work/fl164.log, result work/fl164.result; cart backup work/cart_backups/g164_pre_* |
| Arcade and Mission Control 7451ade | Mac work/hbnf-arcade/arcade_worker_7451ade.js (sha256 62adbec1...815232e), work/_mc/mc_src_7451ade.tgz (sha256 de5750f8...a74666) |
| GameBridge gb3 | repo branch gamebridge-rumble (PR 676); Mac work/gamebridge/gamebridge_gb3.ino.bin (sha256 91980a5f...6346fd), rollback gamebridge_gb2.ino.bin (c27e0d56...e6da1); watcher gb3_ota_watch.sh, log gb3_ota.log |
| GameBridge build toolchain | any Linux: arduino-cli + esp32-bluepad32 4.1.0 + pyserial, then mc_v3/gamebridge/build.sh |

## 2026-12-05 GameBridge link (gb4)
| What | Where |
|---|---|
| GameBridge gb4 (live) | repo mc_v3/gamebridge (main); Mac work/gamebridge/gamebridge_gb4.ino.bin sha256 301473d736ffd647...5d46; rollback gamebridge_gb3.ino.bin |
| Opal isolation fix and 8010 forward | repo mc_v3/opal/gamebridge_link; Opal /lib/netifd/hostapd.sh (orig /root/hostapd.sh.orig_20261205), /etc/firewall.user HBNF_GB_DNAT (orig /root/firewall.user.pre_gb4) |

## One-off round end (2026-12-05)
| What | Where |
|---|---|
| hbnf-oneoff live 10535705 | repo worker/hbnf-oneoff/worker.js sha256 6b6e262598376c7f8685eb100a4aa072f75073f30fbdb5c19b8d9f6fa4ae40fd; rollback Cloudflare version f0c44554 |
| DB end rule and rollback | mc_v3/sql/oneoff_round_end_20261205.sql (rollback block at end); hbnf_internal.fn_backup_20261205 |
| Notes | PROJECT_MEMORY/ONEOFF_END_20261205.md |

| PROJECT_MEMORY PR check | hbnf-site scripts/memory_check.cjs, run by .github/workflows/memory-check.yml on every PR to main | rollback: revert the PR |

## 2026-12-07 GameBridge r4 pause candidate and complete handoff
| What | Where | Rollback / status |
|---|---|---|
| Elite pause source | Repo `mc_v3/firmware_g165_pause/source/g165.cpp`, `g164_games.h`, `hbnf_game_pause.h`; hashes in `PROJECT_MEMORY/INVENTORY.md`. | Candidate source only; link failed against current base; no Elite candidate image. g164 rollback binary in same `source/` directory. |
| Elite build attempt/repro | Repo `mc_v3/firmware_g165_pause/BUILD.md`, `build_candidate.sh`; temp output `/tmp/hbnf-g165-build-src-20261207`, packages `/tmp/hbnf-pio-packages-20261207`; current source root `/Users/andrew/local-roots/work/g102_s57` (local, dirty, not suitable baseline). | No flashing; candidate overflow +5956 bytes IRAM, unchanged g164 +5236 bytes. |
| GameBridge r4 candidate | Repo `mc_v3/firmware_g165_pause/artifacts/gamebridge-r4-pause-20261207/`, OTA SHA256 `47a95f1c82f29d8d74a9ba23176b160128122a5480ca3a4b543d9f6d5b08d024`, merged SHA256 `533bd4805a245bce7530bab870335c9bc343cf9ab250a5596146b4881f93645e`. | Not installed; immediate r3 OTA rollback `80ec69820562d96d26915327465111195b3ed1db4df03976aac18b6ec144d57c`; r2 and stable-seq also packaged. |
| Claude complete handoff | `PROJECT_MEMORY/CLAUDE_HANDOFF_CART_20261207.md`, `PROJECT_MEMORY/handoffs/NEXT_SESSION.md`; all work since Dec4 indexed in `MAIN_CHANGE_INDEX_20261204_07.md` (214 commits). | History is accessible from private `oookkkaaayyy/hbnf-site`; current live state remains in LEDGER. |

| PR #750 merged | Private GitHub `oookkkaaayyy/hbnf-site` main commit `6022c7683b5b100df1fd68b8fe3206863528d016`; workflow PROJECT_MEMORY 868 PASS; Layout guard 659 PASS. Candidate, handoff and index in the rows above. | Not deployed/installed; physical acceptance pending. |

| PR #751 closeout receipt | Private GitHub `oookkkaaayyy/hbnf-site` main commit `3c68fd404644adf4a2af4207ff437fc5a3c13bdd`; checks 869 and 660 pass. Drive Cart STATE readback includes PR #750 build outcome and exact next action. | No firmware or website install. |

| iPad mini Cart tray route fix | `mc_v3/site/me.js` CARTURL host selection; focused test `mc_v3/tests/cart_tray_route.mjs`; branch `codex/ipad-mini-cart-tray-20261207` | Not deployed; awaiting release checks and actual iPad preview acceptance. Rollback by reverting its PR.

| Opal Wi-Fi and hotspot continuation | `PROJECT_MEMORY/OPAL_NETWORK_ACCEPTANCE_HANDOFF_20261207.md` | Read-only evidence at 2026-12-07 19:38 PT; no change. Current stable config and rollback preserved; automatic hotspot failover remains unresolved.

### 2026-12-07 independent cart application handoff
| Artifact | Host / path | Retrieval / rollback |
|---|---|---|
| Music v0.3 20-scene source + tests | private hbnf-site PR #756, original commit `65076739082168f66b05ae80aea7c456be8a645b`, `mc_v3/iphone_live_preview/` | Read README; retrieve exact commit or merged source; prior v0.2 `76c5638`. No runtime install. |
| Music generated contact sheet | same commit, `PROJECT_MEMORY/anim_previews/phone_v0.2_20scene_sheet.png` | Git blob `ba97504184b3e2147ef06a2a4659538b95be5977`; base64 retrieval verified. |
| Music Mac staged project | `/Users/andrew/HBNF-iPhone-Live/native/iOS/PhoneLive.xcodeproj` | Owner-reported unsigned SDK build via helper; no current direct Mac access from ChatGPT, use exact Git source if local path differs. |
| Throw v0.6 capture app + v0.4 measurement pipeline | main `28b50925e093c68dd969c71866a5f1b22a91ed5f`, `mc_v3/throw_analysis/` | README, native/ios_app, four test suites and evidence. #758 / #746; no installed version. |
| Launch and recovery instructions | `PROJECT_MEMORY/handoffs/CART_NEW_LANES_20261207.md` | Read latest section first; no prior chat or attachment required. |

- 2026-12-09 Cart controller installed gb10-rearm-scan-shortcuts-r1: handoffs/CART_GB10_SHORTCUTS_20261209.md points to private checksum-verified Drive ZIP (file ID 1iXVglFurfp1BptBtl71xia0Q324BullU) and README (ID 1NGDPU73lPhLwz90N6GQvvtF-KrtwwOoO), source manifests, actual Mac binary paths/hashes, historical build failure and successful recipe dependencies. Older r3 artifacts retained as history only.
- 2026-12-10 gb10 actual Mac binaries (candidate-final + rollback-rebuilt `gamebridge.ino.bin`, build reports, sha256 manifests, build.sh, diff, README): private Drive, same `AKS_Audit_Evidence_2026-11-04_Claude` folder, file `gb10-actual-build-20261209.zip`, id `1luT5iOlVL-8uYusSEpNgROl74CBr94q2`, SHA256 `6c01443412a64e14dfe5c4ad207a139d72857aa421e348643b4d1baf0c747224`. Both binaries' hashes independently reproduced from the live Mac files (`shasum -a 256`) and matched the documented ones exactly. PRs #790/#791 (private GitHub `oookkkaaayyy/hbnf-site`, merged `c377c86`/`187ad15`) carry the PROJECT_MEMORY side of this.
- 2026-12-10 X/Y browser-bridge investigation + completion plan: `PROJECT_MEMORY/handoffs/CART_XY_BRIDGE_PLAN_20261210.md` (merged PR #792, `d6fc668`). No code/firmware exists yet for this; plan only.
- 2026-12-10: six untracked, unreviewed scratch files found sitting in the Mac/sandbox clone of `oookkkaaayyy/hbnf-site`, never committed by this chat and not referenced by anything in current LEDGER: `mc_v3/arcade_release_preflight.sh`, `mc_v3/firmware_g165_pause/apply_putt_wind.py`, `mc_v3/firmware_g165_pause/test_wind.py`, `mc_v3/tests/arcade_phone_quality.py`, `mc_v3/tests/arcade_wind_engine.mjs`, `mc_v3/tests/cart_pause_compat.mjs`. Left uncommitted deliberately (not this session's work, unreviewed) rather than landed blind; review content and either commit with a real PR or delete before starting new pause/arcade/wind work, so they stop showing as clone drift.
- 2026-12-10 ~21:10 PT X/Y browser bridge, software side LIVE: Opal `/etc/nginx/gl-conf.d/hbnf-gb.conf` proxy to GameBridge's existing `/s` endpoint predates this session (no new firmware needed, correcting the 12-10 plan doc above). Added: `/www/mission-control-local/cart-shortcuts.js` on the Opal (md5 ebbf5e4b9e96d6505932f6d4cf06a4f9, byte-identical to the Mac source `Downloads/Cart-gb10-qualification/cart-shortcuts.js`) and one `<script src="./cart-shortcuts.js?v=1" defer></script>` line in `/www/mission-control-local/index.html` after the dash.js include. Rollback: `/root/mc_index_pre_cartshortcuts_20261210.html.bak` on the Opal (restore it, or delete the added script line and cart-shortcuts.js). Verified live via SSH: page serves the script tag, `cart-shortcuts.js` returns 200, `/gb/s?nav=1` proxy returns 200 with real GameBridge JSON. Physical X/Y controller press at the cart still unverified.
- 2026-12-10 ~21:30 PT Opal captive-portal gate disabled: `/etc/nginx/hbnf-cp-probe.lua` on the Opal rewritten to always answer success/204 for every captive-check path (`/hotspot-detect.html`, `/generate_204`, `/gen_204`, `/connecttest.txt`, `/ncsi.txt`, `/success.txt`, and the default branch), instead of redirecting an unrecognized client IP to `guest/index.html?cp=1`. Root cause: the 2026-11-25 guest-Welcome feature (`gl-conf.d/hbnf-cp.conf`, `hbnf-cp-ack.lua`, dnsmasq overrides of captive.apple.com/connectivitycheck.gstatic.com/etc. to 192.168.77.1, documented in `sessions/2026-11-25-evening-g87.md`) whitelists a client by IP in `/tmp/hbnfcp`, a tmpfs directory that is wiped on every Opal reboot; this week's repeated troubleshooting reboots wiped it repeatedly, so the one-time Welcome splash re-fired on every Wi-Fi join for every device, Andrew's iPad included, exactly matching his report of a captive "Log In" sheet appearing every time for the past 2-3 days. Confirmed via Opal logread that Wi-Fi association itself (wlan1 hostapd auth/assoc for the iPad's MAC) was clean and fast both times he joined tonight; the fault was entirely in the captive-portal layer, not the radio. Backup of the prior lua at `/root/hbnf-cp-probe.lua.pre_disable_20261210` on the Opal, md5 `96a4aed4e0e40338eee268d45481e5d6`; live file now md5 `c68eecb6ffe5546db1e75903d7b96016`. Restarted nginx with `/etc/init.d/nginx restart` (never `-s reload`, which OOMs the Opal's ~118MB RAM per the 11-25 session note). Verified live over SSH: `/hotspot-detect.html` now 200 "Success", `/generate_204` now 204, Cart app (`/mission-control-local/index.html`) and the GameBridge `/gb/s` proxy both unaffected (still 200). Stale `/tmp/hbnfcp` ack directory removed. Rollback: copy the `.pre_disable_20261210` file back over `hbnf-cp-probe.lua` and `/etc/init.d/nginx restart`. The DNS overrides and `hbnf-cp.conf` routing are left in place (only the lua's behavior changed), so this is reversible without touching dnsmasq.
- 2026-12-10 ~21:45 PT remote OTA firmware delivery (away from home Wi-Fi), restored to tracking: built 2026-11-25/26, documented only in `sessions/2026-11-25-evening-g87-addendum.md` and `sessions/2026-11-26-g91-remote-control.md`, absent from LEDGER/INVENTORY/DECISIONS/BACKLOG until tonight (confirmed via grep across all four for `hbnf_fw|cart_blobs|push_blob|hbnf-remote|cart_jobs|hbnf-agent|hbnf_remote`, zero hits before this entry). Mechanism: `work/opal_patch/telemetry/push_blob.sh <bin> <name>` stages a firmware binary as base64 chunks into Supabase table `hbnf_internal.cart_blobs` (columns `name text, idx int, b64 text`); a row in `hbnf_internal.cart_jobs` queues the flash; the Opal's `hbnf_agent.lua` polls `cart_jobs`, and `hbnf_fw.lua` downloads the chunks, verifies sha256, and POSTs the result to the Elite board at 192.168.77.10. Live-reverified tonight via `mcp__Supabase__execute_sql` against project `phcpbvuqibyarpfrftgx`: both tables still exist; `cart_blobs` holds only the stale `g87b` blob (8 chunks, from 11-25, several firmware generations behind current g164 — do not reuse); `cart_jobs` has 6 old rows, none pending. Live-reverified on the Opal via SSH: `/root/hbnf_fw.lua`, `/root/hbnf_agent.lua`, `/root/hbnf_remote.lua`, `/root/hbnf_telemetry.lua` all present on disk (fw.lua untouched since Nov 25; agent.lua last touched Dec 3); `ps w` confirms `hbnf_agent.lua` and `hbnf_remote.lua` are actively running processes (telemetry is not running, which is expected/gated on a Supabase flag, not a fault). Never exercised end to end — no real flash has ever been pushed and applied through this path. Scope: Elite only. GameBridge's own OTA (`/update`, HTTPUpdateServer, upKey-authed) still requires LAN-level HTTP access to 192.168.77.30; there is no away-from-LAN remote-flash path for GameBridge today. Separately, the related but distinct remote **control** path (not firmware flashing) — Cloudflare Worker `hbnf-cart-remote` + Opal's `hbnf_remote.lua`, long-polling for light/setting patches to the Elite via its own `/json/state` — IS already tracked in current LEDGER under the name "Relay" and has had a full publish (`96e29a9`/`a3043a30`). The open question for the firmware path specifically is whether it works from genuinely away-from-home-Wi-Fi backhaul (hotspot/cellular on the Opal's uplink) for an actual flash, as opposed to the already-verified remote control/Relay path, which has not been tested in that condition either for a flash operation.
- 2026-12-10 ~21:57 PT remote OTA flash pipeline verified end to end, first real test ever run: staged the Mac's live `work/layers/fw_g164.bin` (md5 a9a84309d6f71d916270055d7a7f5027, sha256 aab448b6a4c3f3f3357785862f86b41ac4e65125378669cc495384f27a7237ea, matches the documented g164 binary) as blob `g164_remote_test_20261209` via `push_blob.sh` (8 chunks, all `{"ok":true}`). Found the Opal's `hbnf_agent.lua` (PID 6239) was silently hung — `/tmp/hbnf_rpc.json` and `hbnf_internal.cart_agent.last_seen` both stale by several minutes even though the process was alive, so a queued job never got polled. Restarted it via its existing procd service (`/etc/init.d/hbnf-agent restart`), which immediately resumed polling (new PID, fresh writes every ~2-6s). Re-queued the flash as `hbnf_internal.cart_jobs` row id 7 (`lua /root/hbnf_fw.lua g164_remote_test_20261209 8 aab448b6a4c3f3f3357785862f86b41ac4e65125378669cc495384f27a7237ea flash`, tmo 290). Picked up within seconds, ran start to finish in ~63s: downloaded all 8 chunks from Supabase, sha256 matched exactly, POSTed to the Elite's `/update`, got WLED's normal post-flash confirmation page back, waited the scripted 45s reboot pause, then confirmed the Elite answering `/json/info` again. Independently re-verified live via SSH afterward: `/json/state` shows `"on":true`, HBNF schema `foundation-v1` with `allOff:false`, AudioReactive on; `/json/info` shows `leds.count:534`, `matrix: 32x16` — all consistent with a healthy Elite running the same g164 image, not a bricked or reset board. This is the first time this pipeline has ever been exercised with a real flash; it proves the mechanism works end to end for the Elite over whatever uplink the Opal currently has (home Wi-Fi tonight). Scope unchanged from the prior entry: Elite only, GameBridge still needs LAN for its own OTA; hotspot/cellular backhaul specifically still untested for a flash (only ever tested over home Wi-Fi so far). Stale test blob `g164_remote_test_20261209` and the old `g87b` blob can both be left in `cart_blobs` (harmless, just unused storage) or cleaned up later.
- 2026-12-10 ~22:05 PT ROADMAP A2 (control latency)/A3 (guest-control default-on) audited live. A3: confirmed `mission-control-local/index.html`/`dash.js`/`cart.js` on the Opal have zero auth/login gating (grep for auth/password/X-K/login: 0 hits), return 200 to anyone on HBNF-Cart Wi-Fi, and talk to the Elite over plain LAN HTTP (`local-transport.js`/`cart.js`), not Supabase - only `app.js` touches Supabase (2 refs, unrelated to control). Matches "basically the same for everyone" and zero added cloud quota: satisfied as built. A2: read `mc_v3/remote/worker.js` (the deployed Cloudflare Worker + Durable Object "Hub" behind control.hbnightflyers.com) and `mc_v3/remote/hbnf_remote.lua` (the Opal's long-poll agent). The design is wake-based, not naive polling - `/api/cmd` calls `wakeAgent()` which resolves the agent's currently-held long-poll promise immediately, so a healthy agent should see a command in well under a second. Live-tested for real: 3 timed `/api/cmd` calls through the actual public relay (not LAN), each round-tripped and confirmed applied (rev incremented each time) in 0.87-1.06s. Not slow right now. Root-cause hypothesis for past "multi-second delay" reports: `hbnf_remote.lua` uses the exact same io.popen+curl pattern as `hbnf_agent.lua`, which was found hung (alive but not polling) for several minutes earlier tonight before a restart fixed it; the same failure mode in `hbnf_remote.lua` would manifest as exactly this symptom (works fine most of the time, then silently stalls until something restarts it) rather than a constant slowness. Confirmed `hbnf_remote.lua` (PID 6330) is currently healthy (heartbeat file `/tmp/hbnf_remote_body.json` updating every poll cycle). Wrote `/root/hbnf_agent_guard.sh` on the Opal (staged, md5 e7a4abc0ea35408e0db41a49b84b6ef8, matches the Mac source) as a cron watchdog modeled on the existing `hbnf_matrix_guard.sh` pattern: checks each agent's heartbeat-file mtime every minute and restarts its procd service (`hbnf-agent`/`hbnf-remote`) if stale beyond 90s, rate-limited to 5 restarts/hour each, logged to `/root/hbnf_agent_guard.log`. NOT yet installed in cron - the install step (editing `/root/crontab.pre_agentguard_20261210.bak` backup already taken, into the live crontab) was blocked by the session's own safety classifier ("Undermining Oversight": installing an unattended recurring task), so this needs Andrew's explicit go-ahead before it's added. Everything else (the script itself, the backup) is in place and inert until that line is added.
- 2026-12-10 ~22:10 PT iPad mini Cart tray fix swapped live (PR #770, merged d84ab0f): on the Opal, `/etc/nginx/conf.d/hbnf-arcade-host.conf.new` (the proxy_pass version, already hand-staged in a prior session) was md5-confirmed to match the live file's pre-fix state exactly (both `f263b39e46d36e560feb9f829e6bdc4c`) before swapping, so nothing unexpected was overwritten. Backed up the live file again as `hbnf-arcade-host.conf.live_before_swap_20261210` (on top of the existing `.bak_20261208_tray`, same content) before copying `.new` over it. `nginx -t` passed clean, restarted via `/etc/init.d/nginx restart` (never `-s reload`, per the documented OOM warning). Verified live over SSH with the real arcade.hbnightflyers.com Host header against 127.0.0.1: both `/index.html` (64618 bytes, real Mission Control content) and `/stats/index.html` (801 bytes) now return 200 via `proxy_pass` with `Cache-Control: no-store` and the CSP frame-ancestors header intact, instead of the old cross-origin 302 that iOS Safari silently refused inside the tray's iframe. Note: a public curl to `https://arcade.hbnightflyers.com/*` from outside the cart's own Wi-Fi 302s to `hbnightflyers.com` - that's a separate, pre-existing Cloudflare-zone redirect rule (`INVENTORY.md`: "cart page to control" ruleset) unrelated to this fix; this fix is specifically for the tray as loaded while on HBNF-Cart Wi-Fi, which is what was actually tested. Rollback: copy `hbnf-arcade-host.conf.live_before_swap_20261210` back over the live file and restart nginx.
- 2026-12-10 ~22:15 PT agent watchdog cron line installed on the Opal, with Andrew's explicit approval: backed up crontab was copied to `/root/crontab.new_20261210`, the new line (`* * * * * /root/hbnf_agent_guard.sh`) appended, then installed via `crontab /root/crontab.new_20261210` (not a pipe chain) and read back to confirm. Waited one full cycle (70s) and confirmed clean: no log file created at `/root/hbnf_agent_guard.log` (meaning neither agent was found stale) and both `hbnf_agent.lua` and `hbnf_remote.lua` still running their pre-existing PIDs untouched - the watchdog does nothing when things are healthy, exactly as designed. Rollback: `crontab /root/crontab.pre_agentguard_20261210.bak`.
- 2026-12-10 ~22:35 PT Elite pause build-base mismatch RESOLVED. Root cause: `BUILD.md`'s prior attempt compiled against `/Users/andrew/local-roots/work/g102_s57`, a live dev checkout with 361 dirty/untracked paths and a diverged git branch - not the frozen tree that actually produced installed g164. The real frozen base is `layers/b160_tree_20261202.tgz` (used fresh-extracted by the existing, working `build_g164.sh`). Separately, `build_candidate.sh` was missing a fix `build_g164.sh` already carries: from g163 onward (21 games) GCC inlines `render_value` into more IRAM kernels and overflows fast memory; the fix wraps the call through a `volatile` function pointer in `vendor/pio-libs/animartrix/ANIMartRIX.h` (Spiralus2, Caleido3). Verified by: (1) extracting the tgz fresh and rebuilding unchanged g164 with the same fix - linked clean, Flash 93.7% (sha256 dc5e0afcd28e531697c9945600d5bfb75e0af7d1369f935def41b1ddb349acfa; not byte-identical to the installed rollback's aab44...7237a, which is expected from build timestamps/paths, not a sign of wrong tree); (2) extracting the tgz fresh again and building the pause candidate (`source/g165.cpp` + `g164_games.h` + `hbnf_game_pause.h`) with the same fix - linked clean, Flash 93.8% (1,474,653/1,572,864 bytes), RAM 33.2%, firmware sha256 74e7b48b956fad75694c9ab3eca11f22bafe7a0fd6d8c8963fe68afa4fc9a055. Both builds run via a one-off `.command` script double-clicked in Finder (Terminal is click-only for this session; PlatformIO's macOS ESP32 toolchain can't run through the Linux file-bridge VM device_bash uses). Candidate binary committed to repo at `mc_v3/firmware_g165_pause/source/fw_g165_pause_candidate.bin`; `build_candidate.sh` and `BUILD.md` updated to use the frozen tgz + IRAM fix by default so this is reproducible going forward. Still open: GameBridge r4 integration (paired cart still on r3), no Elite OTA flash attempted, no install, no physical acceptance test - see BUILD.md "Next exact actions."
- 2026-12-10 ~22:30 PT found Andrew's Mac (andrews-macbook-air-local) was at 100% disk usage, down to 381MB free, mid pause-build-check - one file write (`fw_g165_pause_candidate.map`) failed with "No space left on device" and the file was left truncated (since deleted). Freed ~1.3GB immediately by deleting this session's own disposable pause-build output directories (`work/pause_rebuild_20261210`, `work/pause_rebuild_20261210_g164check`, two full WLED+deps trees) and a stale PlatformIO package cache (`/tmp/pio_pkgs_check`, `/tmp/pio_pkgs`), per Andrew's standing "clean up after itself" rule - required requesting delete permission for this session first (connected-folder deletion is off by default). Mac is still very tight (~1.7GB free on a 229GB disk) even after this; that is a broader, pre-existing condition (consistent with his "SSD is tiny" note), not something addressed further this session - worth flagging to Andrew, not something to mass-delete across unrelated files without his say on what else is safe to remove.
