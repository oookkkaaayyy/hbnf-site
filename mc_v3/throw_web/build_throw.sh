#!/bin/bash
# Build the self-contained throw page: bash build_throw.sh <src dir with index.html analyzer.mjs sw.js> <out dir>
# Downloads MediaPipe tasks-vision (npm) and the pose models once, so the page needs no network after its first load.
set -eu
SRC="$(cd "$1" && pwd)"; mkdir -p "$2"; OUT="$(cd "$2" && pwd)"
rm -rf "$OUT"/*; mkdir -p "$OUT/vendor/wasm"
TMP=$(mktemp -d); cd "$TMP"
npm pack @mediapipe/tasks-vision --silent >/dev/null
tar xzf mediapipe-tasks-vision-*.tgz
cp package/vision_bundle.mjs "$OUT/vendor/"
cp package/wasm/* "$OUT/vendor/wasm/"
MPV=$(node -p "require('./package/package.json').version")
curl -fsSL -o "$OUT/vendor/pose_landmarker_full.task" "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task"
# Heavy model (30 MB) is NOT shipped: paired test on 64 clips showed it shifts arm_elev and breaks hip_open ranges built on the full model. index.html still loads heavy parts if present.
cp "$SRC/index.html" "$SRC/analyzer.mjs" "$OUT/"
node - "$OUT" "$SRC/sw.js" "$MPV" <<'EOS'
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const [out, swSrc, mpv] = process.argv.slice(2);
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else files.push(path.relative(out, p)); } })(out);
files.sort();
const h = crypto.createHash("sha256");
for (const f of files) { h.update(f); h.update(fs.readFileSync(path.join(out, f))); }
h.update(fs.readFileSync(swSrc));
const version = "throw-" + h.digest("hex").slice(0, 12);
fs.writeFileSync(path.join(out, "sw.js"), fs.readFileSync(swSrc, "utf8").replace("__VERSION__", version));
const list = ["./", "./sw.js", ...files.map((f) => "./" + f)];
fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify({ version, mediapipe: mpv, files: list }));
console.log(JSON.stringify({ version, mediapipe: mpv, files: list.length }));
EOS
du -sk "$OUT" | cut -f1 | sed 's/^/size_kb /'
for f in "$OUT"/vendor/*; do [ -f "$f" ] && [ "$(wc -c < "$f")" -ge 26214400 ] && { echo "asset over 25 MiB: $f"; exit 1; }; done
true
