#!/bin/bash
# Local Mac compile-only smoke, no signing, install, network, or deletion.
set -euo pipefail
cd "$(dirname "$0")/.."
command -v xcodebuild >/dev/null || { echo 'Apple Xcode required'; exit 2; }
ROOT="${TMPDIR:-/tmp}"
BUILD=$(mktemp -d "${ROOT%/}/hbnf-phone-live.XXXXXX")
printf 'Build workspace: %s\n' "$BUILD"
df -h "$BUILD"
xcodebuild -project iOS/PhoneLive.xcodeproj -scheme PhoneLive -configuration Debug -destination 'generic/platform=iOS' -derivedDataPath "$BUILD" CODE_SIGNING_ALLOWED=NO build
printf 'Unsigned compile output: %s/Build/Products/Debug-iphoneos/PhoneLive.app\n' "$BUILD"
