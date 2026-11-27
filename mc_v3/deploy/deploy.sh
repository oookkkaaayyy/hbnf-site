#!/usr/bin/env bash
# Deploy the Cart UI from this repo checkout to the Opal. The only supported deploy path. Never writes admin/index.html.
# Needs: Mac on HBNF-Cart Wi-Fi, clean mc_v3/site, Playwright for the gate. Usage: mc_v3/deploy/deploy.sh <asset-version>
# FORCE=1 overwrites even when the Opal differs from the last deployed commit.
set -euo pipefail
cd "$(dirname "$0")/../.."
VER="${1:?asset version required}"
W="$HOME/local-roots/work"; K="$W/opal_patch/keys/opal_id"
S=(ssh -i "$K" -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedAlgorithms=+ssh-rsa -o StrictHostKeyChecking=no -o ConnectTimeout=10 root@192.168.77.1)
"${S[@]}" true || { echo "OPAL_UNREACHABLE: join the HBNF-Cart Wi-Fi first"; exit 1; }
[ -z "$(git status --porcelain mc_v3/site)" ] || { echo "FAIL: uncommitted changes in mc_v3/site"; exit 1; }
bash mc_v3/deploy_gate.sh "$VER"
# refuse to overwrite edits made on the Opal since the last deploy (b3ee667 = the 2026-11-26 production sync)
LAST=$("${S[@]}" 'cat /root/mc_repo_sha 2>/dev/null || true'); LAST="${LAST:-b3ee6673a94b8114edf3a32792c3430b432b2c47}"
scripts/mc/drift_check.sh "$LAST" || [ "${FORCE:-0}" = 1 ] || { echo "FAIL: Opal differs from $LAST; copy those edits into the repo first"; exit 1; }
B="$W/_mc/opal_backup_pre_v$VER.tgz"; [ ! -e "$B" ] || B="${B%.tgz}_$(date +%Y%m%d%H%M%S).tgz"
"${S[@]}" "tar czf - -C /www mission-control-local" > "$B"; tar tzf "$B" >/dev/null; echo "backup $B"
RS=$("${S[@]}" "grep -o 'RSEC=\"[^\"]*\"' /www/mission-control-local/messages.html | head -1" | sed 's/RSEC="//;s/"//')
[ -n "$RS" ] && [ "$RS" != "__RSEC__" ] || { echo NO_RSEC; exit 1; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
git archive HEAD mc_v3/site | tar xf - -C "$T"
rm -f "$T/mc_v3/site/admin/index.html"
grep -rl __RSEC__ "$T/mc_v3/site" | while IFS= read -r f; do RS="$RS" perl -pi -e 's/__RSEC__/$ENV{RS}/g' "$f"; done
COPYFILE_DISABLE=1 tar czf - -C "$T/mc_v3/site" . | "${S[@]}" "tar xzf - -C /www/mission-control-local"
# tar keeps the sender's uid; return the deployed files to root
(cd "$T/mc_v3/site" && find . ! -path ./admin/index.html) | "${S[@]}" 'cd /www/mission-control-local && while read f; do chown 0:0 "$f"; done'
git rev-parse HEAD | "${S[@]}" 'cat > /root/mc_repo_sha'
scripts/mc/drift_check.sh HEAD
echo "DEPLOYED v$VER. Rollback: cat $B | ssh (same options) root@192.168.77.1 'tar xzf - -C /www'"
