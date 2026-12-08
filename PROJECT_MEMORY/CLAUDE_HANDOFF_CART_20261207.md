# Claude handoff: Cart Arcade controller and pause work

Updated 2026-12-07 PT. PR #750 merged to private GitHub `oookkkaaayyy/hbnf-site` main as `6022c7683b5b100df1fd68b8fe3206863528d016`; PROJECT_MEMORY and Layout guard checks passed. Authoritative with the current `PROJECT_MEMORY/LEDGER.md`; detailed recent chronology remains in `CART_CONTROLLER_HANDOFF_20261207.md`. The complete source/artifacts, this handoff, `handoffs/NEXT_SESSION.md`, and the 4-day commit index are retrievable from main.

## Start here

1. Read `PROJECT_MEMORY/START_HERE.md`, `OWNER_RULES.md`, `PERMISSIONS.md`, `handoffs/NEXT_SESSION.md`, LEDGER section 0 and Cart section, then the newest 40 `DECISIONS.md` entries. Search `INVENTORY.md`, `WHERE_THINGS_ARE.md`, `BACKLOG.md`, and the linked handoffs before claiming anything missing.
2. Read this handoff and `PROJECT_MEMORY/firmware_g165_pause` (repo path `mc_v3/firmware_g165_pause/BUILD.md`). Then read the source and run the focused tests listed below.
3. Do not install the GameBridge r4 binary alone: the current Elite does not yet implement its pause endpoint. Keep installed GameBridge r3 and its network/pairing state intact.
4. The next engineering action is to restore the exact WLED/Elite source and build configuration that produced the installed g164 firmware, or establish a verified IRAM-safe configuration. Then run `./mc_v3/firmware_g165_pause/build_candidate.sh`. Do not alter unrelated Matrix, UV, network or pairing configuration.
5. Once the combined firmware has link-qualified, package both parts and rollback images, run the existing protected alternate-slot OTA checks, verify identity and board health, then do one physical acceptance sequence. The user said not to install while leaving; no installation authorization for this candidate was given.

## Current installed state (last verified, not re-read in this pass)

- Elite on Ethernet at `192.168.77.10`, WLED 16.0.1, custom g164 source image; its API still reports `fw=g163` (known stale marker). Known rollback image `mc_v3/firmware_g165_pause/source/rollback-fw_g164.bin`, SHA256 `aab448b6a4c3f3f3357785862f86b41ac4e65125378669cc495384f27a7237ea`, MD5 `a9a84309d6f71d916270055d7a7f5027`.
- GameBridge at `192.168.77.30`, last live readback installed `gb8-bp32-rbguard-r3`, OTA stable, boot nonce `897154823`, controller IDs `[770301,770302]` retained, seats `[0,0]` when both pads were off. This r3 status is from the prior pass and was not freshly read during this build-only pass.
- Opal uplink restored to Frontier 5 GHz on `sta1`, BSSID `d8:47:32:27:87:ff`, channel 44; HBNF-Cart 2.4 GHz `wlan0` channel 4 is still enabled. Preserve it. Existing rollback config is `/root/opal_network_rollback_20261207_144911/`.
- Matrix data wire was reseated by Andrew and display returned. Preserve its current working behavior and UV safety state.

## Physical evidence and limits

Owner observed both MOVONE pads eventually connect, but the second pad often connected just as the first disconnected. One recent session: C2 navigated and played Putting; C1 reconnect took about 8 seconds; both then showed connected, but only C1 controlled the active game. Another later physical check found C2 alone could navigate and open a game. Most recently, both could show connected while only C1 navigated. A Home press on C1 eventually restored both-pad menu control. This is not reliable simultaneous acceptance.

Controller navigation had noticeable lag before the Arcade polling repair. Live network was intermittently returning proxy/HTTP failures. Scoped browser work in `arcade.js` serialized Cart polling, increased the deadline to 4.5 seconds, retained controller indicators through one transient GameBridge status failure, and shortened menu retries. Deployed to Opal on Dec 7 at 13:12 PT, cache token v142. The restored Opal upstream was later verified 20/20 pings and 20/20 paced Elite API reads. Do not re-open routing/timeouts without fresh evidence.

The latest owner report: start game worked via controller 2, but it would not control gameplay until controller 1 was used; no controller pause/exit control had been confirmed. User asked about pause/exit for all games and then explicitly asked for the next build and complete Claude handoff. Earlier explicit user instruction: do not install while they were leaving. No physical acceptance of pause has occurred.

