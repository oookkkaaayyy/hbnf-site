#!/usr/bin/env bash
# Blocks ending a session when files outside PROJECT_MEMORY changed but PROJECT_MEMORY did not.
in=$(cat)
echo "$in" | grep -q '"stop_hook_active": *true' && exit 0
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
base=$(git merge-base HEAD origin/main 2>/dev/null || echo HEAD)
changed=$( (git diff --name-only "$base"; git diff --name-only; git ls-files --others --exclude-standard) | sort -u)
other=$(echo "$changed" | grep -v '^PROJECT_MEMORY/' | grep -v '^$' | head -1)
mem=$(echo "$changed" | grep '^PROJECT_MEMORY/' | head -1)
if [ -n "$other" ] && [ -z "$mem" ]; then
  echo '{"decision":"block","reason":"Files changed but PROJECT_MEMORY was not updated. Update LEDGER.md, DECISIONS.md, SESSION_LOG.md (and INVENTORY.md for new artifacts) now, then commit."}'
fi
exit 0
