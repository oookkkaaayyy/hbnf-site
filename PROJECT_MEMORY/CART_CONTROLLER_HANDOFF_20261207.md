# Cart controller repair checkpoint — 2026-12-07

## Current release and owner evidence
- Main baseline: `43a21c59bb2bfc2b3476bf8f501b47f75f65db87` (PR #728).
- PR #728 deployed relay+Opal. Cart LAN hostname `http://arcade.hbnightflyers.com/` returns the Arcade page and 15 animated previews; forced-host Playwright and HTTP asset checks passed. The owner’s screenshot was the router HTTPS certificate warning at `192.168.77.1`; the HTTPS link was wrong for the LAN vhost. Rollback: `/Users/andrew/local-roots/work/_mc/opal_backup_pre_43a21c5_20261207002244.tgz`.
- Owner’s latest physical report: second MOVONE takes about 45 seconds to connect, while first disconnects. Earlier neither connected reliably and Home hold did not power down. This is order/seat contention evidence, not proof of exact parser root cause.
- Latest paired readback (2026-12-07 00:03 PT): `gb7-putt-hold`, `c:[1,0]`, `bat:[226,0]`, controller IDs `[770301,770302]`, cart 1, RSSI -13, sent 72, fail/drop/nav/seq 0, direct/proxy HTTP 200, Opal reachable.

## Upstream candidates
- Bluepad32 PR #230, head `4981c46`: per-step Switch setup timer/retry and validation of setup subcommand/SPI address; avoids stale replies advancing setup. Open upstream PR; synthetic tests; author’s separate hardware deployment reported on OGX-Mini-improved / Pico 2 W. Not MOVONE hardware validation.
- PR #231 head `0ac1c76` atop #230 `4981c46`: serializes Switch setup one controller at a time, bounded wait (~5s), ignores replies while waiting. Open upstream; synthetic two-Joy-Con test; no evidence yet for this ESP32/MOVONE combination.
- Exact fetched upstream patch is `mc_v3/gamebridge/bluepad32/upstream-pr231.patch`, SHA256 `e4ce57b463d532e3c1f1d81e8722ac7662334ca62a0abeee490690460be61ff3`.
- Direct `git apply --check /tmp/bluepad32-231.patch` against matching installed source failed: upstream paths `CHANGELOG.md`, `src/components/bluepad32/parser/uni_hid_parser_switch.c`, `tests/test_uni_hid_parser_synthetic.c` do not exist in v3.7.0 tree. Do not retry the same wholesale apply.

## Installed and matching source
- Arduino package/core: `$HOME/local-roots/work/gbbuf/toolchain/data/packages/esp32-bluepad32/hardware/esp32/4.1.0`; wrapper library property 3.7.0; the actual parser is precompiled in `tools/sdk/esp32/lib/libbluepad32.a` (archive SHA256 `f78a576c0c3a9feb3f8913837a167165a83fc640cc22379785301d70659b6fd3`, includes `uni_hid_parser_switch.c.obj`).
- Matching upstream source checkout: `/tmp/bluepad32-v3.7.0`, tag `release_v3.7.0`, commit `ba8c3d77b1430d8f30f2d32928aff0f1f44db330`; BTstack submodule `b8a544c92eb55ee634ab6e302d5c73c5ea2db1b7`. Parser path `src/components/bluepad32/uni_hid_parser_switch.c`; no parser vibration setup state. The parser build source is older than develop PRs, so port only relevant FSM changes and adapt API/tests.
- Toolchain: `$HOME/local-roots/work/gbbuf/toolchain/data/packages/esp32/tools/xtensa-esp32-elf-gcc/esp-2021r2-patch5-8.4.0/bin/xtensa-esp32-elf-gcc` and sibling `xtensa-esp32-elf-ar`. Existing build script: `mc_v3/gamebridge/build.sh`.
- Earlier whole-file compile attempt against installed exported headers failed on absent `parser/uni_hid_parser_rumble.h`; do not repeat unchanged. No `idf.py` currently available on PATH.

## Existing controller functionality and recovery
- Current firmware identity: `gb7-putt-hold`; pairing/NVS/network preserved so far. Putt hold behavior and gameplay must be retained.
- Rollback firmware app1: `~/local-roots/work/_mc/cart_menu_fix_20261206205819/input_diag_retry/gamebridge-gb6.ino.bin`, SHA256 `175363e72f73e77266a3c6ea96f7c9cbfe6c0ac4708efe6c4781494726ccc232` (known prior firmware). Existing rollback and build details also in `PROJECT_MEMORY/INVENTORY.md`.
- Seat tests: 11 previously passed; PR #720 previews reused 180 passing checks. Avoid unrelated site suite.
- No firmware, pairings, NVS, mode or network mutation made in this repair continuation.

## Exact next action
1. Continue in this checkout and `/tmp/bluepad32-v3.7.0`; inspect only the v3.7.0 Switch FSM and build metadata needed to compile its parser using the installed ESP32 flags/includes.
2. Port #230 per-step setup response validation/retry and #231 single-device setup admission to the matching parser, preserving v3.7.0 interfaces. Add narrow deterministic tests for stale/wrong setup replies and two controllers in either arrival order.
3. Build the single replacement parser object and archive in an isolated copy; hash original/candidate, preserve original archive/firmware rollback, verify link and whole GameBridge image before any OTA.
4. If local tests/build establish a safe candidate, use authorized GameBridge-only update with rollback protection and then request one consolidated physical check: connect either pad first, then the other; confirm both remain on and test navigation/gameplay/vibration/putt hold.

## Retrieval
This file, exact upstream patch, and PROJECT_MEMORY index updates are committed through the current checkpoint PR. Retrieve using `git show origin/main:PROJECT_MEMORY/CART_CONTROLLER_HANDOFF_20261207.md` and `git show origin/main:mc_v3/gamebridge/bluepad32/upstream-pr231.patch` after merge. Scratch source and any binary must be copied to GitHub/Drive with hashes before they are considered a completed checkpoint.

## Implementation checkpoint 1 (2026-12-07)
- Applied a narrow v3.7.0 source backport in matching source checkout `/tmp/bluepad32-v3.7.0` (tag `release_v3.7.0`, commit `ba8c3d77b1430d8f30f2d32928aff0f1f44db330`): patch `mc_v3/gamebridge/bluepad32/v3.7.0-controller-init.patch`, SHA256 `e98156643d521da4ca567776a664c69b2f9d38295520a507f5a127259948d7bc`.
- Changes: reject setup replies with wrong subcommand or SPI address; failed acknowledgements wait for retry; retry each current step twice using the existing setup timer; serialize Switch setup with an in-memory owner/queue (no deferred timer); add parser teardown on disconnect/delete and cancel both setup and rumble timers before slot reuse.
- Targeted Xtensa object compiles succeeded for modified parser and device C files. Parser object SHA256 `dbae04c1d76a041b15d8f1b73f80bd91a92f261d60e948be21dc6407f023eb8d`; device object SHA256 `2f122e950f50c7d8be4ecf6075a6407081125ac2a6113507bd1235eb16c69575`.
- Not yet unit/simulator-tested, linked into firmware, flashed or physically accepted. Current firmware remains gb7-putt-hold, both seats empty. Next: temporary archive replacement, complete GameBridge link, deterministic protocol/lifecycle checks, rollback preflight.