## Candidate in this PR

### GameBridge r4, built but not installed

- Source changes: `mc_v3/gamebridge/gamebridge/gb_logic.h` sends `pause` for a fresh Start press (button 9) during gameplay. Existing Home button (16) still sends `exit`. Two-player fixed seat routing and r3 solo-any-seat routing remain.
- Identity string in `gamebridge.ino`: `gb8-bp32-rbguard-r4-pause`.
- Targeted C++ logic tests include C2 Start during solo play through player 1; PASS. Program flash 1,190,101 bytes / 60%; globals 112,660 / 34%.
- OTA artifact SHA256 `47a95f1c82f29d8d74a9ba23176b160128122a5480ca3a4b543d9f6d5b08d024`; merged SHA256 `533bd4805a245bce7530bab870335c9bc343cf9ab250a5596146b4881f93645e`.
- Artifact directory: `mc_v3/firmware_g165_pause/artifacts/gamebridge-r4-pause-20261207/`. `SHA256SUMS` covers r4 OTA/merged plus r3, r2 and stable-seq rollback choices. `BUILD.md` has exact pinned core and command.
- Built in an isolated copy using `/Users/andrew/local-roots/work/gbbuf/toolchain/bin/arduino-cli`, data dir `/Users/andrew/local-roots/work/gbbuf/toolchain/data`, Bluepad32 4.1.0, and `mc_v3/gamebridge/build.sh`. No paired-device changes were made.

### Elite g165 pause implementation, source only

- `mc_v3/firmware_g165_pause/source/g165.cpp` SHA256 `9da751c2a87bfbed0990931c1d21a3611b6a40a4b4fd34b1de41b8c7be492de9`; based on the available g164 source plus narrow pause edits.
- `source/g164_games.h` SHA256 `433f166b46e591dd55717ef5125c5589c7d859d384189b8f3e5e1fe306411baf`, exact match to local `/Users/andrew/local-roots/work/layers/g164_games.h`.
- `source/hbnf_game_pause.h` provides the small idempotent/toggle pause state.
- Behavior: seated client only; only active play accepts pause; status includes `z`; `step()` is frozen during pause; idle deadline and frame delta are held; pending controls are cleared and input ignored until resume; Home/exit remains unchanged; game start/stop resets pause.
- Browser `mc_v3/site/arcade.js` opens the Pause sheet on the actual Cart page, sends explicit pause/resume, follows cart status and leaves Quit/exit available. It holds the dialog open while a pause request awaits status confirmation so a fast poll cannot hide Resume. Phone local pause behavior remains. `mc_v3/site/play/index.html` cache token v144.
- Source checks PASS 6/6; pause-state C++ unit test PASS 7/7; GameBridge logic test PASS including solo seat; JavaScript syntax and `git diff --check` PASS.

## Elite build blocker (demonstrated, bounded)

A clean temporary copy was built with PlatformIO env `hbnf_elite_slim2`, pinned platform `2024.06.00`, framework Arduino ESP32 2.0.18, Xtensa toolchain 8.4.0, and the existing config. The first attempt failed with `.iram0.text` overflow by 5,956 bytes. I then restored unmodified g164 `g164.cpp` and compiled against the same WLED tree; it still failed by 5,236 bytes. This shows the available base/config itself does not reproduce the known-good g164 build. No Elite candidate `.bin` was produced. No firmware was installed.

- Available WLED tree: `/Users/andrew/local-roots/work/g102_s57`; outer Local Roots repo HEAD `de434c56fe61a5bbefd0077871daf5ee79bf57f8`, 361 dirty/untracked paths at check. It is not a frozen/known-good WLED baseline and is not committed to GitHub.
- Two T7 symlinks were stale because `/Volumes/T7 1TB - Etc` was not mounted: `~/.platformio/packages` and `~/.buildcache`. For this pass packages were staged under `/tmp/hbnf-pio-packages-20261207` and build cache redirected into the disposable copy. That fixed the tool launch, not the IRAM link.
- Reproduction helper: `mc_v3/firmware_g165_pause/build_candidate.sh`. It copies the local WLED tree to `/tmp`, overlays the candidate, changes only the scratch build-cache path and builds. It never flashes. Candidate binary must not be generated by reducing unrelated animation/Matrix behavior or disabling unrelated features just to fit.
- Do not delete/overwrite the installed g164 rollback image or the original local source. The exact custom g164 cpp and game header are now committed with this handoff. Existing firmware remains available as the rollback.

