# Context pack: gw (Good Work (oookkkaaayyy/good-work-cloudflare, own governance))

Built by `node scripts/ctx.mjs` from authority commit 4e3fcd53a83b; the source files win.

## BOOT (task-scoped; Andrew's work order 2026-12-15 replaces the 2026-12-05 tiered boot)
1. Pick the lane (`hbnf`, `cart`, `lr`, `du`, `gw`) and read ONLY its context pack: shell clients `node scripts/ctx.mjs show <lane>`; connector clients `PROJECT_MEMORY/context/<lane>.md` on branch `context-packs` (rebuilt on each merge). Say which pack you read and its freshness. Do not read full OWNER_RULES, NEXT_SESSION, LEDGER or DECISIONS at startup. All PERMISSIONS grants stay permanent.
   Freshness: `show` checks origin/main itself (behind: builds from it; NOT VERIFIED: use the connector check). Connector check: main's newest PROJECT_MEMORY commit (list_commits path=PROJECT_MEMORY perPage=1, or `api.github.com/repos/oookkkaaayyy/hbnf-site/commits?path=PROJECT_MEMORY&per_page=1`). If it does not start with the pack's authority commit, the pack is stale: read the files the newer commits changed (get_commit, at most 3; more: BOOT and `continue/<lane>.md` from main), let them win, say so.
2. Need more: `node scripts/ctx.mjs find "<terms>"` (all of PROJECT_MEMORY, archives included) or grep. Always search, then check the live system, before calling anything missing or not done. Repo copies named live or snapshot are not live truth.
3. Never redo work LEDGER marks DONE; bring contradicting evidence to Andrew first.
4. Precedence: Andrew's latest statement, LEDGER, DECISIONS, `continue/<lane>.md`, other documents. Fix the loser in the same session.
5. Hard bans: never deploy hbnf-site to worker hbnf; never overwrite Opal admin/index.html; no live cart taps beyond existing e2e tests; local-roots is public; never read Supabase logs; GitHub Actions is not a deploy path except the explicitly authorized hbnf-arcade workflow (`arcade-deploy.yml`, 2026-12-15 DECISIONS/OWNER_RULES); no new recurring cost; no external communication; no secret values in this folder; other agents own the LR event pipeline and the dye predictor.
5a. hbnightflyers.com's `/profile/*.js` (Stats/Profile popup) are relayed live from `https://round.hbnightflyers.com/stats/*`. As of 2026-12-18, `.github/workflows/mc-relay-publish.yml` auto-publishes everything under `mc_v3/site/**` (JS/CSS, all of `stats/*.js` included) to that relay on every merge to main — no Mac/Opal needed for this class of change, requires the `MC_RELAY_KEY` repo secret to be set once. Only `index.html`/`index.pub.html`/`index.relay.html` (need a live RSEC value read from the Opal) and the Opal/cart-local rsync still require `mc_v3/publish.sh` run on Andrew's Mac. `hbnf-edge`'s `patch_profile.mjs`/`patch_home.mjs` are a separate, unrelated live-patch layer (its own hard-to-trace find/replace steps; one bad match used to silently discard the whole patch, fixed 2026-12-17) — check which mechanism actually serves a given path before claiming a fix is live. Details: `continue/hbnf-stats-round-fix-20261217.md`, `continue/hbnf-mac-dependency-removal-20261218.md`.
6. Use the scripts: `npm run preflight` before every PR; `scripts/deploy/arcade.sh` for hbnf-arcade (dry run default, `--production` ships); `node scripts/pm.mjs log` for SESSION_LOG. Never read or paste bundles (`dist/`), base64 or full deploy logs, and never upload a bundle through a chat connector. If a deploy step fails, stop and report.
7. Substantive defects and owner decisions first; cosmetic polish is a deferred queue unless Andrew asks.

