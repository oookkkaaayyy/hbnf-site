# GameBridge both-seat menu-navigation candidate

Source commit: `3d1a98f` (GameBridge menu now tracks D-pad/A/Home edges independently for seats 1 and 2).

OTA image: `gamebridge.ino.bin`. Merged image is included for USB recovery. Rollback images: stable `gb8-bp32-seq` and the currently installed r2 image.

Build: use the existing pinned Arduino CLI at `/Users/andrew/local-roots/work/gbbuf/toolchain/bin/arduino-cli` with config `/Users/andrew/local-roots/work/gbbuf/toolchain/data/arduino-cli.yaml`; set `ARDUINO_CONFIG_FILE`, `ARDUINO_CLI`, and `ARDUINO_DIRECTORIES_DATA` to those paths, then run `bash mc_v3/gamebridge/build.sh`. Core `esp32-bluepad32:esp32` 4.1.0, 4 MB ESP32, minimal SPIFFS OTA partition. The build script's conditional compiler-flag handling is compatible with macOS Bash 3.2.

Targeted host verification: `g++ -O1 -std=c++17 -o /tmp/cart_menu_test_20261207 mc_v3/gamebridge/test/menu_test.cpp && /tmp/cart_menu_test_20261207` (PASS).

Install using authenticated multipart OTA at `http://192.168.77.30/update`; this writes the alternate OTA app slot and leaves NVS (pairings/Wi-Fi) untouched. Keep the board powered; accept only after OTA reports valid and the physical acceptance sequence passes. Rollback is automatic if health is not accepted; a single controlled reboot selects the preserved stable app slot.
