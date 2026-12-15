#!/usr/bin/env bash
# Build, check and (optionally) ship worker hbnf-arcade. Deterministic; no AI step; prints one line per stage.
#   bash scripts/deploy/arcade.sh                      dry run: prerequisites, syntax, bundle, layout guard, wrangler --dry-run
#   bash scripts/deploy/arcade.sh --production         the same, then deploy, read back, write a receipt
#   --skip-guard "reason"   dry run only: record why the layout guard did not run. Refused with --production.
#   --install-guard         install Playwright and Chromium for this machine (no package.json change), then run the guard
# Production fails closed: the scoped layout guard must run and pass (it installs Playwright and Chromium itself when they
# are missing, as on a fresh Mac), or nothing ships. Works on macOS and Linux; an agent with terminal access runs it end to end.
# Full logs go to .deploy/logs/ (gitignored). Never paste them, the bundle or base64 into a chat. On any failure: stop and report.
set -uo pipefail
export WRANGLER_SEND_METRICS=false
cd "$(git rev-parse --show-toplevel)" || exit 2
NAME=hbnf-arcade; ACCT=e3bc6b78f1104fa0c2a01245084594cf; CFG=mc_v3/games/wrangler.arcade.jsonc
LIVE=https://arcade.hbnightflyers.com/
PROD=0; SKIP=""; INSTALL=0
while [ $# -gt 0 ]; do case "$1" in
  --production) PROD=1;; --skip-guard) SKIP="${2:-}"; shift;; --install-guard) INSTALL=1;;
  *) echo "Unknown option $1"; exit 2;; esac; shift; done
[ $PROD = 1 ] && [ -n "$SKIP" ] && { echo "FAIL  --skip-guard is not allowed with --production: the layout guard must pass before any release."; exit 1; }
[ $PROD = 1 ] && INSTALL=auto
sha256(){ if command -v sha256sum >/dev/null; then sha256sum "$1" | cut -c1-12; else shasum -a 256 "$1" | cut -c1-12; fi; }
TS=$(date -u +%Y%m%dT%H%M%SZ); LOG=.deploy/logs/arcade-$TS; mkdir -p "$LOG" .deploy/receipts
WR="npx --no-install wrangler"; [ -x node_modules/.bin/wrangler ] || WR="npx --yes wrangler@4.112.0"
fail(){ echo "FAIL  $1"; [ -n "${2:-}" ] && [ -f "$2" ] && tail -n 15 "$2" | sed 's/^/      /'; echo "Stopped. Logs: $LOG. Do not retry in a loop; report this line."; exit 1; }
ok(){ echo "ok    $1"; }

# 1. Prerequisites
for t in git node python3 npx; do command -v $t >/dev/null || fail "missing tool: $t"; done
[ -f "$CFG" ] || fail "missing $CFG"
if [ -n "$(git status --porcelain -- mc_v3/site mc_v3/games/worker.py)" ]; then
  [ $PROD = 1 ] && fail "uncommitted changes in mc_v3/site or worker.py; production ships committed source only"
  echo "note  uncommitted site changes are included in this dry run"
fi
if [ $PROD = 1 ]; then
  [ "$(git rev-parse --abbrev-ref HEAD)" = main ] || fail "production deploys run from main after the PR merged (current branch: $(git rev-parse --abbrev-ref HEAD))"
  git fetch -q origin main && [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] || fail "local main is not origin/main; pull first"
fi

# 2. Syntax of every script the bundle embeds (script mode, then module mode)
python3 - >"$LOG/js_files.txt" <<'PY' || fail "cannot list bundle sources from worker.py"
import ast,pathlib
src=pathlib.Path('mc_v3/games/worker.py').read_text()
for n in ast.parse(src).body:
    if isinstance(n,ast.Assign) and getattr(n.targets[0],'id','')=='files':
        for v in ast.literal_eval(n.value).values():
            if v.endswith('.js'): print('mc_v3/site/'+v)
