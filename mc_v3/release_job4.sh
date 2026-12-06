#!/usr/bin/env bash
# Resume the already published Job 4 application after nginx rejected deny.
# No second application publish, hardware write, production data write or full-tree restore.
set -Eeuo pipefail
cd "$(dirname "$0")/.."
APP=96e29a9580f5ee8004e620dafd57d546f5f99246
REPO=oookkkaaayyy/hbnf-site
HEAD=$(git rev-parse HEAD)
BRANCH=cart/job4-opal-recovery-20261206
[ "$(git branch --show-current)" = "$BRANCH" ]
W="$HOME/local-roots/work/_mc"
PRE="$W/job4_20261206153345"
KEY="$HOME/local-roots/work/opal_patch/keys/opal_id"
[ -s "$PRE/arcade-host.before.conf" ] && [ -r "$KEY" ]
opal(){ ssh -i "$KEY" -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedAlgorithms=+ssh-rsa -o BatchMode=yes -o ConnectTimeout=5 root@192.168.77.1 "$@"; }
OUT="$W/job4_recovery_$(date +%Y%m%d%H%M%S)"
mkdir "$OUT"
echo "JOB4_RECOVERY_RECEIPT=$OUT"
exec > >(tee "$OUT/receipt.txt") 2>&1
export GH_PROMPT_DISABLED=1
git cat-file -e "$APP^{commit}" 2>/dev/null || git fetch --depth=1 origin "$APP"
git diff --quiet && git diff --cached --quiet
CHANGES=$(git diff --name-only "$APP" HEAD)
while IFS= read -r f; do
 case "$f" in PROJECT_MEMORY/*|mc_v3/opal/hbnf-arcade-host.conf|mc_v3/release_job4.sh) ;; *) echo "STOP: out-of-scope change $f"; exit 1;; esac
done <<< "$CHANGES"
echo "=== Verify already deployed application, do not republish ==="
[ "$(opal 'cat /root/mc_repo_sha')" = "$APP" ] || { echo "STOP: installed marker differs from already published application"; exit 1; }
opal 'cd /www/mission-control-local && test -s /root/mc_manifest.sha256 && sha256sum -c /root/mc_manifest.sha256' > "$OUT/manifest.txt" || { echo "STOP: application manifest drift"; grep -v ': OK$' "$OUT/manifest.txt" | head -20; exit 1; }
for f in cartguide.js play/index.html arcade_art.js arcade.js sheet.js; do
 want=$(git show "$APP:mc_v3/site/$f" | shasum -a 256 | awk '{print $1}')
 got=$(opal "sha256sum '/www/mission-control-local/$f'" | awk '{print $1}')
 [ "$want" = "$got" ] || { echo "STOP: installed bytes differ: $f"; exit 1; }
 echo "PASS: installed $f"
done
# The prior failed rollback stopped before any site bytes were restored.
# Require the original vhost to be present, rather than assuming rollback.
opal 'cat /etc/nginx/conf.d/hbnf-arcade-host.conf' > "$OUT/arcade-host.before.conf"
cmp -s "$PRE/arcade-host.before.conf" "$OUT/arcade-host.before.conf" || { echo "STOP: live vhost differs from original"; exit 1; }
opal 'nginx -t'
# The candidate only changes the router config and this runner. UI tests from
# ed8de5e (122/122 and all smoke checks) apply to the unchanged APP bytes.
bash -n mc_v3/release_job4.sh
node --check mc_v3/tests/cart_job4_smoke.mjs
command -v gh >/dev/null
gh auth status >/dev/null 2>&1
PR=$(gh pr view "$BRANCH" -R "$REPO" --json number --jq .number)
[ "$(gh pr view "$PR" -R "$REPO" --json headRefOid --jq .headRefOid)" = "$HEAD" ]
[ "$(gh pr view "$PR" -R "$REPO" --json baseRefName --jq .baseRefName)" = main ]
memory=$(gh pr view "$PR" -R "$REPO" --json statusCheckRollup --jq '.statusCheckRollup[] | select(.workflowName == "PROJECT_MEMORY check") | [.status,.conclusion] | join(" ")')
[ "$memory" = 'COMPLETED SUCCESS' ] || { echo "STOP: PROJECT_MEMORY check not green: $memory"; exit 1; }
git fetch --depth=1 origin main
[ "$(git rev-parse FETCH_HEAD)" = "$APP" ] || { echo "STOP: main changed"; exit 1; }
# Stage the actual config, test on the actual router before restart. On any
# failure restore ONLY the vhost; the verified application stays installed.
opal 'cat > /tmp/hbnf-arcade-host.job4-recovery.conf' < mc_v3/opal/hbnf-arcade-host.conf
rollback() {
 local rc=$?
 trap - ERR
 set +e
 echo "FAIL: recovery not accepted ($rc); restoring original vhost ONLY."
 if opal 'cat > /etc/nginx/conf.d/hbnf-arcade-host.conf' < "$OUT/arcade-host.before.conf" && opal 'nginx -t && /etc/init.d/nginx restart'; then
   echo "VHOST_RESTORED; application remains $APP; retained $OUT"
 else
   echo "VHOST_RESTORE_FAILED; retain $OUT"
 fi
 exit "$rc"
}
trap rollback ERR
opal 'cp /tmp/hbnf-arcade-host.job4-recovery.conf /etc/nginx/conf.d/hbnf-arcade-host.conf && nginx -t'
# Only merge after the real router admits the candidate.
if [ "$(gh pr view "$PR" -R "$REPO" --json isDraft --jq .isDraft)" = true ]; then gh pr ready "$PR" -R "$REPO"; fi
gh pr merge "$PR" -R "$REPO" --squash --match-head-commit "$HEAD"
MERGED=$(gh pr view "$PR" -R "$REPO" --json mergeCommit,state --jq 'select(.state=="MERGED") | .mergeCommit.oid')
[ -n "$MERGED" ] && [ "$MERGED" != null ]
git fetch --depth=1 origin "$MERGED"
git diff --quiet "$HEAD" "$MERGED" -- mc_v3 scripts
echo "CONFIG_MERGED=$MERGED"
opal '/etc/init.d/nginx restart'
want=$(shasum -a 256 mc_v3/opal/hbnf-arcade-host.conf | awk '{print $1}')
got=$(opal 'sha256sum /etc/nginx/conf.d/hbnf-arcade-host.conf' | awk '{print $1}')
[ "$want" = "$got" ]
echo "VHOST_SHA256=$got"
# Allow a bounded service startup interval, no resets or Wi-Fi changes.
for i in 1 2 3 4 5; do
 if curl --noproxy '*' -fsS --max-time 4 -H 'Host: arcade.hbnightflyers.com' http://192.168.77.1/ -o /dev/null; then break; fi
 sleep 1
done
for p in / /family.css /arcade.css /me.js /arcade_art.js /arcade.js /fit.js /sheet.js /cartguide.js /qr.js /gb/s /aux/json/info /hbnf-cart/json/state; do
 code=$(curl --noproxy '*' -fsS --max-time 8 -H 'Host: arcade.hbnightflyers.com' -o /dev/null -w '%{http_code}' "http://192.168.77.1$p")
 echo "$p HTTP $code"
 [ "$code" = 200 ]
done
node mc_v3/tests/cart_job4_smoke.mjs --live
trap - ERR
echo "JOB4_APP_VERIFIED=$APP"
echo "JOB4_CONFIG_VERIFIED=$MERGED"
echo "ROLLBACK_DIRECTORY=$OUT"
echo "Physical device acceptance remains. Send this receipt to ChatGPT for the post-deploy PROJECT_MEMORY entry."
