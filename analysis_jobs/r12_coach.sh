#!/bin/bash
# R12 coach ranges: new candidate definitions measured on the coach video landmarks stored on Drive (hi_lm, scan_lm). Read-only, results are small json. Gates PROPOSED by Claude.
set -eu
OUT="$1"; mkdir -p "$OUT"
E="gdrive:MacBridgeArtifacts/expert-corpus"
T="${RUNNER_TEMP:-/tmp}/coach"; mkdir -p "$T/hi" "$T/scan"
rclone copyto "$E/code/stages__s345.py" "$T/s345.py"
rclone copy "$E/hi_lm" "$T/hi"; rclone copy "$E/scan_lm" "$T/scan"
rclone copyto "$E/analysis/events_measures_v4.json" "$T/ref.json" || true
[ -s "$T/s345.py" ] || { echo "missing s345.py"; exit 1; }
echo "hi_lm files: $(ls "$T/hi" | wc -l), scan_lm files: $(ls "$T/scan" | wc -l)"
python -I analysis_jobs/r12_coach.py "hi=$T/hi,scan=$T/scan" "$OUT/coach.json" "$T/s345.py" "$T/ref.json" | tee "$OUT/coach_tail.log"