PY
mkdir -p "$LOG/syntax"; n=0
while read -r f; do n=$((n+1)); b="$LOG/syntax/$(echo "$f" | tr / _)"
  cp "$f" "$b.cjs"; cp "$f" "$b.mjs"
  node --check "$b.cjs" 2>"$b.err" || node --check "$b.mjs" 2>>"$b.err" || fail "syntax error in $f" "$b.err"
done <"$LOG/js_files.txt"
ok "syntax of $n embedded scripts"

# 3. Bundle (output stays in mc_v3/games/dist, never in chat)
python3 mc_v3/games/worker.py >"$LOG/bundle.txt" 2>&1 || fail "bundle failed" "$LOG/bundle.txt"
BV=$(grep -o 'v [0-9a-f]\{10\}' "$LOG/bundle.txt" | tail -1 | cut -c3-)
SZ=$(wc -c <mc_v3/games/dist/worker.js | tr -d ' '); SHA=$(sha256 mc_v3/games/dist/worker.js)
node --check mc_v3/games/dist/worker.js 2>"$LOG/bundle_check.err" || fail "bundled worker does not parse" "$LOG/bundle_check.err"
ok "bundle $SZ bytes, sha256 $SHA, site version ${BV:-unknown}"

# 4. Layout guard, scoped to the arcade site (GUARD_SITES overrides, e.g. GUARD_SITES=arcade,hbnf). Fails closed.
GSITES=${GUARD_SITES:-arcade}
have_browser(){ node -e "import('playwright').then(p=>p.chromium.launch()).then(b=>b.close()).then(()=>process.exit(0),()=>process.exit(1))" >/dev/null 2>&1; }
install_guard(){ (npm i --no-save playwright >"$LOG/pw_install.txt" 2>&1 && npx playwright install chromium >>"$LOG/pw_install.txt" 2>&1) || fail "Playwright install failed, so the layout guard cannot run and nothing ships" "$LOG/pw_install.txt"; }
if [ "$INSTALL" = 1 ] || { [ "$INSTALL" = auto ] && ! have_browser; }; then install_guard; fi
if [ -n "$SKIP" ]; then echo "skip  layout guard (dry run only): $SKIP"; GUARD="skipped: $SKIP"
elif have_browser; then
  GUARD_OFFLINE=1 node scripts/layout_guard/guard.mjs --site "$GSITES" --no-shots --out "$LOG/guard" >"$LOG/guard.txt" 2>&1 || fail "layout guard found failures" "$LOG/guard.txt"
  RUNS=$(python3 -c 'import json,sys;print(json.load(open(sys.argv[1])).get("runs",0))' "$LOG/guard/report.json" 2>/dev/null || echo 0)
  CACHED=$(grep -c '^cached pass' "$LOG/guard.txt" || true)
  [ "${RUNS:-0}" -gt 0 ] || [ "${CACHED:-0}" -gt 0 ] || fail "layout guard reported no runs for $GSITES; treating as not verified" "$LOG/guard.txt"
  GUARD="passed ($GSITES: $RUNS runs, $CACHED cached)"; ok "layout guard $GUARD"
  # me.js also runs on the home page, which no guard site covers: the Quick Round journey there must pass too.
  echo "      Quick Round journey (iPhone, iPad, desktop), one line per step, about 2 minutes:"
  node scripts/test-quick-round.mjs 2>&1 | tee "$LOG/quick_round.txt" || fail "Quick Round home journey failed (lines above)"
  GUARD="$GUARD; quick round journey passed"; ok "Quick Round journey (iPhone, iPad, desktop)"
else
  fail "Playwright or its Chromium browser is not available here, so the layout guard cannot run. Rerun with --install-guard (or --production, which installs it), or for a dry run only with --skip-guard \"reason\"."
fi

