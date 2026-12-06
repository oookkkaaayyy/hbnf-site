#!/usr/bin/env bash
# Mission Control deploy gate. Run this BEFORE writing the Mac agent deploy script; it exits non-zero (blocking the deploy) when the
# layout guard fails, when a secret placeholder was replaced in the repo, or when asset ?v= values disagree.
# Then publish with mc_v3/publish.sh (relay and Opal in one step).
# Usage: mc_v3/deploy_gate.sh [version]   (version = the new asset ?v= number, e.g. 68)
set -euo pipefail
cd "$(dirname "$0")/.."
# Narrow release gate for owner-approved Job 4 only. The default full gate
# below is unchanged. Compare candidate against its actual PR base, and
# independently ensure that the PR base has the installed application files.
if [ "${1:-}" = "--job4" ]; then
  BASE=5258e81f30fa15623ea91966119d5b539dd5dbc1
  PRBASE=67cc27573f2c88357fc583da09dda892afeae68f
  git cat-file -e "$BASE^{commit}"
  git cat-file -e "$PRBASE^{commit}" 2>/dev/null || git fetch --depth=1 origin "$PRBASE"
  git diff --quiet "$BASE" "$PRBASE" -- mc_v3 scripts || { echo "FAIL: PR base application differs from installed baseline"; exit 1; }
  git diff --quiet && git diff --cached --quiet || { echo "FAIL: tracked working tree differs from release commit"; exit 1; }
  CHANGES=$(git diff --name-only "$PRBASE" HEAD)
  [ -n "$CHANGES" ]
  while IFS= read -r f; do
    case "$f" in
      PROJECT_MEMORY/*|mc_v3/site/cartguide.js|mc_v3/site/index.html|mc_v3/site/play/index.html|mc_v3/opal/hbnf-arcade-host.conf|mc_v3/deploy_gate.sh|mc_v3/release_job4.sh|mc_v3/tests/cart_job4_smoke.mjs|scripts/layout_guard/sites.mjs) ;;
      *) echo "FAIL: out-of-scope Job 4 change: $f"; exit 1 ;;
    esac
  done <<< "$CHANGES"
  grep -q 'cartguide.js?v=140' mc_v3/site/index.html
  grep -q 'cartguide.js?v=140' mc_v3/site/play/index.html
  grep -q '__RSEC__' mc_v3/site/index.html
  node --check mc_v3/site/cartguide.js
  node --check mc_v3/tests/cart_job4_smoke.mjs
  bash -n mc_v3/release_job4.sh
  echo "== Job 4 arcade-host behavior, mocked devices =="
  node mc_v3/tests/cart_job4_smoke.mjs
  echo "== Job 4 both help surfaces, full device matrix =="
  GUARD_OFFLINE=1 node scripts/layout_guard/guard.mjs --site mc --page arcade-cartguide,dashboard-cartguide --full --max-shots 20 --no-cache
  echo "JOB4 GATE PASSED $(git rev-parse HEAD)"
  exit 0
fi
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
