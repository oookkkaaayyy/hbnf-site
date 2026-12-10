#!/bin/bash
# Build Elite g165 (pause candidate) from a FRESH extraction of the known frozen
# WLED base, not the live dev checkout at g102_s57 (that path drifts - it is why
# this previously failed the IRAM link gate; see BUILD.md 2026-12-10 for the
# recovery). This script does not flash or change any source checkout.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
FROZEN_TGZ="${WLED_FROZEN_TGZ:-/Users/andrew/local-roots/work/layers/b160_tree_20261202.tgz}"
PIO="${PLATFORMIO_BIN:-/Users/andrew/pio_venv/bin/pio}"
PACKAGES="${PLATFORMIO_PACKAGES_DIR:-/tmp/hbnf-pio-packages-20261207}"
OUT="${BUILD_OUTPUT_DIR:-$(mktemp -d /tmp/hbnf-g165-build.XXXXXX)}"
[ -f "$FROZEN_TGZ" ] || { echo "Missing frozen WLED base: $FROZEN_TGZ" >&2; exit 2; }
[ -x "$PIO" ] || { echo "Missing PlatformIO executable: $PIO" >&2; exit 2; }
mkdir -p "$PACKAGES" "$OUT/source"
tar -xzf "$FROZEN_TGZ" -C "$OUT/source" --strip-components=1
cp "$ROOT/mc_v3/firmware_g165_pause/source/g165.cpp" "$OUT/source/usermods/hbnf_foundation_v1/usermod_hbnf_foundation_v1.cpp"
cp "$ROOT/mc_v3/firmware_g165_pause/source/g164_games.h" "$OUT/source/usermods/hbnf_foundation_v1/hbnf_games.h"
cp "$ROOT/mc_v3/firmware_g165_pause/source/hbnf_game_pause.h" "$OUT/source/usermods/hbnf_foundation_v1/hbnf_game_pause.h"
# g163+ IRAM fix (same as build_g164.sh): with 21 games GCC began inlining
# render_value into more IRAM kernels and overflowed fast memory. Keep it a call.
python3 - "$OUT/source/vendor/pio-libs/animartrix/ANIMartRIX.h" <<'PY'
import re,sys
p=sys.argv[1]; s=open(p).read()
for name in ('Spiralus2','Caleido3'):
    i=s.index('void %s() {'%name); m=re.compile(r'\n\s*(?:IRAM_ATTR\s+)?void \w+\(\) \{').search(s,i+10); j=m.start() if m else len(s)
    body=s[i:j]; assert 'render_value(' in body
    head=body.index('{')+1
    body=body[:head]+'\n  float (* volatile hbRV)(const render_parameters &) = render_value;'+re.sub(r'\brender_value\(',"hbRV(",body[head:])
    s=s[:i]+body+s[j:]
open(p,'w').write(s)
PY
python3 - "$OUT/source/platformio.ini" "$OUT/build-cache" <<'PY'
from pathlib import Path
import sys
p=Path(sys.argv[1]); s=p.read_text()
import re
s,n=re.subn(r'^build_cache_dir\s*=.*$', 'build_cache_dir = '+sys.argv[2], s, count=1, flags=re.M)
if n != 1: raise SystemExit('expected one build_cache_dir in platformio.ini')
p.write_text(s)
PY
printf 'Frozen base: %s\nOutput copy: %s\n' "$FROZEN_TGZ" "$OUT"
PLATFORMIO_PACKAGES_DIR="$PACKAGES" "$PIO" run -d "$OUT/source" -e hbnf_elite_slim2
cp "$OUT/source/.pio/build/hbnf_elite_slim2/firmware.bin" "$OUT/firmware-g165.bin"
shasum -a 256 "$OUT/firmware-g165.bin"
echo "Build output preserved at $OUT"
