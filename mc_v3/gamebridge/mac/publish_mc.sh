#!/bin/bash
# Publish Mission Control (relay + Opal) from the bundle Claude staged, with the repo's own publish.sh.
# Needs MC_TGZ and MC_SHA (from publish_ready). The deploy gate already passed on that commit.
set -euo pipefail
: "${MC_TGZ:?}" "${MC_SHA:?}"
echo "${MC_TGZ_SUM:?}  $MC_TGZ" | shasum -a 256 -c
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
tar xzf "$MC_TGZ" -C "$T" mc_v3/publish.sh
bash "$T/mc_v3/publish.sh" "$MC_TGZ" "$MC_SHA"