## Existing accepted/released work to preserve

- PR #706, `f28a4b7`: GameBridge reads Elite replies once headers arrive; previously broken transport repaired.
- PR #708, `5258e81`: one official Arcade address, local Opal host/proxy/DNS, D-pad navigation/select/back.
- PR #718, `240967e`: Cart Arcade menu-navigation corrections; deployed with Opal rollback.
- PR #719, `6e30aa4`: iPad legacy Safari flex button correction; merged.
- PR #720, `b99f9f7`: 180/180 preview checks across 12 full-page Chromium runs, 15 previews animate and click targets pass; actual iPad mini at official site was observed moving previews. Preserve responsive behavior on all devices.
- PR #722, `c588651`: hold A then release controls Putting shot power; timed browser and Putt parity checks passed. Physical repeated short/long hold acceptance is pending.
- PRs #730/#734 and #738/#739/#740/#742/#744/#746/#747/#748/#749: Bluepad32 parser/retry/reply validation, serialized init/cleanup, seat/menu/r3 rollback and release work; see Cart controller handoff and `MAIN_CHANGE_INDEX_20261204_07.md` for every commit/path.
- PR #748 r3 is installed (last readback), pairing and NVS retained. PR #749 logs its live state.
- Opal 5 GHz restore committed `0314c85`; keep 5 GHz uplink and Cart 2.4 GHz AP enabled.

## Work from Dec 4–7, with retrieval map

The exact commit/file index is `PROJECT_MEMORY/handoffs/MAIN_CHANGE_INDEX_20261204_07.md`, generated from `origin/main` and listing 214 commits and first-parent changed paths. This broad index covers every mainline change in the window, including unrelated parts of Andrew's connected projects; do not redo them.

Related deliverables and truth records:

- Canonical truth: `PROJECT_MEMORY/LEDGER.md`; older detailed timeline: `PROJECT_MEMORY/LEDGER_ARCHIVE_20261207_1506.md`, `LEDGER_ARCHIVE_20261208.md`, and `CART_CONTROLLER_HANDOFF_20261207.md`.
- Opal/network config and rollout details: LEDGER section 0, `PROJECT_MEMORY/opal/`, commit `0314c85` and Dec 7 SESSION_LOG entries.
- Throw analysis v0.1–0.4: `mc_v3/throw_analysis/README.md`, sources, fixture/evidence, tests, PRs #742–#746. Offline candidate only; seeded/synthetic tests are not actual disc-flight qualification.
- iPhone live preview/music: `mc_v3/iphone_live_preview/README.md`, PR #721 branch/source and 23 Swift tests, 15 preview scenes; no native Apple SDK/device qualification.
- Local Roots and HBNF site/edge items, D&U observation, other Cart work and all minor memory-only commits are individually listed by commit and file in `MAIN_CHANGE_INDEX_20261204_07.md`; inspect their referenced project README/LEDGER before changing.
- Drive product state page is AKS_OPERATING_MODEL Cart/Matrix/AUX/UV doc ID `1I-8B0bB8m3Z7zo6WiBwcbYD20R1tIBD2PEd-dtqaXRc`. It is secondary; LEDGER wins.

## Rollback and safety

- GameBridge r3 immediate rollback OTA: `artifacts/gamebridge-r4-pause-20261207/rollback-r3.ino.bin`, SHA256 `80ec69820562d96d26915327465111195b3ed1db4df03976aac18b6ec144d57c`; merged r3 SHA256 `82e94cfaaaa37edd0609b4bc1f174b3ecf7114da5a7a68c690d81296419c4445`.
- Earlier r2 OTA: SHA256 `3bb8163446dec97e0fdb937b24aabd6011a528f933ddc5182cd4be296fbf443b`.
- stable-seq rollback SHA256 `ad6123bb3c9a46cc9978361a2b410c34f0b3c2cb08ac725579154c53ae73db57`.
- Elite g164 rollback SHA256 above. Pairing IDs, NVS and Wi-Fi are not to be erased or reset. Existing authenticated alternate-slot OTA health validation must remain enabled. No UV mutations in this scope.

## One consolidated physical acceptance, after combined build/install

