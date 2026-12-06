#!/usr/bin/env bash
# Local closeout guard. CI remains the authoritative committed-PR check.
in=$(cat)
echo "$in" | grep -q '"stop_hook_active": *true' && exit 0
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
git rev-parse --verify HEAD >/dev/null 2>&1 || exit 0
base=$(git merge-base HEAD origin/main 2>/dev/null) || base=$(git rev-parse HEAD)
# Inspect committed and dirty changes separately: an unstaged reversal must not
# conceal a committed change, and an unrelated memory file is not a receipt.
other=0
while IFS= read -r -d '' p; do
  case "$p" in PROJECT_MEMORY/*) ;; *) other=1 ;; esac
done < <(git diff --no-renames --name-only -z "$base" HEAD)
dirty_other=0; dirty_records=0
while IFS= read -r -d '' p; do
  case "$p" in
    PROJECT_MEMORY/LEDGER.md|PROJECT_MEMORY/SESSION_LOG.md) dirty_records=1 ;;
    PROJECT_MEMORY/*) ;;
    *) dirty_other=1 ;;
  esac
done < <(git diff --no-renames --name-only -z HEAD; git diff --cached --no-renames --name-only -z; git ls-files --others --exclude-standard -z)
[ "$other" = 0 ] && [ "$dirty_other" = 0 ] && exit 0
if [ "$dirty_other" = 1 ] || [ "$dirty_records" = 1 ]; then
  echo '{"decision":"block","reason":"Uncommitted work or required records remain. Finish and commit only your scoped changes with LEDGER.md and SESSION_LOG.md; leave pre-existing unrelated user changes untouched. DECISIONS.md only for owner decisions. If unrelated dirty work is the only remaining issue, report that boundary rather than committing it."}'
  exit 0
fi
for record in PROJECT_MEMORY/LEDGER.md PROJECT_MEMORY/SESSION_LOG.md; do
  if git diff --quiet "$base" HEAD -- "$record" || ! git show "HEAD:$record" 2>/dev/null | grep -q '[^[:space:]]'; then
    echo '{"decision":"block","reason":"Committed non-memory changes require both a nonempty updated LEDGER.md and SESSION_LOG.md, not just another PROJECT_MEMORY file. Update and commit the scoped records; DECISIONS.md only for owner decisions."}'
    exit 0
  fi
done
exit 0
