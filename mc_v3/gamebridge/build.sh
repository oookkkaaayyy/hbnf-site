#!/bin/bash
# Reproducible GameBridge build (Linux or Mac). Needs arduino-cli; installs the Bluepad32 core on first run.
# Output: build/gamebridge_merged.bin (flash at 0x0) and build/gamebridge.ino.bin (over-the-air update).
set -euo pipefail; cd "$(dirname "$0")"; A=${ARDUINO_CLI:-arduino-cli}
U=https://raw.githubusercontent.com/ricardoquesada/esp32-arduino-lib-builder/master/bluepad32_files/package_esp32_bluepad32_index.json
$A core list | grep -q "esp32-bluepad32:esp32 *4.1.0" || { $A config add board_manager.additional_urls $U || true; $A core update-index; $A core install esp32-bluepad32:esp32@4.1.0; }
if [ -n "${GAMEBRIDGE_EXTRA_LDFLAGS:-}" ]; then
  $A compile -b esp32-bluepad32:esp32:esp32:PartitionScheme=min_spiffs,FlashSize=4M --build-property "compiler.c.elf.extra_flags=${GAMEBRIDGE_EXTRA_LDFLAGS}" --output-dir build gamebridge
else
  $A compile -b esp32-bluepad32:esp32:esp32:PartitionScheme=min_spiffs,FlashSize=4M --output-dir build gamebridge
fi
DATA=${ARDUINO_DIRECTORIES_DATA:-$($A config get directories.data)}; P=$DATA/packages; E=$(ls -d $P/esp32-bluepad32/tools/esptool_py/*/ 2>/dev/null | tail -1 || true)esptool.py
if [ -f "$E" ]; then ESPTOOL=(python3 "$E"); else ESPTOOL=(python3 -m esptool); fi
"${ESPTOOL[@]}" --chip esp32 merge_bin -o build/gamebridge_merged.bin --flash_mode dio --flash_freq keep --flash_size 4MB \
  0x1000 build/gamebridge.ino.bootloader.bin 0x8000 build/gamebridge.ino.partitions.bin \
  0xe000 $P/esp32-bluepad32/hardware/esp32/4.1.0/tools/partitions/boot_app0.bin 0x10000 build/gamebridge.ino.bin
if [ "${KEEP_GAMEBRIDGE_BUILD:-0}" != "1" ]; then rm -f build/*.elf build/*.map; fi
rm -f build/*.bootloader.bin build/*.partitions.bin; sha256sum build/gamebridge_merged.bin build/gamebridge.ino.bin 2>/dev/null || shasum -a 256 build/*.bin
