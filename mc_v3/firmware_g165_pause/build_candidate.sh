#!/bin/bash
# Build Elite g165 from a copy of the locally available WLED tree.
# This script does not flash or change the source checkout. Current known source
# tree fails the hbnf_elite_slim2 IRAM link gate; see BUILD.md before rerunning.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SOURCE_ROOT="${WLED_SOURCE_ROOT:-/Users/andrew/local-roots/work/g102_s57}"
PIO="${PLATFORMIO_BIN:-/Users/andrew/pio_venv/bin/pio}"
PACKAGES="${PLATFORMIO_PACKAGES_DIR:-/tmp/hbnf-pio-packages-20261207}"
OUT="${BUILD_OUTPUT_DIR:-$(mktemp -d /tmp/hbnf-g165-build.XXXXXX)}"
[ -d "$SOURCE_ROOT" ] || { echo "Missing WLED source tree: $SOURCE_ROOT" >&2; exit 2; }
[ -x "$PIO" ] || { echo "Missing PlatformIO executable: $PIO" >&2; exit 2; }
mkdir -p "$PACKAGES" "$OUT/source"
rsync -a --exclude='.git' --exclude='.pio' --exclude='.cache' "$SOURCE_ROOT/" "$OUT/source/"
cp "$ROOT/mc_v3/firmware_g165_pause/source/g165.cpp" "$OUT/source/usermods/hbnf_foundation_v1/usermod_hbnf_foundation_v1.cpp"
cp "$ROOT/mc_v3/firmware_g165_pause/source/g164_games.h" "$OUT/source/usermods/hbnf_foundation_v1/hbnf_games.h"
python3 "$ROOT/mc_v3/firmware_g165_pause/apply_putt_wind.py" "$OUT/source/usermods/hbnf_foundation_v1/hbnf_games.h"
cp "$ROOT/mc_v3/firmware_g165_pause/source/hbnf_game_pause.h" "$OUT/source/usermods/hbnf_foundation_v1/hbnf_game_pause.h"
python3 - "$OUT/source/platformio.ini" "$OUT/build-cache" <<'PY'
from pathlib import Path
import sys
p=Path(sys.argv[1]); s=p.read_text()
import re
s,n=re.subn(r'^build_cache_dir\s*=.*$', 'build_cache_dir = '+sys.argv[2], s, count=1, flags=re.M)
if n != 1: raise SystemExit('expected one build_cache_dir in platformio.ini')
p.write_text(s)
PY
printf 'Source tree: %s\nSource HEAD: ' "$SOURCE_ROOT"
git -C "$SOURCE_ROOT" rev-parse HEAD 2>/dev/null || true
printf 'Output copy: %s\n' "$OUT"
PLATFORMIO_PACKAGES_DIR="$PACKAGES" "$PIO" run -d "$OUT/source" -e hbnf_elite_slim2
cp "$OUT/source/.pio/build/hbnf_elite_slim2/firmware.bin" "$OUT/firmware-g165.bin"
shasum -a 256 "$OUT/firmware-g165.bin"
echo "Build output preserved at $OUT"