# 5. Wrangler dry run against the dedicated config (no credentials needed, nothing uploaded)
$WR deploy --config "$CFG" --dry-run --outdir "$LOG/dryrun" >"$LOG/dryrun.txt" 2>&1 || fail "wrangler dry run failed" "$LOG/dryrun.txt"
ok "wrangler dry run ($(grep -oE 'Total Upload: [^/]+' "$LOG/dryrun.txt" | head -1))"

if [ $PROD = 0 ]; then echo "dry run complete. Nothing was deployed. Ship with: bash scripts/deploy/arcade.sh --production"; exit 0; fi

# 6. Production: credentials and binding parity, then capture rollback, deploy, read back, receipt
if ! $WR whoami >"$LOG/whoami.txt" 2>&1 || ! grep -q "$ACCT" "$LOG/whoami.txt"; then
  fail "no Cloudflare credentials for account $ACCT here. Set CLOUDFLARE_API_TOKEN (Workers Scripts edit) or run 'wrangler login' on the Mac. Do not upload the bundle through a chat connector instead." "$LOG/whoami.txt"
fi
ok "credentials for account $ACCT"
if [ -n "${CLOUDFLARE_API_TOKEN:-}" ]; then
  curl -fsS -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" "https://api.cloudflare.com/client/v4/accounts/$ACCT/workers/scripts/$NAME/settings" >"$LOG/settings.json" 2>"$LOG/settings.err" || fail "could not read live settings" "$LOG/settings.err"
  extra=$(python3 -c 'import json,sys;b=json.load(open(sys.argv[1]))["result"].get("bindings",[]);print(" ".join(x["name"]+":"+x["type"] for x in b if x["type"]!="secret_text"))' "$LOG/settings.json")
  [ -z "$extra" ] || fail "live worker has non-secret bindings that $CFG would drop: $extra. Add them to the config first."
  ok "binding parity (live has secrets only; wrangler keeps them)"
else
  echo "note  binding parity not checked (no API token in this shell; wrangler keeps secret bindings)"
fi
$WR deployments status --name "$NAME" >"$LOG/before.txt" 2>&1 || fail "cannot read current deployment" "$LOG/before.txt"
RB=$(grep -F '(100%)' "$LOG/before.txt" | grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' | head -1)
[ -n "$RB" ] || fail "no single version at 100 percent (split traffic or unreadable status); not deploying" "$LOG/before.txt"
ok "rollback version $RB"
$WR deploy --config "$CFG" >"$LOG/deploy.txt" 2>&1 || fail "deploy failed (live is still $RB)" "$LOG/deploy.txt"
NV=$(grep -oE 'Version ID: [0-9a-f-]{36}' "$LOG/deploy.txt" | tail -1 | cut -c13-)
ok "deployed version ${NV:-unknown}"
seen=no; for i in 1 2 3; do curl -fsS "$LIVE" 2>/dev/null | grep -q "${BV:-__none__}" && { seen=yes; break; }; sleep 5; done
[ $seen = yes ] && ok "live readback shows site version $BV" || echo "WARN  live readback did not show site version ${BV:-unknown} yet; check $LIVE on a phone. Rollback: npx wrangler rollback $RB --name $NAME"
R=.deploy/receipts/arcade-$TS.txt
printf 'worker=%s\nversion=%s\nrollback=%s\ncommit=%s\nbundle_sha256=%s\nsite_version=%s\nguard=%s\nreadback=%s\nlogs=%s\n' "$NAME" "$NV" "$RB" "$(git rev-parse --short HEAD)" "$SHA" "$BV" "$GUARD" "$seen" "$LOG" >"$R"
echo "receipt $R"
echo "record: node scripts/pm.mjs log --lane hbnf --what \"hbnf-arcade $NV from $(git rev-parse --short HEAD)\" --evidence \"guard $GUARD; readback $seen\" --rollback \"wrangler rollback $RB --name $NAME\" --next \"owner device check\""
echo "        and set the LEDGER section 1 line and continue/hbnf.md to Version $NV (rollback $RB)."
