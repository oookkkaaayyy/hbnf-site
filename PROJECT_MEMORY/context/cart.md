# Context pack: cart (HBNF Cart: Matrix, underglow, UV, GameBridge, Elite, Opal, Mission Control)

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

### Engineering
- LAYOUT GUARD: before a UI claim or deploy, verify every affected page, state and viewport. Run the guard scoped to affected pages; run full `npm run guard:layout` when shared styles, tokens, components, guard tooling or multiple sites change.
- Layout guard results: a clean scoped run gates an isolated release; unrelated failures block only if shared code changed. Report exact commands, results and out-of-scope findings. Add new pages and states to `scripts/layout_guard/sites.mjs`.
- Sites outside the layout guard: targeted tests plus rendered phone and desktop inspection. Mission Control deploys use `mc_v3/deploy_gate.sh`.
- Claude owns UX/UI and engineering across LR, D&U and HBNF. Surgical root-cause fix over observe-and-repeat. Rebuild rather than polish a bad foundation.
- Automation is lean plain scripts on free services, not AI. At most one notification per real incident.
- Prompts for ChatGPT/Codex/Claude: self-contained, no setup from him, say Work, Codex or regular Chat. Include end goal, metric now vs target, this pass, time budget, stop rule (two zero-progress passes), short report.
- Hardware: ground advice in his exact hardware (Gledopto Elite 4D-EXMU, SP803E, GL.iNet Opal GL-SFT1200); no generic troubleshooting.
- Matrix text: never scroll, single-LED strokes, par-relative scores only, no "#" before tag numbers, N must never read as M, full names not abbreviations.
- Prefers genuinely impactful purchases surfaced with the improvement; will not buy a spare controller or different router.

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
- HBNF surfaces: releases in ledger/INVENTORY. Deploys: Cloudflare API (OWNER_RULES) or arcade-deploy.yml. Worker `hbnf` never deployed from this repo.
- Local Roots/D&U: production domain `localrootsdg.com`; PR #502/#503 live, confirmed propagated past the pre-502/503 bundle.
- Good Work: separate product; no source or data changes in this pass.
- Agent startup rules: see START_HERE BOOT block (authoritative). 2026-12-16: ctx.mjs root path decoding fix for volumes with spaces, gate pending.
- 2026-12-21: zero-AI shipping live: `scripts/ship.mjs`, `Automerge: yes`, self-fitting packs, generated NEXT.md, `main` accepts only green PRs. Detail: continue/usage-automation.md.

### 5. AKS / Cart
- Out of scope for this pass. Preserve existing Cart, Opal, Matrix, UV and firmware state. No device or Supabase-log actions performed.
- ChatGPT routing verified; details in SESSION_LOG.md.

## Continuation (continue/cart.md)
Updated: 2026-12-15 PT. Authority: LEDGER.md section 5 (lane paused); last verified checkpoint 2026-12-10 22:10 PT in handoffs/NEXT_SESSION_ARCHIVE_20261215.md.

### State
- Paused since the 2026-12-14 pass; resume only on Andrew's direction.
- Verified 2026-12-10: GameBridge `gb10-rearm-scan-shortcuts-r1` installed and owner-verified; Opal 12-09 reorder and `smart_reconnect=0` fix current; remote OTA through Supabase and Opal proven for Elite g164 (home Wi-Fi) and GameBridge (`hbnf_fw2.lua`); X/Y shortcuts live via `cart-shortcuts.js` on the Opal; agent watchdog cron installed with corrected threshold; captive-portal sheet disabled.

### Artifacts
- Elite pause candidate `mc_v3/firmware_g165_pause/source/fw_g165_pause_candidate.bin` (base `layers/b160_tree_20261202.tgz`, `build_candidate.sh`).
- GameBridge r4 candidate `mc_v3/firmware_g165_pause/artifacts/gamebridge-r4-pause-20261207/gamebridge-r4.ino.bin` SHA256 47a95f1c...; r3 rollback SHA256 80ec6982...
- Drive `gb10-actual-build-20261209.zip` id 1luT5iOlVL-8uYusSEpNgROl74CBr94q2. Handoffs: CART_GB10_SHORTCUTS_20261209.md, CART_XY_BRIDGE_PLAN_20261210.md (two steps were wrong), PHONELIVE_HANDOFF_20261211.md (music lane), `opal/README.md`.

### Open
1. UV on the Aux (SP803E) silently turns off while the UI still shows on; reported twice, not investigated.
2. Remote flashing for every device: SP803E check when powered; Opal self-update path (Andrew rejected the hands-off plan 2026-12-10 23:17 PT).
3. Pause during games: GameBridge r4 integration, OTA, install with rollback, one physical test.
4. Brightness-step and scene-cycle buttons: approved with constraints, not designed.
5. OTA over hotspot or cellular backhaul untested.
6. Six untracked scratch files in the Mac clone; Mac disk nearly full.

### Constraints
- Never install GameBridge r4 alone. Every flash has a rollback ready. No live taps beyond existing e2e tests. Underglow max during tests, "all off" when done at home. No new controller-button ideas.

### Next step
When Andrew resumes the lane: investigate item 1 (read UV state from the device versus the UI cache).

## Newest decisions for this lane (DECISIONS.md line refs; read a clipped entry in full before relying on it)
- L435: 2026-12-14 — Reserve separate right-edge control zones - Decision: keep Cart centered on the right edge and place Quick Round in a separate upper zone with a fixed gap, preventing overlapping hit targets at the same viewport size.
- L437: 2026-12-14 — Protect edge-control spacing on short screens - Decision: below 600px viewport height, Quick Round moves to an upper 16% band while Cart stays centered, preventing edge-control overlap on compact-height devices.
- L439: 2026-12-14 — Hide competing edge controls while Quick Round is open - Decision: the native Quick Round tray owns the interaction layer while open; Cart and the Quick Round handle are hidden/non-interactive until the tray closes.
- L505: 2026-12-19 PT | Andrew | Throw Analysis: single cart phone, playback, garage TechDisc/video personal baseline, observable movement first, estimated angles labeled, descriptive feedback default, corrections require research and personal evid [...]
- L540: 2026-12-24 | throw analysis | Andrew: build the on-cart form analyzer from real expert and coach reviews with video, mapping each expert observation to visual evidence. His TechDisc clips are practice samples only. Public coach videos are u [...]