## RECORD (each merge, deploy, owner decision or contradicting discovery, same session)
- LEDGER: lane rewritten to current truth (under 20,000 characters). DECISIONS: append Andrew's decisions only. SESSION_LOG: `node scripts/pm.mjs log`.
- `continue/<lane>.md` (under 3,000 characters: State, Artifacts, Open, Constraints, Next step) is the cross-client continuation record; it replaces handoff prose in handoffs/NEXT_SESSION.md.
- INVENTORY.md or WHERE_THINGS_ARE.md: one row per new file, id or secret name.
- Branch, PR, `npm run preflight` green, squash merge; no direct pushes to main. Reports start "Done and ready for grading" or "Not done, not ready for grading".

## Owner rules (OWNER_RULES.md, sections for this lane)
### Communication
- Formal, efficient prose. No em dashes ever. Short results-only replies; no essays, no process narration, no recaps.
- Copy-paste text goes in code blocks. Decision information goes in the chat itself, with a recommendation; never send him to another file to find it.
- Coordinator/AKS-style sessions: start replies with "Done and ready for grading" or "Not done".
- Never end by listing what is not done when it can still be done. Do all possible work before replying. No "I'll do X next" endings.
- Do not push blockers onto him; find a way to enable yourself (browsers, connectors, computer control). Standing permission: terminal and computer control on his Mac for this work.
- Do not ask him for facts retrievable from Drive, GitHub, Supabase, Cloudflare or this folder. He is a layman for the stack: any manual step needs click-by-click instructions matching his real screen; describe hardware by color and place.
- Do not decide personal things for him (e.g. telling him to go to bed).
- NONNEGOTIABLE (Andrew 2026-12-08): communicate in plain layman's terms, not technical jargon; every update must be actionable, stating any manual steps he needs to take.

### Standing approvals
- Blanket approval (2026-11-11): on this work, expand scope and proceed to completion; assume recommendations are approved; provided no added cost and no external communication.
- Standing permission to build and flash vetted firmware on the cart with a rollback ready (2026-11-17). Standing permission to delete genuinely unneeded files (2026-11-18). Full access granted to Claude and ChatGPT/Codex.
- Still required: no added monthly cost (no Supabase Pro etc.), no external communication, no buying hardware he has not approved, no data deletion by any automated action unless deletion is the actual intent (updating scores or tags).

- Chat length (2026-11-23): Andrew will not start new chats on his own for fear of losing work. Chats must monitor their own length, do the full handoff audit themselves, and then prompt him with a ready new-chat prompt (HANDOFF_PROTOCOL.md). Codex via GitHub [... OWNER_RULES.md L18]

### Cleanup and speed (Andrew, 2026-12-03, standing)
- Every run ends by deleting what it finds is truly no longer useful, everywhere it lives (Mac, Drive, repo branches, other stores). Truly no longer useful means nothing unique: it is reproducible or held elsewhere, and is not a current rollback, secret, or th [... OWNER_RULES.md L78]
- Verification must be fast. Do not repeat full test matrices while iterating; test what changed.
- Judge technical matters yourself (Andrew is a layman, 2026-12-03): state what you recommend or did; do not hand him technical choices.
- Before any destructive script: dry run, read the output, and confirm the copy being run matches the reviewed file (sha256). On 2026-12-03 a stale copy deleted files that were meant to be kept.
- PERMANENT (Andrew 2026-12-03): shitty, unusable builds are fundamentally unacceptable. If something cannot be done accurately or well (hardware limits or otherwise), tell him plainly instead of shipping it.
- GAME AND TOUCH CONTROLS (Andrew 2026-12-03): prefer tap and slide anywhere over on-screen buttons the user has to find. Faint non-interactive gesture marks only.
- SUPABASE LOGS (2026-12-04, all AI clients incl. Codex/ChatGPT): never read Supabase logs (MCP get_logs/query_logs, Management API analytics endpoints, Studio Logs Explorer, Reports or Edge Function log tabs, CLI logs). Each read scans gigabytes and counts to [... OWNER_RULES.md L85]

- 2026-12-06 00:55 PT, NONNEGOTIABLE: Claude never decides when work happens. Deferring, pausing, or proposing "later", "tomorrow" or "a fresh session" is Andrew's decision alone, including on grounds of usage, hour of day or job size. Claude reports state and [... OWNER_RULES.md L87]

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
