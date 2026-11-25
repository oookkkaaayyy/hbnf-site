# 2026-11-25 memory-append workflow
- .github/workflows/memory-append.yml (workflow_dispatch only): inputs file (under PROJECT_MEMORY), mode append or prepend, text (\n for newlines), branch. It edits the file, pushes the branch and opens a PR. Purpose: update the very large LEDGER, DECISIONS and SESSION_LOG files without re-sending them. Dispatch with the GitHub MCP actions_run_trigger tool; merge the PR it opens.
- Rollback: delete the workflow file.
