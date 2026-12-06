# GameBridge (cart controllers)

Two Bluetooth controllers (MOVONE Switch-style pair) play the cart games. They pair to an ELEGOO ESP-WROOM-32 board in the cart box.
The board joins HBNF-Cart at 192.168.77.30 and sends each player's input to the Elite game endpoint (192.168.77.10 /hbnf/g)
under two fixed client ids, 770301 and 770302. Mission Control's arcade launch pop shows a Controllers row
(2 players, Solo or Vs CPU) while the board reports a connected controller; it opens the game under those ids.

- `gamebridge/gb_map.h`: controller to game input, a port of `PAD.play()` in `mc_v3/site/arcade.js` (same rules as a controller on a phone).
- `gamebridge/gb_seats.h` (gb2): player 1 and player 2 pinned by Bluetooth address and kept in board flash, so each controller keeps its player number whichever wakes first; a replacement controller takes an absent seat; Mission Control swap and forget update the stored addresses.
- `gamebridge/gb_logic.h`: seats (two-player: controller 1 = player 1; one-player: the lowest connected controller), A/B/Plus = ready and rematch, Home = leave the game, request queue (latest paddle value wins), status parser.
- `gamebridge/gb_net.h`: pre-opened TCP connections to the Elite (its server closes after every reply and drops idle connections at 3 s; Bluetooth forces Wi-Fi modem sleep, so inputs never wait for a handshake).
- `gamebridge/gamebridge.ino`: Bluepad32, Wi-Fi (static 192.168.77.30), status page `GET /s` (CORS), `GET /swap`, `GET /buzz?p=1|2` (test vibration on one controller), `POST /update` (OTA, basic auth gb:<key>), `POST /forget` (X-K key) and USB provisioning.
- Build: `./build.sh` (arduino-cli, core esp32-bluepad32:esp32 4.1.0, Minimal SPIFFS partitions with OTA). Output in `build/` (`gamebridge_merged.bin` at 0x0, `gamebridge.ino.bin` for OTA); the build is reproducible (same sha256 on rebuild).
- Tests: `test/run_all.sh` (JS vs C++ equivalence over 324k random frames, logic unit checks, seat-by-address checks (`seats_test.cpp`), bridge code end to end against `test/elite_sim.cjs`, which runs the cart's real game code, plus the cart request log check). `test/page_test.mjs` drives the Mission Control launch in Chromium.
- Mac: `mac/flash_gamebridge.sh` (one step; runs under the Mac's existing PlatformIO Python `~/pio_venv` (3.9, pyserial) with esptool 4.8.1 and intelhex carried as pure-Python source in `mac/esptool_vendor`, no venv or install; PlatformIO's own esptool package sits on the T7 drive and is not relied on; finds the ESP32 port, reads the cart Wi-Fi password at flash time from the Opal, the Mac's Mission Control bundle or the keychain, flashes, provisions over USB), `mac/gb_watch.sh` (LaunchAgent com.hbnf.gamebridge via `mac/install_watch.sh`; survives restarts, removes itself when done: waits for the board on USB, flashes, 12 s boot test over USB, then waits until the Opal answers on the home network at 192.168.68.87, joins HBNF-Cart, publishes Mission Control and checks the board), `mac/publish_mc.sh`. Notifications on the Mac at each step, including a BOOT-button prompt if the chip will not enter download mode. Serial logs: `serial_<time>.log`.
- Secrets: none in the repo. The update key lives only on the Mac (`~/local-roots/work/gamebridge/.otakey`, mode 600) and in the board.
- OTA later: `curl -u gb:$(cat ~/local-roots/work/gamebridge/.otakey) -F firmware=@build/gamebridge.ino.bin http://192.168.77.30/update` on cart Wi-Fi.

## Vibration (gb3, 2026-12-05)
- `gamebridge/gb_rumble.h` decides rumble from the cart status already polled (p1, p2, w, l, s): start (both players), own point (sharp) and opponent point (dull) in duels (Pong, Hockey, Tron, Four; Putt in two-player), lost life (Breakout, Invaders, Frogger, Maze, Lander), Grand Prix crash (speed from 80+ km/h to 0) and lap (double pulse), result (winner triple pulse, loser long; solo games one pulse). Frequent events (dots, bricks, invader hits, hops) stay silent. One controller rumbles only for its own player.
- Mirrors the phone sound and haptics layer (FX in mc_v3/site/arcade.js). Host test: `test/rumble_test.cpp` (in run_all.sh). `GET /s` reports `rb` (pulses sent).
- Rollback: OTA `gamebridge_gb2.ino.bin` (Mac work/gamebridge).

## Install and pairing (owner steps)
- Power: Typheoniks USB pigtail red to the fused 5 V lever (after the TOBSUN 5 A fuse), black to TOBSUN output minus (free since 2026-11-15); pigtail USB end to the board's USB-C. If the lever's three slots are full (fuse lead, rim V, bar V), share one slot: pigtail red and bar UV V in one twin ferrule. Never land it on TOBSUN output plus directly (unfused).
- Mount: foam tape under the board so no pin touches metal or wire; antenna end (the end opposite the USB-C) clear of metal, the TOBSUN and wire bundles; USB-C reachable for future flashes.
- Pairing (owner-verified 2026-12-05): the MOVONE pair has NO sync button on the top edge; the earlier note saying so was wrong. Pair one controller at a time by holding HOME until the controller vibrates and its lights stop sweeping. Controller 1 settles with light 1 lit, controller 2 with lights 1 and 2. If a second controller only blinks fast and never settles, hold HOME alone (not Y plus Bluetooth) and keep the first controller on so the board assigns the free seat. Seats are pinned by Bluetooth address in board flash, so each controller keeps its number; GET /swap exchanges them and saves. Day to day a paired controller reconnects with a short press of HOME.

## Cart link via the Opal (gb4, 2026-12-05)
- The Opal Wi-Fi chip drops 2.4 GHz client-to-client traffic, so gb4 sends to 192.168.77.1:8010, which the Opal forwards to the Elite 192.168.77.10:80. Opal side: mc_v3/opal/gamebridge_link. Rollback: OTA gamebridge_gb3.ino.bin (Mac work/gamebridge).
