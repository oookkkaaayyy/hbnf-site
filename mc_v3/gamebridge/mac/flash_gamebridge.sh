#!/bin/bash
# Flash and set up the HBNF GameBridge (ELEGOO ESP32 board on USB-C). Runs on Andrew's Mac.
# One step: plug the board into the Mac, run this (the watcher runs it automatically).
# Usage: flash_gamebridge.sh [serial port]   (no port: finds the ESP32 among the USB serial ports)
# Wi-Fi password: read at flash time from the Opal (if reachable), else from the Mac's own Mission Control
# bundle, else the Mac keychain. It is passed to the board over USB and never written to the repo or a log.
set -uo pipefail
G="$HOME/local-roots/work/gamebridge"; BIN="$G/gamebridge_merged.bin"; SUM=01f573c1fe971bfc1e02b5c0c7319e3daa31486bbcdb11ad95bdf88421201e7b
cd "$G" || exit 1
echo "$SUM  $BIN" | shasum -a 256 -c >/dev/null || { echo "FAIL: firmware image checksum"; exit 1; }
# Python: the Mac's existing PlatformIO environment (~/pio_venv: Python 3.9 with pyserial). No new venv, nothing installed.
# esptool 4.8.1 + intelhex ride along as pure-Python source in esptool_vendor (PlatformIO's own esptool package lives
# on the T7 drive, which is often unplugged).
PY=""; for c in "$HOME/pio_venv/bin/python" "$(dirname "$(command -v pio 2>/dev/null || echo /x/x)")/python" "$HOME/.platformio/penv/bin/python"; do
  [ -x "$c" ] && "$c" -c "import serial" 2>/dev/null && { PY="$c"; break; }; done
[ -n "$PY" ] || { echo "FAIL: PlatformIO Python with pyserial not found"; exit 1; }
export PYTHONPATH="$G/esptool_vendor"; ET=("$PY" -m esptool)
"${ET[@]}" version >/dev/null 2>&1 || { echo "FAIL: esptool does not run under $PY"; exit 1; }
# port: the one that answers as an ESP32
PORT="${1:-}"
if [ -z "$PORT" ]; then
  for p in /dev/cu.usbserial* /dev/cu.wchusbserial* /dev/cu.SLAB_USBtoUART* /dev/cu.usbmodem*; do
    [ -e "$p" ] || continue
    if "${ET[@]}" --chip esp32 --port "$p" --baud 115200 --before default_reset --after hard_reset chip_id 2>&1 | grep -q "Chip is ESP32"; then PORT="$p"; break; fi
  done
fi
[ -n "$PORT" ] || { echo "NO_BOARD: no ESP32 found on USB"; exit 3; }
echo "board on $PORT"
# credentials
SSID="HBNF-Cart"; PSK=""
O=(ssh -i "$HOME/local-roots/work/opal_patch/keys/opal_id" -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedAlgorithms=+ssh-rsa -o StrictHostKeyChecking=no -o ConnectTimeout=5 root@192.168.77.1)
PSK=$("${O[@]}" "i=\$(uci show wireless | grep \"ssid='$SSID'\" | head -1 | cut -d. -f2); [ -n \"\$i\" ] && uci get wireless.\$i.key" 2>/dev/null || true); SRC=opal
if [ -z "$PSK" ]; then
  T=$(ls -t "$HOME"/local-roots/work/_mc/mc_src_*.tgz 2>/dev/null | head -1)
  [ -n "$T" ] && PSK=$(tar xzOf "$T" mc_v3/site/index.html 2>/dev/null | grep -oE "WIFI:T:WPA;S:$SSID;P:[^;]+" | head -1 | sed 's/.*;P://'); SRC=mac_bundle
fi
[ -n "$PSK" ] || { PSK=$(security find-generic-password -D "AirPort network password" -a "$SSID" -w 2>/dev/null || true); SRC=keychain; }
[ -n "$PSK" ] || { echo "FAIL: cart Wi-Fi password not found"; exit 4; }
echo "Wi-Fi password source: $SRC"
# update key (for future over-the-air updates), kept on the Mac only
K="$G/.otakey"; [ -s "$K" ] || { (umask 077; openssl rand -hex 16 > "$K"); }; KEY=$(cat "$K")
# flash: first time erases the whole chip (clears the factory sketch and old pairings)
MAC=$("${ET[@]}" --chip esp32 --port "$PORT" read_mac 2>&1 | tee "$G/esptool_last.log" | awk '/^MAC:/{print $2; exit}')
[ -n "$MAC" ] || { grep -q "Failed to connect" "$G/esptool_last.log" && { echo "NEED_BOOT_BUTTON"; exit 8; }; echo "FAIL: board did not answer"; exit 6; }
MARK="$G/.flashed_${MAC//:/}"
if [ ! -e "$MARK" ]; then "${ET[@]}" --chip esp32 --port "$PORT" --baud 460800 erase_flash || { echo "FAIL: erase"; exit 5; }; fi
"${ET[@]}" --chip esp32 --port "$PORT" --baud 460800 --before default_reset --after hard_reset write_flash -z --flash_mode dio --flash_freq keep --flash_size 4MB 0x0 "$BIN" 2>&1 | tee "$G/esptool_last.log"; [ "${PIPESTATUS[0]}" = 0 ] || { grep -q "Failed to connect" "$G/esptool_last.log" && { echo "NEED_BOOT_BUTTON"; exit 8; }; echo "FAIL: write"; exit 6; }
touch "$MARK"
GB_SSID="$SSID" GB_PSK="$PSK" GB_KEY="$KEY" "$PY" "$G/provision.py" "$PORT" || exit 7
echo "FLASHED gb2 board $MAC"
