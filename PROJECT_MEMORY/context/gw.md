# Context pack: gw (Good Work (oookkkaaayyy/good-work-cloudflare, own governance))

Built by `node scripts/ctx.mjs` from authority commit 761b1200e581; the source files win.

## BOOT (task-scoped; Andrew's work order 2026-12-15 replaces the 2026-12-05 tiered boot)
1. Pick the lane (`hbnf`, `cart`, `lr`, `du`, `gw`) and read ONLY its context pack: shell clients `node scripts/ctx.mjs show <lane>`; connector clients `PROJECT_MEMORY/context/<lane>.md` on branch `context-packs` (rebuilt on each merge). Say which pack you read and its freshness. Do not read full OWNER_RULES, NEXT_SESSION, LEDGER or DECISIONS at startup. All PERMISSIONS grants stay permanent.
   Freshness: `show` checks itself. Connector clients: list_commits on main, path=PROJECT_MEMORY, perPage=1. If it does not start with the pack's authority commit, the pack is stale: read the files the newer commits changed (at most 3; more: BOOT and `continue/<lane>.md` from main), let them win, say so.
1a. No specific task given: open work for every project is `PROJECT_MEMORY/context/NEXT.md` on branch `context-packs` (shell: `node scripts/ctx.mjs next`). Take the newest unblocked item. Scripts to use first: `TOOLS.md` in oookkkaaayyy/hbnf-mac-bridge.
2. Need more: `node scripts/ctx.mjs find "<terms>"` (all of PROJECT_MEMORY, archives included) or grep. Always search, then check the live system, before calling anything missing or not done. Repo copies named live or snapshot are not live truth.
3. Never redo work LEDGER marks DONE; bring contradicting evidence to Andrew first.
4. Precedence: Andrew's latest statement, LEDGER, DECISIONS, `continue/<lane>.md`, other documents. Fix the loser in the same session.
5. Hard bans: never deploy hbnf-site to worker hbnf; never overwrite Opal admin/index.html; no live cart taps beyond existing e2e tests; local-roots is public; never read Supabase logs; GitHub Actions is not a deploy path except the explicitly authorized hbnf-arcade workflow (`arcade-deploy.yml`, 2026-12-15 DECISIONS/OWNER_RULES); no new recurring cost; no external communication; no secret values in this folder; other agents own the LR event pipeline and the dye predictor.
6. Scripts wait and check; AI turns do not. Shell clients ship with one command, `node scripts/ship.mjs --title "..."` (gate, push, PR, wait, merge; any repo). Connector clients put `Automerge: yes` in the PR description and move on (publishing paths are refused: merge those yourself once green). Never poll turn by turn or run a Mac preflight for a PR. A failure solved once becomes a script fallback.
6a. Other scripts: `npm run preflight` before every PR; `scripts/deploy/arcade.sh` for hbnf-arcade (dry run default, `--production` ships); `node scripts/pm.mjs log` for SESSION_LOG. Never read or paste bundles (`dist/`), base64 or full deploy logs, or upload a bundle through a chat connector. If a deploy step fails, stop and report.
7. Substantive defects and owner decisions first; cosmetic polish is a deferred queue unless Andrew asks.

## BACKUP (every lane, every client; permanent)
- Scope: HBNF, Cart, LR, D&U, Good Work, Matrix and home projects. No client or project is exempt. Never invent a new backup scheme; use this one.
- Cloud (no Mac needed): repo `oookkkaaayyy/continuity-backup` runs a nightly GitHub Action that exports the HBNF database, encrypts it, uploads it to Google Drive folder "Project Backup Staging", and writes `last_backup.json` there.
- Local: the Mac keeps its own nightly MacBridge archive (encrypted .age) in `Recovery-Key/mac-bridge-backup-drill`, and HBNF state snapshots via `scripts/backup-live-state.mjs`.
- Storage order: (1) Google Drive, folder "Project Backup Staging" (organized, not bloated); (2) external SSD "T7 1TB - Etc" for temporary or necessarily local files; (3) Mac internal storage only if neither is viable. Git repos stay on the Mac and are backed up to GitHub.
- Health check: Drive `last_backup.json` must show status "done", failed "0" and a finish time within 36 hours. If not, the report starts "Not done, not ready for grading" and the backup is fixed before other work.
- Restore check: a restore test must pass after any change to backup tooling.
- Reports: say which backup ran, when, and where, in one line.

