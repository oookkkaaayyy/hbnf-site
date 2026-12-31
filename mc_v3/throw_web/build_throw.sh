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
# Heavy model is about 30 MB, over the 25 MiB Workers asset limit: ship it as 2 parts that the page joins at load.
curl -fsSL -o "$TMP/heavy.task" "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_heavy/float16/latest/pose_landmarker_heavy.task"
node -e 'const fs=require("fs");const b=fs.readFileSync(process.argv[1]);const n=Math.ceil(b.length/16000000);if(n>8)process.exit(1);for(let i=0;i<n;i++)fs.writeFileSync(process.argv[2]+".part"+(i+1),b.subarray(i*16000000,(i+1)*16000000));' "$TMP/heavy.task" "$OUT/vendor/pose_landmarker_heavy.task"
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
