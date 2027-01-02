#!/bin/bash
# Steadier-window variants measured on the coach poses. Read-only on Drive inputs. Analysis only, never deploys. Gates PROPOSED by Claude.
set -eu
OUT="$1"; mkdir -p "$OUT"
E="gdrive:MacBridgeArtifacts/expert-corpus"
T="${RUNNER_TEMP:-/tmp}/pr"; mkdir -p "$T/hi" "$T/scan" "$T/cv"
rclone copy "$E/hi_lm" "$T/hi"; rclone copy "$E/scan_lm" "$T/scan"
echo "npz hi: $(ls "$T/hi" | wc -l) scan: $(ls "$T/scan" | wc -l)"
python -I analysis_jobs/page_ranges_conv.py "$T/cv" "$T/hi" "$T/scan"
node analysis_jobs/page_ranges_var.mjs mc_v3/throw_web/analyzer.mjs "$T/cv" "$OUT/page_variants_v1.json"