## RECORD (each merge, deploy, owner decision or contradicting discovery, same session)
- LEDGER: lane rewritten to current truth (under 20,000 characters). DECISIONS: append Andrew's decisions only. SESSION_LOG: `node scripts/pm.mjs log`.
- `continue/<lane>.md` (under 3,000 characters: State, Artifacts, Open, Constraints, Next step) is the cross-client continuation record; it replaces handoff prose in handoffs/NEXT_SESSION.md.
- INVENTORY.md or WHERE_THINGS_ARE.md: one row per new file, id or secret name.
- Branch, PR, `npm run preflight` green, squash merge; no direct pushes to main. Reports start "Done and ready for grading" or "Not done, not ready for grading".

## Owner rules (OWNER_RULES.md, sections for this lane)
### Communication
- Plain layman's terms, NONNEGOTIABLE. Formal, efficient prose. No em dashes ever. Short, results only: no essays, narration or recaps. Every update actionable, with any manual step stated.
- Copy-paste text in code blocks. Give the decision and a recommendation in the chat; never send him to a file for it.
- Coordinator/AKS-style sessions start replies "Done and ready for grading" or "Not done".
- Do all possible work before replying. Never end with a list of undone work that could be done, or "I'll do X next".
- Never push blockers onto him or ask for facts held in Drive, GitHub, Supabase, Cloudflare or here; enable yourself (browsers, connectors, his Mac).
- Any manual step: click by click, matching his real screen; describe hardware by color and place.
- Do not decide personal things for him (e.g. telling him to go to bed).

### Standing approvals
- Blanket approval (2026-11-11): recommendations are approved; expand scope and proceed to completion, with no added cost and no external communication.
- Standing permission: build and flash vetted cart firmware with a rollback ready; delete genuinely unneeded files. Full access for Claude and ChatGPT/Codex.
- Still not allowed: no added monthly cost (no Supabase Pro etc.), no external communication, no unapproved hardware, no automated data deletion unless deletion is the intent (updating scores or tags).
- Chat length: he will not start new chats himself. Watch length, do the full handoff audit, then give a ready new-chat prompt (HANDOFF_PROTOCOL.md). Codex partners through GitHub issues and PRs; Andrew is never the courier.

### Cleanup and speed (Andrew, 2026-12-03, standing)
- STORAGE ORDER (2026-12-21), every project and platform: Google Drive by default, organized and without duplicates; T7 SSD labeled "Etc" for temporary or necessarily local files; Mac internal disk only if neither works. Code and records stay in GitHub.
- 2026-12-06, NONNEGOTIABLE: Claude never decides when work happens. No deferring, pausing or proposing "later" or "a fresh session" over usage, hour or job size. Report state and keep working until he says stop.
- Offer a handoff only when he asks or the transcript forces it, never as a substitute for finishing scoped work.
- Every run deletes what is truly no longer useful, wherever it lives, and logs it. That means reproducible or held elsewhere, and not a current rollback, secret or only copy. No automated step erases data unless deletion is the intent.
- Before any destructive script: dry run, read the output, and confirm by sha256 that the copy being run is the reviewed file (a stale copy deleted kept files on 2026-12-03).
- Verification must be fast: test what changed, no full matrices while iterating.
- Judge technical matters yourself: state what you recommend or did; do not hand him technical choices.
- PERMANENT: unusable builds are unacceptable. If something cannot be done accurately or well, tell him plainly instead of shipping it.
- GAME AND TOUCH CONTROLS: tap and slide anywhere over on-screen buttons the user has to find. Faint non-interactive gesture marks only.
- SUPABASE LOGS, all AI clients: never read them by any route (MCP, Management API, Studio, CLI); each read burns the org quota. If logs are truly the only source, ask Andrew first.
- Instead of Supabase logs use pg_stat_statements, cron.job_run_details, net._http_response, Cloudflare GraphQL analytics and localrootsdg.com/admin.

