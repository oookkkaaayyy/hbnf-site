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
echo "=== Reconcile actual installed bytes after incomplete rollback ==="
BASE=5258e81f30fa15623ea91966119d5b539dd5dbc1
git cat-file -e "$BASE^{commit}" 2>/dev/null || git fetch --depth=1 origin "$BASE"
INSTALLED=$(opal 'cat /root/mc_repo_sha')
echo "CURRENT_MARKER=$INSTALLED"
case "$INSTALLED" in 5258e81|"$BASE"|"$APP") ;; *) echo "STOP: unexpected installed marker"; exit 1;; esac
[ -s "$PRE/mc_manifest.before" ] && [ -s "$PRE/opal_before.tgz" ]
# Use source bytes and the original release's complete manifest, not the marker.
# Only the three Job 4 application files can differ between BASE and APP.
umask 077
mkdir -p "$OUT/expected" "$OUT/previous"
opal 'cat /root/mc_manifest.sha256' > "$OUT/manifest.before"
printf '%s\n' "$INSTALLED" > "$OUT/marker.before"
for f in cartguide.js index.html play/index.html; do
 mkdir -p "$OUT/expected/$(dirname "$f")" "$OUT/previous/$(dirname "$f")"
 git show "$APP:mc_v3/site/$f" > "$OUT/expected/$f"
 opal "cat '/www/mission-control-local/$f'" > "$OUT/previous/$f"
done
# Fill the same deployment placeholder using the existing local secret;
# never print it or persist a new secret in GitHub.
RS=$(opal "grep -o 'RSEC=\"[^\"]*\"' /www/mission-control-local/messages.html | head -1" | sed 's/RSEC="//;s/"//')
[ -n "$RS" ] && [ "$RS" != "__RSEC__" ]
RS="$RS" perl -pi -e 's/__RSEC__/$ENV{RS}/g' "$OUT/expected/index.html"
unset RS
python3 - "$PRE/mc_manifest.before" "$OUT" <<'PY'
import sys, pathlib, hashlib
manifest, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
files = ["cartguide.js", "index.html", "play/index.html"]
seen = set()
target = []
unchanged = []
for line in manifest.read_text().splitlines():
    digest, name = line.split(maxsplit=1)
    name = name.lstrip("*")
    f = name.removeprefix("./")
    if f in files:
        seen.add(f)
        actual = hashlib.sha256((out/"previous"/f).read_bytes()).hexdigest()
        want = hashlib.sha256((out/"expected"/f).read_bytes()).hexdigest()
        if actual not in (digest, want):
            raise SystemExit("STOP: unexpected installed bytes for "+f)
        print(f+" matches "+("candidate" if actual == want else "baseline"))
        target.append(want+"  "+name)
    else:
        target.append(line)
        unchanged.append(line)
if seen != set(files):
    raise SystemExit("STOP: incomplete original manifest")
(out/"manifest.target").write_text("\n".join(target)+"\n")
(out/"manifest.unchanged").write_text("\n".join(unchanged)+"\n")
PY
# Compare unchanged files before making any writes. The failed Mac re-pack
# may have skipped one icon, but a tar overlay cannot delete existing files.
if ! opal 'cd /www/mission-control-local && sha256sum -c -' < "$OUT/manifest.unchanged" > "$OUT/unchanged.txt"; then
 echo "STOP: unrelated files differ from original release; no writes made"
 grep -v ': OK$' "$OUT/unchanged.txt" | head -20
 exit 1
fi
echo "PASS: all unchanged installed files match original manifest"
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
MAIN=$(git rev-parse FETCH_HEAD)
git diff --quiet "$APP" "$MAIN" -- mc_v3 scripts || { echo "STOP: main application changed"; exit 1; }
# Stage the actual config, test on the actual router before restart. On any
# failure restore ONLY the vhost; the verified application stays installed.
opal 'cat > /tmp/hbnf-arcade-host.job4-recovery.conf' < mc_v3/opal/hbnf-arcade-host.conf
rollback() {
 local rc=$?
 trap - ERR
 set +e
 echo "FAIL: recovery not accepted ($rc); restoring exact pre-recovery files and vhost."
 if opal 'cat > /etc/nginx/conf.d/hbnf-arcade-host.conf' < "$OUT/arcade-host.before.conf" && opal 'nginx -t && /etc/init.d/nginx restart'; then
   echo "VHOST_RESTORED; retained $OUT"
 else
   echo "VHOST_RESTORE_FAILED; retain $OUT"
 fi
 if [ -f "$OUT/files_started" ]; then
   for f in cartguide.js index.html play/index.html; do opal "cat > '/www/mission-control-local/$f'" < "$OUT/previous/$f" || echo "RESTORE_FAILED $f"; done
   opal 'cat > /root/mc_manifest.sha256' < "$OUT/manifest.before" || echo MANIFEST_RESTORE_FAILED
   opal 'cat > /root/mc_repo_sha' < "$OUT/marker.before" || echo MARKER_RESTORE_FAILED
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
# Restore only the three admitted candidate files. No republish or whole-tree extraction.
touch "$OUT/files_started"
for f in cartguide.js index.html play/index.html; do
 opal "cat > '/www/mission-control-local/$f'" < "$OUT/expected/$f"
done
opal 'cd /www/mission-control-local && sha256sum -c -' < "$OUT/manifest.target" > "$OUT/manifest.verified"
opal 'cat > /root/mc_manifest.sha256' < "$OUT/manifest.target"
printf '%s\n' "$APP" | opal 'cat > /root/mc_repo_sha'
echo "PASS: complete installed manifest reconciled to application $APP"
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
