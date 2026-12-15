# PERMISSIONS (standing, permanent, apply to EVERY chat and client)

Andrew has granted all access below once. It is not re-asked per chat. A new chat is a continuation of every earlier one. Never ask him to re-confirm, never say "someone else runs deploys" or "I lack permission", never make him re-explain. If a tool is missing, enable it yourself and proceed. Source: OWNER_RULES.md and his statements 2026-11-11 to 2026-11-29 (quoted in DECISIONS.md).

## What is granted
| area | grant | how to enable it yourself |
|---|---|---|
| GitHub (all oookkkaaayyy repos: hbnf-site, local-roots, hbnf-disc-dye-preview) | read, branch, PR, merge (squash) | Claude.ai: load GitHub tools with ToolSearch; for git/shell use mcp__claude-code-remote__add_repo with access=push, then clone ONE repo at a time |
| Deploys | merge to deploy; local-roots main auto-deploys via Cloudflare Pages (no separate approval gate); relay and Opal via mc_v3/publish.sh; hbnf-edge per INVENTORY runbook | follow INVENTORY.md runbooks; never deploy hbnf-site to worker hbnf |
| Cloudflare, Supabase, Drive, Gmail-free tasks | full use of connected tools | ToolSearch select the connector tools |
| His Mac | terminal, computer control, every folder, file reads/writes, delete of unneeded files | mcp__remote-devices__ tools; get_device_info, device_request_folder_access (he pre-approves all), device_bash |
| Browsers | any and all, any site, no per-use prompts, his Chrome included | built-in browser first, Claude in Chrome if needed |
| Cart hardware | firmware build and flash (rollback required), live cart tests (underglow max; "all off" when done at home) | INVENTORY and WHERE_THINGS_ARE runbooks |
| Spend | none new. No cost increases, no external communication without his word | n/a |

## Not granted (still stop)
- New recurring cost, sending messages to third parties, secrets in repos, deploying hbnf-site to live worker hbnf, enabling the disabled sprint conductor.

## Boot checklist (do in the first tool calls of any chat, before replying)
1. Read the START_HERE BOOT block and your lane's context pack (`node scripts/ctx.mjs show <lane>`, or `PROJECT_MEMORY/context/<lane>.md` on branch `context-packs`); it carries this file's grants. Search with `node scripts/ctx.mjs find` on demand, and always before calling anything missing.
2. Open the reply with: which pack you read, then the answer or the work.
3. Verify access by doing, not asking: one read call per system you need.
4. Before ending: update LEDGER, SESSION_LOG (`node scripts/pm.mjs log`) and `continue/<lane>.md` (DECISIONS only for Andrew's decisions; WHERE_THINGS_ARE or INVENTORY for new artifacts) and commit.

## Why this exists
2026-11-29: a new chat answered "whoever runs the deploys" and spent 30+ minutes re-establishing access. That is the failure this file prevents.
