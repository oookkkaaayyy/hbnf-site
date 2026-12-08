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
- Elite compile was attempted from `/Users/andrew/local-roots/work/g102_s57` in an isolated copy with the pinned PlatformIO configuration/dependencies. The candidate failed link: `.iram0.text` overflow by 5,956 bytes. Restoring the unchanged g164 source and compiling against that same WLED tree still failed by 5,236 bytes. Therefore this source tree/configuration is not the known build base for the installed g164 image. No Elite OTA image exists for this candidate and no installation was attempted.

## Build environment and known base mismatch

- WLED code tree: `/Users/andrew/local-roots/work/g102_s57`, outer Git HEAD `de434c56fe61a5bbefd0077871daf5ee79bf57f8`, 361 dirty/untracked paths at inspection; this path is local-only and is not a suitable frozen baseline.
- Current live g164 source snapshots were copied into this repository: `source/g165.cpp` is the pause candidate; `source/g164_games.h` matches `/Users/andrew/local-roots/work/layers/g164_games.h`.
- Known g164 rollback binary is `source/rollback-fw_g164.bin`, SHA256 `aab448b6a4c3f3f3357785862f86b41ac4e65125378669cc495384f27a7237ea` (MD5 `a9a84309d6f71d916270055d7a7f5027`). It is a rollback artifact; its source/build provenance was not independently reproduced in this pass.
- PlatformIO executable `/Users/andrew/pio_venv/bin/pio`; dependencies were staged at `/tmp/hbnf-pio-packages-20261207` because `~/.platformio/packages` points to an unavailable T7 volume. `~/.buildcache` also points to unavailable T7; the disposable source copy used a `/tmp` cache override.
- The exact repeatable command is `./mc_v3/firmware_g165_pause/build_candidate.sh`. It copies the WLED tree to `/tmp`, overlays candidate source, and invokes `hbnf_elite_slim2`; it does not flash. Set `WLED_SOURCE_ROOT`, `PLATFORMIO_BIN`, `PLATFORMIO_PACKAGES_DIR`, or `BUILD_OUTPUT_DIR` only when using the matching recovered build base.

## Do not install the GameBridge r4 image alone

The GameBridge candidate is compiled but not integrated. The paired cart is still on installed `gb8-bp32-rbguard-r3` according to last recorded live readback (PROJECT_MEMORY LEDGER). r4 by itself sends pause requests the current Elite firmware does not implement. Keep r3 installed until a reproducible, link-qualified Elite pause image is available; then install both with the existing OTA health/rollback protections and perform one physical acceptance pass.

## Next exact actions

1. Recover the exact WLED source/build snapshot that produced installed g164, or free IRAM through an already-verified safe build configuration without changing unrelated behavior.
2. Run `./mc_v3/firmware_g165_pause/build_candidate.sh`; require link success, firmware size/map inspection, and hash manifest.
3. Preserve the g164 rollback image, make a combined release artifact, then install only under existing alternate-slot rollback checks.
4. On Cart Wi-Fi at `http://arcade.hbnightflyers.com/`, one physical session: use either controller's Start to pause, resume, and verify game state/timer do not advance; use Home and screen Quit to exit; test gameplay, vibration, and short/long hold-A putting; check both player seats independently.

## December 8 isolated Matrix wind extension (PR #737)
`apply_putt_wind.py` changes only the exact old wind drawing stanza in the scratch copy; the g164 header and rollback binary remain byte-identical. Strength is encoded by 7/11/15/19-pixel shafts with a full three-row arrowhead; calm remains blank. `test_wind.py` compiles the exact new C++ drawing code with a bounds-checking production-shaped Frame/Px contract; 9/9 signed states and 3 rejection cases passed on native Linux g++. Source anchor verified unique in main g164_games.h. No actual Matrix image compiled or installed. Run `python3 mc_v3/firmware_g165_pause/test_wind.py` before the recovered-base build. Existing GameBridge r4 binary remains a pause-only candidate; do not install alone. Any further GameBridge source edit requires a newly built, versioned, rollback-protected image.
