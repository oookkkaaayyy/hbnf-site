#!/usr/bin/env bash
# Job 4 only; use the established publisher. No hardware commands, data writes,
# forced merge or forced overwrite. Run in the isolated checkout on the Mac.
set -Eeuo pipefail
cd "$(dirname "$0")/.."
BASE=5258e81f30fa15623ea91966119d5b539dd5dbc1
BRANCH=cart/job4-status-sheet-repair-20261206
REPO=oookkkaaayyy/hbnf-site
PR=713
HEAD=$(git rev-parse HEAD)
[ "$(git branch --show-current)" = "$BRANCH" ]
W="$HOME/local-roots/work/_mc"
[ -d "$W" ] && [ -s "$W/.rk" ]
KEY="$HOME/local-roots/work/opal_patch/keys/opal_id"
[ -r "$KEY" ]
opal(){ ssh -i "$KEY" -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedAlgorithms=+ssh-rsa -o BatchMode=yes -o ConnectTimeout=5 root@192.168.77.1 "$@"; }
OUT="$W/job4_$(date +%Y%m%d%H%M%S)"
mkdir "$OUT"
echo "JOB4_RECEIPT=$OUT"
exec > >(tee "$OUT/receipt.txt") 2>&1
export GH_PROMPT_DISABLED=1
git cat-file -e "$BASE^{commit}" 2>/dev/null || git fetch --depth=1 origin "$BASE"
echo "=== Candidate $HEAD, installed source expected $BASE ==="
bash mc_v3/deploy_gate.sh --job4
echo "=== Read-only live preflight ==="
INSTALLED=$(opal 'cat /root/mc_repo_sha')
case "$INSTALLED" in 5258e81|"$BASE") ;; *) echo "STOP: live source changed: $INSTALLED"; exit 1;; esac
opal 'cd /www/mission-control-local && test -s /root/mc_manifest.sha256 && sha256sum -c /root/mc_manifest.sha256' > "$OUT/manifest_preflight.txt" || { echo "STOP: live manifest drift; no changes made"; tail -15 "$OUT/manifest_preflight.txt"; exit 1; }
opal 'cat /etc/nginx/conf.d/hbnf-arcade-host.conf' > "$OUT/arcade-host.before.conf"
grep -Fq 'root /www/mission-control-local/play;' "$OUT/arcade-host.before.conf"
grep -Fq 'server_name arcade.hbnightflyers.com;' "$OUT/arcade-host.before.conf"
grep -Fq 'location ^~ /gb/' "$OUT/arcade-host.before.conf"
if grep -Fq 'location = /aux/json/info' "$OUT/arcade-host.before.conf"; then echo "STOP: router configuration has changed"; exit 1; fi
read_device(){
  curl --noproxy '*' -fsS --max-time 6 "$1" -o "$2" || opal "wget -qO- -T 6 '$1'" > "$2"
}
read_device http://192.168.77.10/json/state "$OUT/elite.pre.json"
read_device http://192.168.77.11/json/info "$OUT/aux.pre.json"
curl --noproxy '*' -fsS --max-time 6 -H 'Host: arcade.hbnightflyers.com' http://192.168.77.1/gb/s -o "$OUT/gb.pre.json"
node - "$OUT" <<'NODE'
const fs=require('fs'), p=process.argv[2];
for (const [file,key] of [['elite.pre.json','HBNF'],['aux.pre.json','ver'],['gb.pre.json','c']]) {
 const j=JSON.parse(fs.readFileSync(p+'/'+file)); if(j[key]==null) throw Error('Invalid live preflight '+file);
}
console.log('PASS: Elite, AUX and GameBridge read-only preflight');
NODE
archive() { git archive --format=tar "$1" mc_v3/site mc_v3/remote mc_v3/opal mc_v3/relay_stats_redirect.html | gzip > "$2"; gzip -t "$2"; }
archive "$BASE" "$OUT/baseline.tgz"
opal 'tar czf - -C /www mission-control-local' > "$OUT/opal_before.tgz"
tar tzf "$OUT/opal_before.tgz" > "$OUT/opal_before.list"
opal 'cat /root/mc_manifest.sha256' > "$OUT/mc_manifest.before"
printf '%s\n' "$INSTALLED" > "$OUT/mc_repo_sha.before"
command -v gh >/dev/null || { echo "STOP: local tests passed but GitHub CLI unavailable; send receipt to ChatGPT"; exit 1; }
gh auth status >/dev/null 2>&1 || { echo "STOP: local tests passed but GitHub CLI not authenticated"; exit 1; }
[ "$(gh pr view "$PR" -R "$REPO" --json headRefOid --jq .headRefOid)" = "$HEAD" ] || { echo "STOP: PR head changed after checkout"; exit 1; }
[ "$(gh pr view "$PR" -R "$REPO" --json baseRefName --jq .baseRefName)" = main ]
memory=$(gh pr view "$PR" -R "$REPO" --json statusCheckRollup --jq '.statusCheckRollup[] | select(.workflowName == "PROJECT_MEMORY check") | [.status,.conclusion] | join(" ")')
[ "$memory" = 'COMPLETED SUCCESS' ] || { echo "STOP: PROJECT_MEMORY check not green: $memory"; exit 1; }
git fetch --depth=1 origin main
MAIN=$(git rev-parse FETCH_HEAD)
git diff --quiet "$BASE" "$MAIN" -- mc_v3 scripts || { echo "STOP: another release changed source since baseline"; exit 1; }
if [ "$(gh pr view "$PR" -R "$REPO" --json isDraft --jq .isDraft)" = true ]; then gh pr ready "$PR" -R "$REPO"; fi
gh pr merge "$PR" -R "$REPO" --squash --match-head-commit "$HEAD"
MERGED=$(gh pr view "$PR" -R "$REPO" --json mergeCommit,state --jq 'select(.state=="MERGED") | .mergeCommit.oid')
[ -n "$MERGED" ] && [ "$MERGED" != null ] || { echo "STOP: merge not confirmed"; exit 1; }
echo "MERGED=$MERGED"
git fetch --depth=1 origin "$MERGED"
git diff --quiet "$HEAD" "$MERGED" -- mc_v3 scripts || { echo "STOP: merged application differs from tested candidate"; exit 1; }
archive "$MERGED" "$OUT/candidate.tgz"
# Before any runtime modification, ensure baseline and vhost have not changed.
[ "$(opal 'cat /root/mc_repo_sha')" = "$INSTALLED" ]
[ "$(opal 'sha256sum /etc/nginx/conf.d/hbnf-arcade-host.conf' | awk '{print $1}')" = "$(shasum -a 256 "$OUT/arcade-host.before.conf" | awk '{print $1}')" ]
rollback() {
  local rc=$?
  trap - ERR
  set +e
  echo "FAIL: live release not accepted ($rc); restoring pre-release site/config and relay."
  local ok=1
  opal 'cat > /etc/nginx/conf.d/hbnf-arcade-host.conf' < "$OUT/arcade-host.before.conf" || ok=0
  opal 'nginx -t && /etc/init.d/nginx restart' || ok=0
  mkdir -p "$OUT/restore"
  tar xzf "$OUT/opal_before.tgz" -C "$OUT/restore" || ok=0
  if [ "$ok" = 1 ]; then
    COPYFILE_DISABLE=1 tar czf - --exclude='./admin/index.html' -C "$OUT/restore/mission-control-local" . | opal 'tar xzf - -C /www/mission-control-local' || ok=0
    opal 'cat > /root/mc_manifest.sha256' < "$OUT/mc_manifest.before" || ok=0
    opal 'cat > /root/mc_repo_sha' < "$OUT/mc_repo_sha.before" || ok=0
  fi
  if [ "$ok" = 1 ]; then bash mc_v3/publish.sh "$OUT/baseline.tgz" "$BASE" > "$OUT/rollback_publish.txt" 2>&1 || ok=0; fi
  if [ "$ok" = 1 ]; then echo "ROLLBACK VERIFIED BY PUBLISHER: $BASE"; else echo "ROLLBACK INCOMPLETE: retain $OUT and contact ChatGPT"; fi
  exit "$rc"
}
trap rollback ERR
bash mc_v3/publish.sh "$OUT/candidate.tgz" "$MERGED"
opal 'cat > /tmp/hbnf-arcade-host.job4.conf' < mc_v3/opal/hbnf-arcade-host.conf
opal 'cp /tmp/hbnf-arcade-host.job4.conf /etc/nginx/conf.d/hbnf-arcade-host.conf && nginx -t && /etc/init.d/nginx restart'
echo "=== Installed version and actual router routes ==="
[ "$(opal 'cat /root/mc_repo_sha')" = "$MERGED" ]
want=$(shasum -a 256 mc_v3/opal/hbnf-arcade-host.conf | awk '{print $1}')
got=$(opal 'sha256sum /etc/nginx/conf.d/hbnf-arcade-host.conf' | awk '{print $1}')
[ "$want" = "$got" ]
echo "VHOST_SHA256=$got"
for p in / /family.css /arcade.css /me.js /arcade_art.js /arcade.js /fit.js /sheet.js /cartguide.js /qr.js /gb/s /aux/json/info /hbnf-cart/json/state; do
  code=$(curl --noproxy '*' -fsS --max-time 8 -H 'Host: arcade.hbnightflyers.com' -o /dev/null -w '%{http_code}' "http://192.168.77.1$p")
  echo "$p HTTP $code"
  [ "$code" = 200 ]
done
node mc_v3/tests/cart_job4_smoke.mjs --live
trap - ERR
echo "JOB4_PUBLISHED_VERIFIED=$MERGED"
echo "ROLLBACK_DIRECTORY=$OUT"
echo "Physical device acceptance remains. Send this receipt to ChatGPT for the canonical post-deploy PROJECT_MEMORY entry."
