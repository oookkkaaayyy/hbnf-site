# GameBridge r3 single-player seat routing

Source checkpoint base: `252c445`, with r3 source modifications in this commit. Change: for one-player sessions, input from either connected GameBridge seat routes to player one; two-player seat routing stays unchanged. Firmware identity: `gb8-bp32-rbguard-r3`.

Build using the existing pinned Arduino CLI `/Users/andrew/local-roots/work/gbbuf/toolchain/bin/arduino-cli` and config `/Users/andrew/local-roots/work/gbbuf/toolchain/data/arduino-cli.yaml`:

```sh
ARDUINO_CONFIG_FILE=/Users/andrew/local-roots/work/gbbuf/toolchain/data/arduino-cli.yaml \
ARDUINO_CLI=/Users/andrew/local-roots/work/gbbuf/toolchain/bin/arduino-cli \
ARDUINO_DIRECTORIES_DATA=/Users/andrew/local-roots/work/gbbuf/toolchain/data \
bash mc_v3/gamebridge/build.sh
```

Pinned core: `esp32-bluepad32:esp32 4.1.0`. Targeted tests:

```sh
g++ -O1 -std=c++17 -o /tmp/cart_logic_solo_20261207 mc_v3/gamebridge/test/logic_test.cpp && /tmp/cart_logic_solo_20261207
g++ -O1 -std=c++17 -o /tmp/cart_menu_test_20261207 mc_v3/gamebridge/test/menu_test.cpp && /tmp/cart_menu_test_20261207
```

Install `gamebridge.ino.bin` to the alternate OTA slot using the authenticated GameBridge endpoint. NVS is untouched. Keep the current r2 image and stable-seq image in this folder for rollback. Verify `/s` reports r3 and retained IDs before physical acceptance.
