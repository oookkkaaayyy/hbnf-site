# Context pack: hbnf (HBNF league site, Quick Round, Arcade worker, Stats)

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

### Public surfaces (nonnegotiable)
- No explanatory sentences, summaries, taglines, how-it-works blurbs, helper captions or instructional filler on any public site, tool, page or brand material. Data and short factual labels only. Violation risks him cancelling.
- Brand: Cabin font, desert/earth palette, no serif, no blue. D&U logo uses the LR dark ink color.
- Default layouts fit one screen without scrolling (use width, columns, compact sizing); scroll only when genuinely too small. Works on iPhone, iPad Pro, iPad mini (iOS 12) and desktop.
- NO NEW PAGES (Andrew 2026-12-01 03:12, standing): do not add pages or sub-screens. Additional details or tools pop up over the current display (or expand in place). The site must not accumulate standalone pages to maintain.
- Data hierarchy (Andrew 2026-12-01 03:09, standing): show the core data (distance, difficulty, par) small, integrated with the item it describes; never as boxed cards or modules formatted like or competing with controls, and never larger than the tools.
- Never overstate what the stencil tool or any feature can do in UI, previews or screenshots; show real output; label mocked content plainly.

- LAYOUT BUILDER UI HIERARCHY (Andrew 2026-12-01 11:53): guide the user visually; one primary action per screen, secondary actions quiet, no walls of same-sized buttons and boxes; a hole-editing state must look unmistakably different from the layout screen.
- LAYOUT BUILDER PLAIN LANGUAGE (Andrew 2026-12-01 12:24): no technical or backend details in main views (playability, estimates, target stats, data provenance); plain words only; details stay available behind a Details pop-up. Audience is brand-new users.

