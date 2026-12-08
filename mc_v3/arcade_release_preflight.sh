#!/usr/bin/env bash
# Read-only Mac preflight for Arcade PR 737. No deploy, credentials printed, firmware, or data changes.
set -euo pipefail
REPO=oookkkaaayyy/hbnf-site
BASE=1fc65fc6c71db491305c3f5af2f92937fce11eb0
W="$HOME/local-roots/work"
command -v gh >/dev/null || { echo 'STOP: GitHub CLI unavailable'; exit 1; }
gh auth status >/dev/null 2>&1 || { echo 'STOP: GitHub authentication unavailable'; exit 1; }
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT
printf 'ARCADE RELEASE PREFLIGHT\n'
gh pr view 737 -R "$REPO" --json state,headRefOid,isDraft,mergeable
printf '\nOPAL (read-only)\n'
K="$W/opal_patch/keys/opal_id"
if [ -r "$K" ]; then
 ssh -i "$K" -o BatchMode=yes -o ConnectTimeout=5 -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedAlgorithms=+ssh-rsa root@192.168.77.1 'printf "Installed MC: "; cat /root/mc_repo_sha; cd /www/mission-control-local && sha256sum arcade.js arcade.css play/index.html; printf "Manifest: "; test -s /root/mc_manifest.sha256 && echo present' || echo 'OPAL_UNAVAILABLE'
else echo 'OPAL_KEY_UNAVAILABLE'; fi
printf '\nBASELINE CART FILES\n'
for f in arcade.js arcade.css play/index.html; do
 gh api -H 'Accept: application/vnd.github.raw+json' "repos/$REPO/contents/mc_v3/site/$f?ref=$BASE" > "$T/asset"
 printf '%s  %s\n' "$(shasum -a 256 "$T/asset" | awk '{print $1}')" "$f"
done
printf '\nPUBLIC PHONE ASSETS (public DNS, normal TLS verification)\n'
IP=$(dig @1.1.1.1 arcade.hbnightflyers.com A +short +time=3 +tries=1 | awk '/^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$/{print;exit}')
if [ -n "$IP" ]; then
 for f in / /arcade/arcade.js /arcade/arcade.css /arcade/local.js /arcade/engine.js; do
  if curl --noproxy '*' --resolve "arcade.hbnightflyers.com:443:$IP" -fsS --max-time 15 "https://arcade.hbnightflyers.com$f" -o "$T/asset"; then
   printf '%s  %s\n' "$(shasum -a 256 "$T/asset" | awk '{print $1}')" "$f"
  else printf 'UNAVAILABLE %s\n' "$f"; fi
 done
else echo 'PUBLIC_DNS_UNAVAILABLE'; fi
printf '\nEXISTING PUBLISH TOOLS (paths only)\n'
for f in "$W/hbnf-arcade/wrangler.toml" "$W/hbnf-arcade/wrangler.json" "$W/hbnf-arcade/wrangler.jsonc" "$W/agent/mac_done/pub_7451ade.sh" "$W/agent/mac_done/pub_52badf6.sh"; do
 [ ! -r "$f" ] || printf 'PRESENT %s\n' "$f"
done
if command -v wrangler >/dev/null; then echo 'WRANGLER_ON_PATH'; elif [ -x "$W/hbnf-arcade/node_modules/.bin/wrangler" ]; then echo 'WRANGLER_LOCAL'; else echo 'WRANGLER_NOT_FOUND'; fi
if [ -n "${CLOUDFLARE_API_TOKEN:-}" ]; then echo 'CLOUDFLARE_TOKEN_ENV_PRESENT'; else echo 'CLOUDFLARE_TOKEN_ENV_NOT_PRESENT'; fi
printf '\nPREFLIGHT COMPLETE. No live changes made.\n'
