#!/bin/bash
# R12 stage 1 on GitHub: full vs heavy pose stability for elbow, chest path, shoulder/hip opening, wrist. Reads Drive with a READ-ONLY rclone remote named gdrive. Same logic as the Mac task. Gates are PROPOSED by Claude.
set -eu
OUT="$1"; mkdir -p "$OUT"
E="gdrive:MacBridgeArtifacts/expert-corpus"
CL="gdrive,root_folder_id=17MzOKqHUMVbHznpNiNzf3Nzl6YQl694b:"
T="${RUNNER_TEMP:-/tmp}/r12"; mkdir -p "$T/clips" "$T/models" "$T/npz"
rclone copyto "$E/code/stages__s345.py" "$T/s345.py"; rclone copyto "$E/code/measure_v3.py" "$T/measure_v3.py"; rclone copyto "$E/code/r12_stab.py" "$T/stab.py"
for f in s345.py measure_v3.py stab.py; do [ -s "$T/$f" ] || { echo "missing $f"; exit 1; }; done
curl -fsSL -o "$T/models/heavy.task" "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_heavy/float16/latest/pose_landmarker_heavy.task"
curl -fsSL -o "$T/models/full.task" "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task"
for n in $(rclone lsf "$CL" --files-only | grep -i '\.mp4$' | sort | awk 'NR%4==1' | head -n 64); do rclone copy "$CL" "$T/clips" --include "$n"; done
rclone copyto "$E/code/r12_ext.py" "$T/ext.py"; [ -s "$T/ext.py" ] || { echo "missing ext.py"; exit 1; }
python "$T/ext.py" "$T" > "$T/ext.log" 2>&1
python -I "$T/stab.py" "$T/npz" "$OUT/stability_heavy_r1_gha.json" "$T/s345.py" "$T/measure_v3.py" > "$T/stab.log" 2>&1
tail -n 3 "$T/ext.log" | cut -c1-300 > "$OUT/ext_tail.txt"; python - "$OUT" <<'PY'
import json,sys; json.dump({"ext_tail":open(sys.argv[1]+"/ext_tail.txt").read()}, open(sys.argv[1]+"/ext_tail.json","w"))
PY