## Permissions (PERMISSIONS.md)
### What is granted
| area | grant | how to enable it yourself |
|---|---|---|
| GitHub (all oookkkaaayyy repos: hbnf-site, local-roots, hbnf-disc-dye-preview) | read, branch, PR, merge (squash) | Claude.ai: load GitHub tools with ToolSearch; for git/shell use mcp__claude-code-remote__add_repo with access=push, then clone ONE repo at a time |
| Deploys | merge to deploy; local-roots main auto-deploys via Cloudflare Pages (no separate approval gate); relay and Opal via mc_v3/publish.sh; hbnf-edge per INVENTORY runbook | follow INVENTORY.md runbooks; never deploy hbnf-site to worker hbnf |
| Cloudflare, Supabase, Drive, Gmail-free tasks | full use of connected tools | ToolSearch select the connector tools |
| His Mac | terminal, computer control, every folder, file reads/writes, delete of unneeded files | mcp__remote-devices__ tools; get_device_info, device_request_folder_access (he pre-approves all), device_bash |
| Browsers | any and all, any site, no per-use prompts, his Chrome included | built-in browser first, Claude in Chrome if needed |
| Cart hardware | firmware build and flash (rollback required), live cart tests (underglow max; "all off" when done at home) | INVENTORY and WHERE_THINGS_ARE runbooks |
| Spend | none new. No cost increases, no external communication without his word | n/a |

### Not granted (still stop)
- New recurring cost, sending messages to third parties, secrets in repos, deploying hbnf-site to live worker hbnf, enabling the disabled sprint conductor.

## Current state (LEDGER.md)
### 0. Live snapshot
- HBNF surfaces: releases in ledger/INVENTORY. Deploys: Cloudflare API (OWNER_RULES) or arcade-deploy.yml. Worker `hbnf` never deployed from this repo.
- Local Roots/D&U: production domain `localrootsdg.com`; PR #502/#503 live, confirmed propagated past the pre-502/503 bundle.
- Good Work: separate product; no source or data changes in this pass.
- Agent startup rules: see START_HERE BOOT block (authoritative). 2026-12-16: ctx.mjs root path decoding fix for volumes with spaces, gate pending.
- 2026-12-21: zero-AI shipping live: `scripts/ship.mjs`, `Automerge: yes`, self-fitting packs, generated NEXT.md, `main` accepts only green PRs. Detail: continue/usage-automation.md.

### 4. Good Work
#### Live now
- Production Good Work remains on its separate Cloudflare Pages product. No changes made here.
#### Open
- Existing persistence, digest and authenticated usability items remain open in their own ledger lane.

## Continuation (continue/gw.md)
Updated: 2026-12-15 PT. Authority: oookkkaaayyy/good-work-cloudflare (its AGENTS.md, then `governance/CONTEXT.md`); this repo keeps only LEDGER.md section 4.

### State
- Separate Cloudflare Pages product at goodworkgreatjob.com; shares Supabase with HBNF. Lane ownership and acceptance follow Good Work's own governance.

### Artifacts
- `governance/CONTEXT.md` (generated boot view: product standard, current roadmap checkpoint, latest release receipt summary); full `governance/ROADMAP.md` and `governance/RELEASE.json` on demand.

### Open
1. Follow the first unfinished roadmap item in good-work-cloudflare.

### Constraints
- Good Work standard cannot be relaxed without Andrew. No applicant data in fixtures, logs or previews. No cost, no external messages.

### Next step
Read Good Work's `governance/CONTEXT.md` and continue there.

## Newest decisions for this lane (DECISIONS.md line refs; read a clipped entry in full before relying on it)
- L215: 2026-12-04 | Good Work v146 document quality Andrew rejected narrow symptom fixes after showing that the live résumé copied first-person Preferences text into Relevant Skills, lacked a professional summary, and used excessive bullet spacing [...]
- L218: 2026-12-04 | Good Work v147 posting context For saved jobs with a missing description, fetch the supported employer posting on detail open and use its readable text for job review and document tailoring. Preserve existing descriptions and u [...]
- L273: 2026-12-06 PT | Good Work execution | Andrew: continue existing project without rebuilding; regular ChatGPT handles independent research/review and Codex handles integration, tests and deployment; keep private mirror and shared pointer curr [...]
- L279: 2026-12-06 PT | Good Work v152 release | Andrew authorized the scoped improvement release and required coherent batches, current source/memory/shared-state records, and no email, applications, added spending, unauthorized applicant-data cha [...]
- L402: 2026-12-13 PT | Good Work profile coverage | Owner clarified that Good Work improvements must be equally effective for all current and future user profiles; use shared profile-independent behavior and representative cross-profile regression [...]