### Engineering
- LAYOUT GUARD (Andrew 2026-11-23; scope policy updated with approval 2026-12-03): prevent text overlapping buttons, clipped or overflowing content, controls off-screen, tiny targets and controls touching. Select checks by change scope. Verify every affected p [... OWNER_RULES.md L59]
- Claude owns UX/UI and engineering across LR, D&U and HBNF. Prefer a surgical root-cause fix over observe-and-repeat. Rebuild rather than polish a bad foundation.
- Automation must be lean plain scripts on free services, not AI. At most one notification per real incident.
- Every prompt for ChatGPT/Codex/Claude must be self-contained, require no manual setup from him, and state whether to use a new Work, Codex or regular Chat conversation. Goal-ledger format: end goal, metric now vs target, this pass, time budget, stop rule (tw [... OWNER_RULES.md L62]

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

### 1. HBNF
#### Live now
- Quick Round tray (focus, menu exclusion, live-board, score/hole entry, basket/tee defaults) released across PRs #871 onward; Cart/edge handles hidden while tray is open.
- Shared site menu has stable dialog semantics, initial focus, Tab/Shift-Tab containment, opener `aria-expanded`/`aria-controls`, and focus restoration.
- Arcade popup/pause focus, route manifest, Stats offline fallback, admin merge confirmation: stable, controlled in-surface UI. Worker version/rollback: LEDGER_ARCHIVE_20261216.md.
- 2026-12-15 PT: Quick Round scoring on the main screen (PR #993, main `29af325`): canonical pad/basket model, setup-only tray, home Live card becomes a scorecard. Merged and deployed, see r [... LEDGER.md L16]
- 2026-12-17 07:03 UTC (2026-12-16 PT): PR #1013 merged (`287368a`): 5/6 owner-reported home bugs fixed (me.js/holemap.js/holemap.css). Full detail: LEDGER_ARCHIVE_20261216.md. Rollback belo [... LEDGER.md L17]
- 2026-12-15 18:24 PT: PR #1002 (`2e5a394`) fixes the Glow home map default to the signed-in player's own team hole via `glowHole(rows)` in `mc_v3/site/me.js`.
- 2026-12-15 PT: wrong basket labels root-caused and fixed (single-match guard, `69544aa3`). Full detail: LEDGER_ARCHIVE_20261216.md.
- 2026-12-15 PT: PR #1005 merged (`38cc867`), live Glow score-slot feed + pull safety, deployed. Full detail: LEDGER_ARCHIVE_20261216.md.
- 2026-12-17 00:26 UTC: PR #1007 merged (`315ece9`), tag confirmation (`#tags` organizer tray), deployed as hbnf-arcade `050828e3-e10e-4016-bc8c-f76ad1b3b1cb`; owner device check pending. Fu [... LEDGER.md L21]
- 2026-12-17 PT: PR #1011 merged (`cab3cdc`), mobile tap race fix, deployed as hbnf-arcade `acbc93ec-a822-45c2-9e96-a1a74b0eff1e`. Full detail: LEDGER_ARCHIVE_20261216.md.
- 2026-12-18/19 PT: Map/team gate (`!!x.eventId`) was wrong; PR #1020 builds it from holedata.js's HBD.L instead, no GPS needed. 13/15 untracked rounds fixed, live-verified. Detail: SESSION_ [... LEDGER.md L23]
- 2026-12-19 PT: Phase 2 Opal pull model: live on the real Opal's cron now (fixed DNS self-loop + binary-HTTPS mangling found on real hardware). Detail: SESSION_LOG, continue/hbnf-mac-depend [... LEDGER.md L24]
#### Open
- Unified operations (post-#1005): rehearsal/release. See `continue/hbnf.md` and `handoffs/HBNF_UNIFIED_OPERATIONS_20261216.md`.
- Owner device check pending: `#tags` organizer tray, player tag-confirmation prompt, and the new Glow payout line.
- Expert-recommendation program active across HBNF/LR/D&U; owner grading/device matrix separate (BACKLOG).
- (PR #1013 full detail de-duplicated into ### Live now above; see LEDGER_ARCHIVE_20261216.md)
#### Rollbacks
- Quick Round/unified-ops: live Version `76992694-04a4-4c2b-a920-9e88a511c4a5`; rollback `70839393-9939-46af-a387-5ddd22f20023` (`npx wrangler rollback 70839393-9939-46af-a387-5ddd22f20023 - [... LEDGER.md L31]
- Tag confirmation: live Version `050828e3-e10e-4016-bc8c-f76ad1b3b1cb`; rollback `9567b91e-c9d5-471e-b464-981ae892ae67` (`npx wrangler rollback 9567b91e-c9d5-471e-b464-981ae892ae67 --name h [... LEDGER.md L32]
- Glow payout: live Version `6fab6b14-f3e7-41fd-9139-a9b5fc9e394c`; rollback `2546932a-c40b-4798-901e-43e5b5d853a5` (`npx wrangler rollback 2546932a-c40b-4798-901e-43e5b5d853a5 --name hbnf-a [... LEDGER.md L33]
- Tap-scroll fix: live Version `acbc93ec-a822-45c2-9e96-a1a74b0eff1e`; rollback `d5f07a84-c832-4628-aff0-97d6bc42e5f4` (`npx wrangler rollback d5f07a84-c832-4628-aff0-97d6bc42e5f4 --name hbn [... LEDGER.md L34]
- 5-of-6 UI bugs fix: live Version `b7df8bae-3cd0-4031-9e75-9130d550e52f`; rollback `86e1d2c2-784a-4328-8680-49926d586cb8` (`npx wrangler rollback 86e1d2c2-784a-4328-8680-49926d586cb8 --name [... LEDGER.md L35]
- HBNF release rollback chain is recorded in INVENTORY and the relevant PR entries in DECISIONS/SESSION_LOG. Do not deploy from stored `worker/live` copies.

## Continuation (continue/hbnf.md)
Updated 2026-12-17 PT. Authority: LEDGER §1.

### State
- #1005-#1013: live slots, tag confirm, Glow payout, tap-scroll, 5/6 UI bugs; all live, LEDGER §1.
- 6th UI bug (text size) fixed on Mac, redeployed (hbnf `cb37d2c4`).
- Device check pending (6 items, LEDGER §1).

### Artifacts
- Handoff: `handoffs/HBNF_UNIFIED_OPERATIONS_20261216.md`
- `mc_v3/sql/`; `mc_v3/site/{me.js,holemap.js}`

### Constraints
UDisc sole official scoring; no re-research, origin hbnf deploy, Supabase logs, added cost. Arcade Actions only.

### Open
Device check; rehearsal/release; sign-in TBD.

### Next step
Device check, rehearsal/release.

## Newest decisions for this lane (DECISIONS.md line refs; read a clipped entry in full before relying on it)
- L500: 2026-12-15 PT | GitHub Actions deploy ban lifted for hbnf-arcade | Andrew explicitly overrode the 2026-12-08 "GitHub Actions is BANNED as a deploy path" rule: hbnf-site is now public, Actions minutes are free and unlimited on public repos ( [...]
- L501: 2026-12-15 PT | Ship Quick Round with the freeze fixed, track the remaining click race | Andrew: "1. Go" — ship now with the detached-focus freeze fix in, and track the remaining iPhone/iPad actionability-timeout race (re-scoring an already [...]
- L502: 2026-12-16 PT | Official scoring and unified league operations | UDisc is and must always be the scoring surface for official HBNF rounds. HBNF official score entry is excluded unless a supported reliable live write-through to UDisc becomes [...]
- L503: 2026-12-16 PT | HBNF ownership transfer | Andrew directed HBNF overhaul handoff to Claude; the originating ChatGPT conversation is reserved for the Mac-to-ChatGPT connection. Preserve the existing HBNF plan and draft PR, no competing work o [...]
- L504: 2026-12-16 PT | HBNF player alias: Jose Salcedo = Pepe | Andrew: Jose Salcedo and Pepe are the same person; merge going forward and for last night's (2026-12-15) round. Applied live in league_state.state_json.glow.playerAliases ("Jose Salce [...]
