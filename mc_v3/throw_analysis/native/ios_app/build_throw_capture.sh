#!/bin/bash
# Local Mac compile-only smoke, no signing, install, network, or deletion.
# Mirrors mc_v3/iphone_live_preview/native/tools/build_apple_preview.sh.
set -euo pipefail
cd "$(dirname "$0")"
command -v xcodebuild >/dev/null || { echo 'Apple Xcode required'; exit 2; }
ROOT="${TMPDIR:-/tmp}"
BUILD=$(mktemp -d "${ROOT%/}/hbnf-throw-capture.XXXXXX")
printf 'Build workspace: %s\n' "$BUILD"
df -h "$BUILD"
xcodebuild -project ThrowCapture.xcodeproj -scheme ThrowCapture -configuration Debug -destination 'generic/platform=iOS' -derivedDataPath "$BUILD" CODE_SIGNING_ALLOWED=NO build
printf 'Unsigned compile output: %s/Build/Products/Debug-iphoneos/ThrowCapture.app\n' "$BUILD"
