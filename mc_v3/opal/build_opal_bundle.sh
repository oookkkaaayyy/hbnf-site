#!/usr/bin/env bash
# Phase 2 of the Mac/Opal dependency removal (2026-12-18): builds the Opal's own content bundle and
# publishes it to the public relay (pure HTTPS, no SSH, no live Opal contact). The Opal pulls this bundle
# itself on its own cron (see opal_pull.sh) instead of the Mac SSH-pushing it. Callable from the Mac
# (mc_v3/publish.sh) or from CI (.github/workflows/mc-relay-publish.yml) -- same output either way.
#
# Usage: build_opal_bundle.sh <extracted-mc_v3-dir> <commit-sha>
# Needs env: KEY (relay key), H (relay base URL, e.g. https://control.hbnightflyers.com)
# Never touches the Opal. Never does RSEC substitution -- the Opal does that locally from its own
# already-deployed messages.html, which is the one thing that must never leave the device.
set -euo pipefail
SRC_MC="${1:?extracted mc_v3 dir}"; SHA="${2:?commit sha}"
KEY="${KEY:?set KEY}"; H="${H:?set H}"
S="$SRC_MC/site"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
B="$T/bundle"; mkdir -p "$B"

# Same tree the Mac has pushed to the Opal all along, minus the one exclusion publish.sh already makes.
cp -a "$S/." "$B/"
rm -f "$B/admin/index.html"
cp "$SRC_MC/opal/hbnf_stats_snapshot.lua" "$B/opal_stats_snapshot.lua"

(cd "$B" && find . -type f | sort | xargs shasum -a 256) > "$T/manifest.sha256"
tar czf "$T/bundle.tgz" -C "$B" .
echo -n "$SHA" > "$T/sha"

# The Opal's own network path (confirmed 2026-12-19 against the real device) mangles binary HTTPS
# responses -- something in its path replaces any non-UTF-8 byte with the UTF-8 replacement character,
# so a raw .tgz download arrives corrupted (gzip "invalid magic") even though curl reports success and
# the right byte count; plain ASCII text comes through intact. Publishing a base64 copy alongside the
# raw one lets opal_pull.sh fetch text and decode locally -- the raw files stay for the Mac/CI, which
# don't hit this.
base64 < "$T/bundle.tgz" > "$T/bundle.tgz.b64"

put(){ code=$(curl -s -m60 -o /dev/null -w "%{http_code}" -X POST -H "X-K: $KEY" --data-binary @"$2" "$H/admin/put?p=$1"); echo "$code $1"; [ "$code" = 200 ] || exit 1; }
put /opal/bundle.tgz "$T/bundle.tgz"
put /opal/bundle.tgz.b64 "$T/bundle.tgz.b64"
put /opal/manifest.sha256 "$T/manifest.sha256"
put /opal/sha "$T/sha"
echo "OPAL_BUNDLE_PUBLISHED $SHA ($(wc -c < "$T/bundle.tgz") bytes, b64 $(wc -c < "$T/bundle.tgz.b64") bytes)"