Use official Cart Wi-Fi and `http://arcade.hbnightflyers.com/` (do not use the router address as the Arcade URL). With both pads awake: test C1 then C2 and C2 then C1 using only one short Home press each; confirm both remain connected with correct 1/2 lights and stable app indicators. Each pad must independently navigate, select and control gameplay; test vibration, pause/resume with Start and the visible Pause/Resume control, quit with Home and screen Quit, then short versus long hold-A Putting. Confirm Matrix output, Safari stays on HBNF-Cart, and local HTTP/browser status remains Live. Record separately any Wi-Fi association loss, HTTP errors, Bluetooth drop, or inactivity shutdown. Do not call simulation success physical acceptance.

## Cold-start retrieval check

1. **Which firmware is installed?** GameBridge r3, OTA stable per last live readback; LEDGER section 0.
2. **What is the next change?** Combined controller Start/browser pause and Home quit; `BUILD.md` and source files.
3. **Is r4 installed?** No. Its binary is the candidate in the artifact folder; `BUILD.md` states this.
4. **What blocks the Elite build?** Available g102_s57 source/config produces 5,236-byte IRAM overflow even on unchanged g164; handoff's build-blocker section.
5. **What is installed rollback for GameBridge?** r3 OTA binary and hash in `SHA256SUMS` and Rollback section.
6. **Does pause keep the game from timing out?** Candidate refreshes idle deadline and zeros step delta while paused; verified by source contract check, not hardware.
7. **Does Home still exit?** Yes, GameBridge still emits `exit`; source-contract test checks it.
8. **Where are exact GameBridge source/build instructions?** `mc_v3/gamebridge/`, `build.sh`, and r4 `BUILD.md`.
9. **What is live networking?** Frontier 5 GHz on Opal sta1 and HBNF-Cart 2.4 GHz wlan0; LEDGER section 0, preserve both.
10. **Where is the complete 4-day file/commit inventory?** `PROJECT_MEMORY/handoffs/MAIN_CHANGE_INDEX_20261204_07.md`.

Answers above were cross-checked against the linked source, artifacts and PROJECT_MEMORY. This is a document retrieval audit, not an independent fresh-agent run.

## December 8 continuation — controlling addendum (supersedes outdated network/PR states above)
Owner authorizes all feasible independent implementation and guarded installs; preserve usage, no purchase/external communication or unrelated changes. Timebox 0.25h for this pass; base main 28b50925e093c68dd969c71866a5f1b22a91ed5f. No remote Mac shell or LAN in regular Chat; do not repeat failed attempts or ask owner for routine tests. No live changes this pass.

