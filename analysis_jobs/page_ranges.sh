#!/bin/bash
# Page-exact coach ranges and release-frame stability for every measure the phone page computes. Read-only on Drive inputs. Analysis only, never deploys. Gates PROPOSED by Claude.
set -eu
OUT="$1"; mkdir -p "$OUT"
E="gdrive:MacBridgeArtifacts/expert-corpus"
T="${RUNNER_TEMP:-/tmp}/pr"; mkdir -p "$T/hi" "$T/scan" "$T/cv"
rclone copy "$E/hi_lm" "$T/hi"; rclone copy "$E/scan_lm" "$T/scan"
echo "npz hi: $(ls "$T/hi" | wc -l) scan: $(ls "$T/scan" | wc -l)"
python -I analysis_jobs/page_ranges_conv.py "$T/cv" "$T/hi" "$T/scan"
node analysis_jobs/page_ranges_all.mjs mc_v3/throw_web/analyzer.mjs "$T/cv" "$OUT/page_exact_coach_ranges_v1.json"
