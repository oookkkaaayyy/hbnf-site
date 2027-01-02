# Context pack: hbnf (HBNF league site, Quick Round, Arcade worker, Stats)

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

### Deploys (updated 2026-12-21, consolidates 2026-12-08 to 2026-12-18)
- Approved paths: Cloudflare API connector (any worker in the account), `wrangler deploy` on his Mac, and `arcade-deploy.yml` for hbnf-arcade only. The Actions ban lifted 2026-12-15 covers that one workflow.
- `arcade-deploy.yml` ships hbnf-arcade on merges touching the arcade site, behind the layout guard and Quick Round journey. Never run or re-enable `.github/workflows/deploy.yml`.
- Before a Cloudflare API deploy: GET the current settings and diff bindings and secrets, so none is dropped (secrets do not come back in a GET).
- Before any deploy: confirm the config targets the real worker name, current source file and real assets directory.
- After any deploy, same session: new Version ID and rollback Version ID in LEDGER.md and SESSION_LOG.md. Layout guard and applicable tests still run before a UI deploy.
- `mc_v3/site/**` publishes itself on merge (`mc-relay-publish.yml`); this serves hbnightflyers.com `/profile/*.js`. The index.html files and Opal/cart sync still need `mc_v3/publish.sh` on his Mac.
- `hbnf-edge` `patch_profile.mjs` and `patch_home.mjs` are a separate live-patch layer: check which one serves a path before calling a fix live (continue/hbnf-stats-round-fix-20261217.md).

### Public surfaces (nonnegotiable)
- No explanatory sentences, summaries, taglines, blurbs, helper captions or instructional filler on any public site, tool, page or brand material. Data and short factual labels only.
- Brand: Cabin font, desert/earth palette, no serif, no blue. D&U logo uses the LR dark ink color.
- One screen without scrolling by default (width, columns, compact sizing); scroll only when genuinely too small. Works on iPhone, iPad Pro, iPad mini (iOS 12) and desktop.
- NO NEW PAGES or sub-screens. Extra details or tools pop up over the current display or expand in place.
- Core data (distance, difficulty, par) small and integrated with its item; never boxed cards that look like or compete with controls, never larger than the tools.
- Never overstate what the stencil tool or any feature can do in UI, previews or screenshots; show real output; label mocked content plainly.
- LAYOUT BUILDER UI HIERARCHY: one primary action per screen, secondary actions quiet, no walls of same-sized buttons; a hole-editing state looks unmistakably different from the layout screen.
- LAYOUT BUILDER PLAIN LANGUAGE: no technical or backend terms in main views (playability, estimates, target stats, data provenance); details behind a Details pop-up. Audience is brand-new users.

### Engineering
- LAYOUT GUARD: before a UI claim or deploy, verify every affected page, state and viewport. Run the guard scoped to affected pages; run full `npm run guard:layout` when shared styles, tokens, components, guard tooling or multiple sites change.
- Layout guard results: a clean scoped run gates an isolated release; unrelated failures block only if shared code changed. Report exact commands, results and out-of-scope findings. Add new pages and states to `scripts/layout_guard/sites.mjs`.
- Sites outside the layout guard: targeted tests plus rendered phone and desktop inspection. Mission Control deploys use `mc_v3/deploy_gate.sh`.
- Claude owns UX/UI and engineering across LR, D&U and HBNF. Surgical root-cause fix over observe-and-repeat. Rebuild rather than polish a bad foundation.
- Automation is lean plain scripts on free services, not AI. At most one notification per real incident.
- Prompts for ChatGPT/Codex/Claude: self-contained, no setup from him, say Work, Codex or regular Chat. Include end goal, metric now vs target, this pass, time budget, stop rule (two zero-progress passes), short report.

### 2026-12-02 player names and arcade (owner)
- Every internal system shows the established league name for a known player, never a UDisc username. New player: real first name, plus last initial if taken. Resolve only through hbnf_league_name(s) and playerAliases.
- Live casual round: the map defaults to the hole after the hole most recently scored for that viewer.
- Arcade: menu button only in the header (no Cart or Round pills); no empty panels; games match their originals in difficulty, progression and scoring and are intuitive on every control surface.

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
- HBNF surfaces: releases in ledger/INVENTORY. Deploys: Cloudflare API (OWNER_RULES) or arcade-deploy.yml [... LEDGER.md L6]
- Local Roots/D&U: production domain `localrootsdg.com`; PR #502/#503 live, confirmed propagated past the [... LEDGER.md L7]
- Good Work: separate product; no source or data changes in this pass.
- Agent startup rules: see START_HERE BOOT block (authoritative). 2026-12-16: ctx.mjs root path decoding [... LEDGER.md L9]
- 2026-12-21: zero-AI shipping live: `scripts/ship.mjs`, `Automerge: yes`, self-fitting packs, generated [... LEDGER.md L10]

