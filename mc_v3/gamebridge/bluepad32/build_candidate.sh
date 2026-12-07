#!/bin/bash
# Build GameBridge with a source-built Switch parser in the installed Bluepad32 4.1.0 archive.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../../.." && pwd)"
GB="$ROOT/mc_v3/gamebridge"
A=${ARDUINO_CLI:-arduino-cli}
DATA=${ARDUINO_DIRECTORIES_DATA:-$($A config get directories.data)}
CORE="$DATA/packages/esp32-bluepad32/hardware/esp32/4.1.0"
SDK="$CORE/tools/sdk/esp32"
LIB="$SDK/lib/libbluepad32.a"
GCC="$DATA/packages/esp32/tools/xtensa-esp32-elf-gcc/esp-2021r2-patch5-8.4.0/bin/xtensa-esp32-elf-gcc"
AR="$DATA/packages/esp32/tools/xtensa-esp32-elf-gcc/esp-2021r2-patch5-8.4.0/bin/xtensa-esp32-elf-ar"
RANLIB="$DATA/packages/esp32/tools/xtensa-esp32-elf-gcc/esp-2021r2-patch5-8.4.0/bin/xtensa-esp32-elf-ranlib"
[ -x "$GCC" ] && [ -x "$AR" ] && [ -x "$RANLIB" ] && [ -f "$LIB" ] || { echo "FAIL: installed 4.1.0 compiler/core not found"; exit 2; }
TMP=$(mktemp -d)
restore() { [ ! -f "$TMP/libbluepad32.original.a" ] || cp "$TMP/libbluepad32.original.a" "$LIB"; rm -rf "$TMP"; }
trap restore EXIT INT TERM
cp "$LIB" "$TMP/libbluepad32.original.a"
ORIGINAL_SHA=$(shasum -a 256 "$TMP/libbluepad32.original.a" | awk '{print $1}')
[ "$ORIGINAL_SHA" = f78a576c0c3a9feb3f8913837a167165a83fc640cc22379785301d70659b6fd3 ] || { echo "FAIL: installed core archive identity changed"; exit 3; }
git clone --quiet --depth 1 --recurse-submodules --shallow-submodules --branch release_v3.7.0 https://github.com/ricardoquesada/bluepad32.git "$TMP/bluepad32"
git -C "$TMP/bluepad32" apply "$HERE/v3.7.0-controller-init.patch"
SRC="$TMP/bluepad32/src/components/bluepad32"
cc -std=c11 -Wall -Wextra -Werror -fsanitize=address,undefined -I "$SRC" "$HERE/tests/switch_reply_parser_test.c" -o "$TMP/switch_reply_parser_test"
"$TMP/switch_reply_parser_test"
python3 - "$SDK" "$SRC" "$TMP/includes.txt" <<'PY'
import os,sys
sdk,src,out=sys.argv[1:]
base=os.path.dirname(os.path.dirname(os.path.dirname(src)))
roots=[sdk,src,os.path.join(base,'external/btstack/src'),os.path.join(base,'external/btstack/platform/embedded')]
incs=[os.path.join(sdk,'include/bluepad32/include'),os.path.join(sdk,'include/bluepad32/include/parser'),os.path.join(sdk,'dio_qspi/include'),os.path.join(sdk,'include/newlib/platform_include'),os.path.join(sdk,'include/config'),os.path.join(sdk,'include/btstack/include')]
for tree in roots:
 for root,dirs,files in os.walk(tree):
  if any(f.endswith(('.h','.inc')) for f in files): incs.append(root)
with open(out,'w') as f:
 for item in dict.fromkeys(incs): f.write(item+'\n')
PY
INCS=(); while IFS= read -r dir; do INCS+=("-I$dir"); done < "$TMP/includes.txt"
"$GCC" -c -Os -mlongcalls -fno-jump-tables -fstrict-volatile-bitfields -std=gnu11 -DIDF_VER='"v4.4.5"' -DHAVE_CONFIG_H "${INCS[@]}" "$SRC/uni_hid_parser_switch.c" -o "$TMP/uni_hid_parser_switch.c.obj"
cp "$LIB" "$TMP/libbluepad32.candidate.a"
"$AR" r "$TMP/libbluepad32.candidate.a" "$TMP/uni_hid_parser_switch.c.obj" >/dev/null
"$RANLIB" "$TMP/libbluepad32.candidate.a"
CANDIDATE_SHA=$(shasum -a 256 "$TMP/libbluepad32.candidate.a" | awk '{print $1}')
cp "$TMP/libbluepad32.candidate.a" "$LIB"
ARDUINO_CLI="$A" ARDUINO_DIRECTORIES_DATA="$DATA" GAMEBRIDGE_EXTRA_LDFLAGS='-Wl,--wrap=uni_hid_device_disconnect -Wl,--wrap=uni_hid_device_delete -Wl,--wrap=esp_ota_mark_app_valid_cancel_rollback' bash "$GB/build.sh"
cp "$TMP/libbluepad32.original.a" "$LIB"
RESTORED_SHA=$(shasum -a 256 "$LIB" | awk '{print $1}')
[ "$RESTORED_SHA" = "$ORIGINAL_SHA" ] || { echo "FAIL: core archive restore hash mismatch"; exit 4; }
printf 'ORIGINAL_CORE_SHA=%s\nCANDIDATE_CORE_SHA=%s\nPARSER_OBJECT_SHA=' "$ORIGINAL_SHA" "$CANDIDATE_SHA"
shasum -a 256 "$TMP/uni_hid_parser_switch.c.obj" | awk '{print $1}'
shasum -a 256 "$GB/build/gamebridge_merged.bin" "$GB/build/gamebridge.ino.bin"
