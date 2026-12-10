# Cart pause and quit candidate, 2026-12-07

## Scope

This candidate adds pause/resume from GameBridge Start and the Arcade Pause control. Home and Quit continue to exit. It spans three owners of the behavior:

- Cart game engine: `source/g165.cpp`, based on the installed g164 source, freezes `step()` while paused, keeps the game idle timer alive, clears pending movement so a held direction does not fire on resume, reports pause as status JSON `z`, and accepts pause only from a seated client during active play.
- GameBridge: `mc_v3/gamebridge/gamebridge/gb_logic.h` maps Start (button 9) to pause while playing; Home remains exit.
- Arcade: `mc_v3/site/arcade.js` sends explicit pause/resume and reflects the cart's pause state. It tracks an in-flight pause command so a fast status poll cannot close the dialog before the cart acknowledges; `play/index.html` cache token was advanced from v143 to v144.

The browser keeps the existing phone behavior. Hold-A putting, game input, rumble and pairing changes are outside this patch.

## Qualification

- `c++ -std=c++11 mc_v3/firmware_g165_pause/test/pause_state_test.cpp -o /tmp/hbnf-pause-state-test && /tmp/hbnf-pause-state-test`: 7/7 PASS.
- `python3 mc_v3/firmware_g165_pause/test/source_contract_test.py`: 6/6 PASS.
- `c++ -std=c++11 -Imc_v3/gamebridge/gamebridge -Imc_v3/gamebridge/test mc_v3/gamebridge/test/logic_test.cpp -o /tmp/hbnf-gb-logic-test && /tmp/hbnf-gb-logic-test`: logic PASS, including Controller 2 Start routed through player 1 for solo play.
- `node --check mc_v3/site/arcade.js`: PASS; `git diff --check`: PASS.
- GameBridge r4 image built with Bluepad32 4.1.0: 1,190,101 bytes program flash (60%), globals 112,660 bytes (34%). OTA SHA256 `47a95f1c82f29d8d74a9ba23176b160128122a5480ca3a4b543d9f6d5b08d024`; merged SHA256 `533bd4805a245bce7530bab870335c9bc343cf9ab250a5596146b4881f93645e`. Artifact and r3/r2/stable rollback binaries are in `artifacts/gamebridge-r4-pause-20261207/`.
- RESOLVED 2026-12-10: the IRAM overflow was a wrong build base, not a real overflow. `/Users/andrew/local-roots/work/g102_s57` is a live, dirty working copy (361 uncommitted/untracked paths), not the frozen tree that actually produced the installed g164. The real frozen base is `/Users/andrew/local-roots/work/layers/b160_tree_20261202.tgz`, extracted fresh. Building the pause candidate against a fresh extraction of that tgz, with the same `render_value` IRAM fix `build_g164.sh` already applies to `vendor/pio-libs/animartrix/ANIMartRIX.h` (needed from g163 onward, was missing from this candidate's build), linked successfully: Flash 93.8% (1,474,653 / 1,572,864 bytes), RAM 33.2%. As a sanity check, the unchanged g164 source was also rebuilt fresh from the same tgz and linked cleanly too (Flash 93.7%), confirming the tgz is a workable match for the installed build's size envelope even though its SHA256 (`dc5e0afcd28e531697c9945600d5bfb75e0af7d1369f935def41b1ddb349acfa`) isn't byte-identical to the installed rollback image (expected — build timestamps/paths differ, not a sign of a wrong tree). The pause candidate image is `source/fw_g165_pause_candidate.bin`, SHA256 `74e7b48b956fad75694c9ab3eca11f22bafe7a0fd6d8c8963fe68afa4fc9a055`. No Elite OTA flash or installation has happened; this is a build-only result.

## Build environment and the recovered base

- WLED frozen base: `/Users/andrew/local-roots/work/layers/b160_tree_20261202.tgz` — extract fresh each build, never build in place against `/Users/andrew/local-roots/work/g102_s57` (that path is a live dev checkout and will drift).
- Current live g164 source snapshots were copied into this repository: `source/g165.cpp` is the pause candidate; `source/g164_games.h` matches `/Users/andrew/local-roots/work/layers/g164_games.h`.
- Known g164 rollback binary is `source/rollback-fw_g164.bin`, SHA256 `aab448b6a4c3f3f3357785862f86b41ac4e65125378669cc495384f27a7237ea` (MD5 `a9a84309d6f71d916270055d7a7f5027`).
- PlatformIO executable `/Users/andrew/pio_venv/bin/pio`; `~/.platformio/packages` and `~/.buildcache` point at the T7 volume, so set `PLATFORMIO_PACKAGES_DIR` / `PLATFORMIO_BUILD_CACHE_DIR` to a scratch path for any disposable build, same pattern as `build_g164.sh`.
- `build_candidate.sh` is updated to extract the frozen tgz fresh (default `WLED_SOURCE_ROOT` behavior changed — see script) and apply the ANIMartRIX IRAM fix before building. The exact repeatable command is still `./mc_v3/firmware_g165_pause/build_candidate.sh`; it does not flash.

## Do not install the GameBridge r4 image alone

The GameBridge candidate is compiled but not integrated. The paired cart is still on installed `gb8-bp32-rbguard-r3` according to last recorded live readback (PROJECT_MEMORY LEDGER). r4 by itself sends pause requests the current Elite firmware does not implement. Keep r3 installed until both sides are integrated; then install both with the existing OTA health/rollback protections and perform one physical acceptance pass.

## Next exact actions

1. Integrate: pair the pause-capable Elite candidate with the GameBridge r4 image so Start actually pauses on a cart running both.
2. Preserve the g164 rollback image, make a combined release artifact (Elite pause candidate + GameBridge r4), then install only under existing alternate-slot rollback checks.
3. On Cart Wi-Fi at `http://arcade.hbnightflyers.com/`, one physical session: use either controller's Start to pause, resume, and verify game state/timer do not advance; use Home and screen Quit to exit; test gameplay, vibration, and short/long hold-A putting; check both player seats independently.