### 1. HBNF
#### Live now
- Quick Round tray (focus, menu exclusion, live-board, score/hole entry, basket/tee defaults) released ac [... LEDGER.md L14]
- Shared site menu has stable dialog semantics, initial focus, Tab/Shift-Tab containment, opener `aria-ex [... LEDGER.md L15]
- Arcade UI safeguards, Quick Round main-screen scoring #993, PR #1013 (5/6 home bugs), #1002 (Glow home [... LEDGER.md L16]
- 2026-12-18/19 PT: Map/team gate (`!!x.eventId`) was wrong; PR #1020 builds it from holedata.js's HBD.L [... LEDGER.md L17]
- 2026-12-19 PT: Phase 2 Opal pull model: live on the real Opal's cron now (fixed DNS self-loop + binary- [... LEDGER.md L18]
#### Open
- 2026-12-21 PT: Shared player profiles remain draft in HBNF #1044 and Local Roots #512. Zero new cost, p [... LEDGER.md L20]
- 2026-12-21 PT: PR #1044 removed the rejected email/OAuth/account-claim path in commit `a9d872c`. The ac [... LEDGER.md L21]
- Throw Analysis (2026-12-31): CONTRACT.md R1-R13, PLAN_v7.md, STATUS_20261231.md. iPhone standalone page [... LEDGER.md L22]
- Unified operations (post-#1005): rehearsal/release. See `continue/hbnf.md` and `handoffs/HBNF_UNIFIED_O [... LEDGER.md L23]
- Owner device check pending: `#tags` organizer tray, player tag-confirmation prompt, and the new Glow pa [... LEDGER.md L24]
- Expert-recommendation program active across HBNF/LR/D&U; owner grading/device matrix separate (BACKLOG) [... LEDGER.md L25]
- Route: PASS.
- 2026-12-28 PT: Putting wind arrow (hbnf_games.h, Putt class) draws a full arrowhead for headwind and ta [... LEDGER.md L27]
- 2026-12-28 PT: Putting wind arrow rebuilt into phone engine (mc_v3/site/phone/engine.js, source 394b762 [... LEDGER.md L28]
- 2026-12-28 PT: Putting wind shown as a one-row meter above the basket (hbnf_games.h, Putt): grows left [... LEDGER.md L29]
#### Rollbacks
- 5-of-6 UI bugs fix (current live hbnf-arcade deploy): live Version `b7df8bae-3cd0-4031-9e75-9130d550e52 [... LEDGER.md L31]
- HBNF release rollback chain is recorded in INVENTORY and the relevant PR entries in DECISIONS/SESSION_L [... LEDGER.md L32]

## Continuation (continue/hbnf.md)
Updated: 2026-12-21 PT. Authority: LEDGER.md section 1. Lane: PR #1044 (draft, branch shared-accounts-foundation-20261221, commit 3872188).

### State
- PR #1044 is draft. No merge, production write, auth change, external message or cost.
- Accepted: server-authoritative tag confirmation; shared menu profile control.
- Same-browser device identity is temporary. URL-fragment handoff is rejected.
- Done: tag gate passes. Menu name CSS fix not yet layout-verified.
- Not done: layout guard (Chromium download blocked by sandbox network; needs a Mac run). Preflight items below.

### Artifacts
- `mc_v3/site/me.js`; gates in `scripts/`.

### Open
1. Layout guard on the Mac for commit 3872188 (menu name fit, desktop and mobile).
2. Preflight: records, context pack budget, whitespace (see Next step).
3. Replace URL-fragment handoff with a one-time handoff.

### Constraints
- Andrew rejected the standalone full-page sign-in screen. Account and profile open in place, in a compact popup, popover or drawer.
- Do not mutate course-reference rows. Never deploy hbnf-site to worker hbnf.

### Next step
Fix the preflight items on this branch, rerun `npm run preflight` and `guard:layout` on the Mac, then report.

## Newest decisions for this lane (DECISIONS.md line refs; read a clipped entry in full before relying on it)
- L537: 2026-12-22 | Andrew | Sign-in: no Supabase sign-in, UX first, no new header icon, existing menu items stay, Player Profile is the en [...]
- L538: 2026-12-22 Andrew: the Events/Weather/HBNF/D&U bar must not appear on Local Roots or D&U; the menu icon is the only navigation.
- L557: 2026-12-30 | throw analysis | Andrew (binding, stated repeatedly): the throw tool records and gives feedback on the iPhone; nothing [...]
- L559: 2026-12-30 | throw analysis | Andrew: quality and accuracy of the analysis and feedback is the most important thing; he tests on the [...]
- L560: 2027-01-01 | Andrew (about 02:34 to 02:49 AM Pacific): max 5 public throws per person, the rest private but shareable; the owner see [...]
