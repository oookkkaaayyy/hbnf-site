#!/bin/bash
# Build the self-contained throw page: bash build_throw.sh <src dir with index.html analyzer.mjs sw.js> <out dir>
# Downloads MediaPipe tasks-vision (npm) and the pose model once, so the page needs no network after its first load.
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
# Heavy model (about 30 MB) is over the 25 MiB Workers asset limit, so it ships as two parts joined in the page at run time.
curl -fsSL -o heavy.task "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_heavy/float16/latest/pose_landmarker_heavy.task"
split -b 16777216 -d -a 1 heavy.task "$OUT/vendor/pose_heavy.part"
HP=$(ls "$OUT"/vendor/pose_heavy.part* | wc -l); HB=$(wc -c < heavy.task | tr -d " ")
echo "{\"parts\":$HP,\"bytes\":$HB}" > "$OUT/vendor/pose_heavy.json"
for f in "$OUT"/vendor/* "$OUT"/vendor/wasm/*; do [ -f "$f" ] && [ "$(wc -c < "$f" | tr -d " ")" -gt 26214400 ] && { echo "asset over 25 MiB: $f"; exit 1; }; done
for f in index.html analyzer.mjs smooth.mjs feedback.mjs drive.mjs cues.json privacy.html share.mjs; do cp "$SRC/$f" "$OUT/"; done
[ -d "$SRC/fonts" ] && { mkdir -p "$OUT/fonts"; cp "$SRC"/fonts/*.woff2 "$OUT/fonts/"; }
node - "$OUT" "$SRC/sw.js" "$MPV" <<'EOF'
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
EOF
du -sk "$OUT" | cut -f1 | sed 's/^/size_kb /'
