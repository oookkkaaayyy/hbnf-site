# GameBridge (cart controllers)

Two Bluetooth controllers (MOVONE Switch-style pair) play the cart games. They pair to an ELEGOO ESP-WROOM-32 board in the cart box.
The board joins HBNF-Cart at 192.168.77.30 and sends each player's input to the Elite game endpoint (192.168.77.10 /hbnf/g)
under two fixed client ids, 770301 and 770302. Mission Control's arcade launch pop shows a Controllers row
(2 players, Solo or Vs CPU) while the board reports a connected controller; it opens the game under those ids.

- `gamebridge/gb_map.h`: controller to game input, a port of `PAD.play()` in `mc_v3/site/arcade.js` (same rules as a controller on a phone).
- `gamebridge/gb_logic.h`: seats (two-player: controller 1 = player 1; one-player: the lowest connected controller), A/B/Plus = ready and rematch, Home = leave the game, request queue (latest paddle value wins), status parser.
- `gamebridge/gb_net.h`: pre-opened TCP connections to the Elite (its server closes after every reply and drops idle connections at 3 s; Bluetooth forces Wi-Fi modem sleep, so inputs never wait for a handshake).
- `gamebridge/gamebridge.ino`: Bluepad32, Wi-Fi (static 192.168.77.30), status page `GET /s` (CORS), `GET /swap`, `POST /update` (OTA, basic auth gb:<key>), `POST /forget` (X-K key) and USB provisioning.
- Build: `./build.sh` (arduino-cli, core esp32-bluepad32:esp32 4.1.0, Minimal SPIFFS partitions with OTA). Output in `build/`.
- Tests: `test/run_all.sh` (JS vs C++ equivalence over 324k random frames, logic unit checks, bridge code end to end against `test/elite_sim.cjs`, which runs the cart's real game code, plus the cart request log check). `test/page_test.mjs` drives the Mission Control launch in Chromium.
- Mac: `mac/flash_gamebridge.sh` (esptool in a private venv, finds the ESP32 port, reads the cart Wi-Fi password at flash time from the Opal, the Mac's Mission Control bundle or the keychain, flashes, provisions over USB), `mac/gb_watch.sh` (LaunchAgent com.hbnf.gamebridge via `mac/install_watch.sh`; survives restarts, removes itself when done: waits for the board on USB, flashes, 12 s boot test over USB, then waits until the Opal answers on the home network at 192.168.68.87, joins HBNF-Cart, publishes Mission Control and checks the board), `mac/publish_mc.sh`. Notifications on the Mac at each step, including a BOOT-button prompt if the chip will not enter download mode. Serial logs: `serial_<time>.log`.
- Secrets: none in the repo. The update key lives only on the Mac (`~/local-roots/work/gamebridge/.otakey`, mode 600) and in the board.
- OTA later: `curl -u gb:$(cat ~/local-roots/work/gamebridge/.otakey) -F firmware=@build/gamebridge.ino.bin http://192.168.77.30/update` on cart Wi-Fi.
