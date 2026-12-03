#!/bin/bash
# Rebuild cart firmware g163 from the saved copies on the Mac. Builds only, never flashes.
# Usage: bash rebuild_cart_fw.sh [output_dir]   (default ~/local-roots/work/rebuild_check)
# Needs ~/pio_venv, internet on first run, about 2 GB free. Next version: change V and TREE.
set -euo pipefail
V=g163
W=$HOME/local-roots/work
TREE=$W/layers/b160_tree_20261202.tgz
OUT=${1:-$W/rebuild_check}
[ -e "$OUT/g102_s57" ] && { echo "$OUT/g102_s57 exists; pick another folder"; exit 1; }
mkdir -p "$OUT"
tar -xzf "$TREE" -C "$OUT"
cd "$OUT/g102_s57"
U=usermods/hbnf_foundation_v1
cp "$W/layers/$V.cpp" $U/usermod_hbnf_foundation_v1.cpp
cp "$W/layers/${V}_games.h" $U/hbnf_games.h
# g163: with 21 games GCC began inlining render_value into more IRAM kernels and overflowed fast memory. Keep it a call there, as in g162.
python3 - vendor/pio-libs/animartrix/ANIMartRIX.h <<'PY'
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
# Set all of these: ~/.buildcache links to the external T7 drive and fails when it is unplugged.
export PLATFORMIO_PACKAGES_DIR=/tmp/pio_pkgs PLATFORMIO_BUILD_CACHE_DIR="$OUT/cache"
"$HOME/pio_venv/bin/pio" run -e hbnf_elite_slim2
ls -l "$PWD/.pio/build/hbnf_elite_slim2/firmware.bin" "$W/layers/fw_$V.bin"