### Exact release candidates and evidence
- #760 head aa7fa9c0d8fa7460460628610865322ea3d5ebd1: corrected Opal handoff/ledger, native read-only verifier and optional drift-only restore utility. DO NOT execute restore: owner already restored auto=1/smart_reconnect=1/switch_interval=45 at 20:45 PT Dec7 and applied native Frontier :FF lock at 23:15. Owner-confirmed iPad Internet. Original logread(1).tar SHA256 b002fafd30ac803df47ebc5a45816536928036f6f4b2e663e422fe37ace7f878, actual sta1 WPA :FF 5220MHz connection 23:15:38, 48 earlier no-BSS hotspot misses. Admin disabled label contradicts actual association. Keep global band Auto and saved HBNFHotspot, both APs, monitor-only netwatch. iPad does not connect directly to phone; no Auto-Join Hotspot selector on legacy iOS. Away auto-connect and client drops not proven; no reason for a blind repeat restore, radio restart or watchdog. Full records in PR #760 OPAL_NETWORK_ACCEPTANCE_HANDOFF_20261207.md. Older advice about :FE/restore superseded. 
- #753 already merged 1b57e5f1137b4ff14dcc27bb50b7d6eda69ed057; same-origin local Arcade Cart tray route. Do not merge again; installed bytes not confirmed.
- #737 current integration head 6c011e1bbe4e0ba170a3e5c298f7dea469be8ebf, merge parent main 28b50925e093c68dd969c71866a5f1b22a91ed5f. Existing original candidate 2e019a8b8b3c1206b53adba1017125952998cfcf. Applied all three original Arcade.js hunks exactly and verified they reconstruct original candidate from its old base; replayed onto main without overlap. Preserves newer pause/polling fixes and #753. Current arcade.js blob 4073826b37f13d1d11497692d380d8511d30107a. New gate checks status z===0/1 before sending pause; legacy firmware gets stable Quit/Continue sheet. Explicit Resume wrapper fixes click-event truthiness suppressing send; stale paused status suppressed pending Resume acknowledgment; timeout does not claim success. 11 exact-source mocked-DOM checks and V8 syntax pass, persisted mc_v3/tests/cart_pause_compat.mjs. Current play/index.html based on main, both arcade CSS/JS cache v145. Phone candidate engine blob 65aa3a1c4ad42bae3e3c2cc18736877c0902aa8f unchanged from previously tested #737: signed relative wind 0–4, 15 guides, prior 80 seeded puts, 2100 frame parity and 90 UI checks. New integrated browser layout gate not executed. 
- Matrix wind: mc_v3/firmware_g165_pause/apply_putt_wind.py Git blob 38fd0cd00361e73ed7d6de516d2aecdf42181db1 / SHA256 3639e3afc45073c6e0f49c3d2b87ec71f70302be8dbb7acfaecfa719678c0a70; test_wind.py blob 2ec773d9a145a01d600b8eba2a8a50d52b572de9 / SHA256 6a8b348736000c5ae8cbef656a5b4a5c57b5392bbfcaab54ef7a5dfd8c29c2dc. Native Linux c++ -std=c++11 -Wall -Wextra -Werror: 9/9 signed states and 3 source-mismatch rejections PASS. Exact old wind stanza unique in original g164 header; scratch-only patch integrated into build_candidate.sh. Arrow uses 7/11/15/19 pixels, complete head, bounded 32x16, calm blank; no scoring/physics edits. Actual physical Matrix legibility and full ESP32 link not established. Do not overwrite g164 rollback source/binary. 
- CI: #737 run 48018388485 and #760 run 48017198774 required PROJECT_MEMORY check failed. Independent exact-rule reproduction: ledger lengths 18682/18868, append-only checks true, all new paths indexed. GitHub job-log download returns BlobNotFound; #760 rerun once returned failure. Do not bypass or claim green. #759 previous head green, this current addendum needs its own gate. Do not merge stale conflicting memory; reconcile current main and all three branch records.
- Controller directions: source snapOf already gives D-pad priority per axis over stick with .3 dead zone; menu and game mapping reuse normalized Snap. Do not rebuild or invent controller sleep commands. Remaining whole-round standby, connection latency and physical input/rumble checks require actual MOVONE/Bluepad32 access; two connected pads share solo player state in Bridge.frame, candidate for targeted native regression before any change. No additional GameBridge firmware change this pass.

### Minimal Mac execution lane (not owner troubleshooting)
1. Fetch #737 head exactly; don't overwrite dirty Mac checkout. Run node mc_v3/tests/cart_pause_compat.mjs; node mc_v3/tests/arcade_wind_engine.mjs with old engine from 1fc65fc6; python3 mc_v3/tests/arcade_phone_quality.py; python3 mc_v3/firmware_g165_pause/test_wind.py. Build public phone bundle using existing mc_v3/games/worker.py and run scoped existing layout guard pages guide-*, pad-putt, pause-sheet, controller/menu plus affected Cart Arcade and tray on target viewports. Existing full publisher rejects mixed versions; do NOT bypass it with FORCE=1 or full-publish unrelated files. Use verified scoped release flow with exact live asset hashes, backup, rollback, deployment readback. Read existing mc_v3/arcade_release_preflight.sh and mc_v3/publish.sh; check exact installed marker and bytes (not marker alone). Publish only compatible independently qualified Arcade/guide/wind/tray assets first, if their release gate passes. Never deploy hbnf-site to worker hbnf. No production score/data changes.
2. Recover g164 actual build base from Mac archives/cache, not dirty g102_s57 (even unchanged g164 IRAM overflow 5236 bytes). Use existing build_candidate.sh with WLED_SOURCE_ROOT set only to qualified baseline, include Matrix scratch patch, inspect full map, retain g164 binary rollback aab448b6a4c3f3f3357785862f86b41ac4e65125378669cc495384f27a7237ea. Do not install r4 alone (pause API absent in g164). Retain r3 rollback 80ec69820562d96d26915327465111195b3ed1db4df03976aac18b6ec144d57c. Install matched Elite/GameBridge only with authorized guarded OTA and source identity/health/readback; if any further controller code changes, rebuild versioned GameBridge, do not reuse old r4 binary. No network reset, pair reset or UV changes. 
3. Resolve remaining controller usability/readiness and physical evidence as targeted tasks; no unnecessary owner relay or repeated course testing. Document actual installed versions and rollback in LEDGER/SESSION_LOG, DECISIONS only owner decisions, update Drive state. Source candidate tests are not physical acceptance.
