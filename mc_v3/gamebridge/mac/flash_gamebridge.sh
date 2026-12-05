#!/bin/bash
# Flash and set up the HBNF GameBridge (ELEGOO ESP32 board on USB-C). Runs on Andrew's Mac.
# Usage: flash_gamebridge.sh [serial port]   (no port: finds the ESP32 among the USB serial ports)
# Wi-Fi password: read at flash time from the Opal (if reachable), else from the Mac's own Mission Control
# bundle, else the Mac keychain. It is passed to the board over USB and never written to the repo or a log.
set -uo pipefail
G="$HOME/local-roots/work/gamebridge"; BIN="$G/gamebridge_gb1_merged.bin"; SUM=b097e8b4d1b89ebfe10685c85960439b5c60f1adf6d084c5f8622354ac28ef45
cd "$G" || exit 1
echo "$SUM  $BIN" | shasum -a 256 -c >/dev/null || { echo "FAIL: firmware image checksum"; exit 1; }
# esptool (with pyserial) in a private venv
if [ ! -x "$G/venv/bin/esptool.py" ]; then python3 -m venv "$G/venv" && "$G/venv/bin/pip" -q install esptool==4.8.1 || { echo "FAIL: esptool install"; exit 1; }; fi
PY="$G/venv/bin/python"; ET=("$PY" -m esptool)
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
echo "FLASHED gb1 board $MAC"
