# Context pack: cart (HBNF Cart: Matrix, underglow, UV, GameBridge, Elite, Opal, Mission Control)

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

### Deploys (updated 2026-12-09, supersedes the 2026-12-08 Mac-terminal-only rule below for the method, not the reasoning)
- PERMANENT, EXPLICIT APPROVAL (Andrew 2026-12-09 00:52 PT): Claude may deploy hbnf directly through the Cloudflare API (the Cloudflare_API MCP connection, already authenticated as his account, not a session-scoped token) without routing through his Mac termin [... OWNER_RULES.md L21]
- Before using this path for a real deploy: GET the current script settings first and diff bindings/secrets against what the new upload would send, so a deploy never silently drops a secret or binding that isn't in the local source tree (secrets in particular [... OWNER_RULES.md L22]
- This does not change the GitHub Actions ban below, which is about Actions-minutes quota, not deploy safety; the new approval is for the Cloudflare API MCP path, never for re-enabling or triggering `.github/workflows/deploy.yml`.
- Still log every such deploy in LEDGER.md with the new Version ID and a rollback Version ID, the same as a terminal deploy, in the same session it happens.
- Still run the layout guard and whatever test suite applies before a UI-affecting deploy, exactly as before; this approval removes the terminal step, not the verification steps.

### Deploys, original rule (Andrew 2026-12-08, SUPERSEDED 2026-12-15, see below)
- GitHub Actions is BANNED as a deploy path for hbnf-site. Never run it, trigger it, or recommend it for shipping a change, even as a fallback. Andrew is constantly hitting GitHub Actions usage limits; any Actions run for deploy purposes burns quota he does no [... OWNER_RULES.md L28]

### Engineering
- LAYOUT GUARD (Andrew 2026-11-23; scope policy updated with approval 2026-12-03): prevent text overlapping buttons, clipped or overflowing content, controls off-screen, tiny targets and controls touching. Select checks by change scope. Verify every affected p [... OWNER_RULES.md L59]
- Claude owns UX/UI and engineering across LR, D&U and HBNF. Prefer a surgical root-cause fix over observe-and-repeat. Rebuild rather than polish a bad foundation.
- Automation must be lean plain scripts on free services, not AI. At most one notification per real incident.
- Every prompt for ChatGPT/Codex/Claude must be self-contained, require no manual setup from him, and state whether to use a new Work, Codex or regular Chat conversation. Goal-ledger format: end goal, metric now vs target, this pass, time budget, stop rule (tw [... OWNER_RULES.md L62]
- Hardware: ground advice in his exact hardware (Gledopto Elite 4D-EXMU, SP803E, GL.iNet Opal GL-SFT1200); no generic troubleshooting.
- Matrix text: never scroll, single-LED strokes, par-relative scores only, no "#" before tag numbers, N must never read as M, full names not abbreviations.
- Prefers genuinely impactful purchases surfaced with the improvement; will not buy a spare controller or different router.

### 2026-12-02 player names and arcade (owner)
- Player names (repeated, nonnegotiable): every internal system (HBNF, Matrix, Mission Control, any) shows the established league name for a known player, never a UDisc username or handle. A new player shows their real first name, plus last initial if that fir [... OWNER_RULES.md L73]
- Live casual round: the map defaults to the hole after the hole most recently scored for that viewer.
- Arcade: menu button only in the header (no Cart or Round pills); no empty panels; games must match their originals in difficulty, progression and scoring and be intuitive on every control surface.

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

### 5. AKS / Cart
- Out of scope for this pass. Preserve existing Cart, Opal, Matrix, UV and firmware state. No device or Supabase-log actions performed.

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
- L411: 2026-12-13 PT | Quick Round custom-host route repair | Authorized release follow-up fixed the hbnf-arcade custom host so `/me.js` is served locally instead of redirected to a 404 path. Deployed without Opal/cart access; physical acceptance [...]
- L419: 2026-12-13 PT | Unified overlay behavior | Implemented the expert recommendation that persistent tools and menus share one interaction contract: explicit dialog semantics, backdrop/Escape dismissal, focus return, scroll containment, and pre [...]
- L435: 2026-12-14 — Reserve separate right-edge control zones - Decision: keep Cart centered on the right edge and place Quick Round in a separate upper zone with a fixed gap, preventing overlapping hit targets at the same viewport size.
- L437: 2026-12-14 — Protect edge-control spacing on short screens - Decision: below 600px viewport height, Quick Round moves to an upper 16% band while Cart stays centered, preventing edge-control overlap on compact-height devices.
- L439: 2026-12-14 — Hide competing edge controls while Quick Round is open - Decision: the native Quick Round tray owns the interaction layer while open; Cart and the Quick Round handle are hidden/non-interactive until the tray closes.
