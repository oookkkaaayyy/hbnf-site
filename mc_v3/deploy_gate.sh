#!/usr/bin/env bash
# Mission Control deploy gate. Run this BEFORE writing the Mac agent deploy script; it exits non-zero (blocking the deploy) when the
# layout guard fails, when a secret placeholder was replaced in the repo, or when asset ?v= values disagree.
# Then publish with mc_v3/publish.sh (relay and Opal in one step).
# Usage: mc_v3/deploy_gate.sh [version]   (version = the new asset ?v= number, e.g. 68)
set -euo pipefail
cd "$(dirname "$0")/.."
VER="${1:-}"
echo "== layout guard (Mission Control, full device matrix) =="
node scripts/layout_guard/guard.mjs --site mc --full --max-shots 40
echo "== player icons carry tag numbers =="
node scripts/test-avatar-tags.mjs
echo "== live home map and menu =="
NODE_USE_ENV_PROXY=1 node scripts/test-live-map.mjs
echo "== asset versions =="
vs=$(grep -rhoE '(family|arcade|dash)\.css\?v=[0-9]+|(cart|controls|dash|sheet|arcade|fit)\.js\?v=[0-9]+' mc_v3/site --include=*.html --exclude-dir=admin | grep -oE '[0-9]+$' | sort -u)
echo "versions in html: $vs"
[ "$(echo "$vs" | wc -l)" -eq 1 ] || { echo "FAIL: mixed asset versions"; exit 1; }
[ -z "$VER" ] || [ "$vs" = "$VER" ] || { echo "FAIL: html uses v=$vs, expected v=$VER"; exit 1; }
echo "== secrets =="
grep -q '__RSEC__' mc_v3/site/index.html || { echo "FAIL: index.html lost its __RSEC__ placeholder (a real secret may be committed)"; exit 1; }
echo "GATE PASSED"
