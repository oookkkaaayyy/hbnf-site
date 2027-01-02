# Context pack: lr (Local Roots events site and Layout Builder (oookkkaaayyy/local-roots))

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

### Public surfaces (nonnegotiable)
- No explanatory sentences, summaries, taglines, blurbs, helper captions or instructional filler on any public site, tool, page or brand material. Data and short factual labels only.
- Brand: Cabin font, desert/earth palette, no serif, no blue. D&U logo uses the LR dark ink color.
- One screen without scrolling by default (width, columns, compact sizing); scroll only when genuinely too small. Works on iPhone, iPad Pro, iPad mini (iOS 12) and desktop.
- NO NEW PAGES or sub-screens. Extra details or tools pop up over the current display or expand in place.
- Core data (distance, difficulty, par) small and integrated with its item; never boxed cards that look like or compete with controls, never larger than the tools.
- Never overstate what the stencil tool or any feature can do in UI, previews or screenshots; show real output; label mocked content plainly.
- LAYOUT BUILDER AUTO BUILD: short, intuitive basket-to-next-pad walks; play in sections, never repeatedly end to end; judge each hole against those before AND after.
- LAYOUT BUILDER AUTO BUILD, glow: never suggest pads or baskets 2 to 5 (down the hill, dangerous) except basket 5; all stay selectable. Pickers in numerical order; names are "[number] main" (also short, long), never "Main [number]".
- LAYOUT BUILDER UI HIERARCHY: one primary action per screen, secondary actions quiet, no walls of same-sized buttons; a hole-editing state looks unmistakably different from the layout screen.
- LAYOUT BUILDER PLAIN LANGUAGE: no technical or backend terms in main views (playability, estimates, target stats, data provenance); details behind a Details pop-up. Audience is brand-new users.

### Engineering
- LAYOUT GUARD: before a UI claim or deploy, verify every affected page, state and viewport. Run the guard scoped to affected pages; run full `npm run guard:layout` when shared styles, tokens, components, guard tooling or multiple sites change.
- Layout guard results: a clean scoped run gates an isolated release; unrelated failures block only if shared code changed. Report exact commands, results and out-of-scope findings. Add new pages and states to `scripts/layout_guard/sites.mjs`.
- Sites outside the layout guard: targeted tests plus rendered phone and desktop inspection. Mission Control deploys use `mc_v3/deploy_gate.sh`.
- Claude owns UX/UI and engineering across LR, D&U and HBNF. Surgical root-cause fix over observe-and-repeat. Rebuild rather than polish a bad foundation.
- Automation is lean plain scripts on free services, not AI. At most one notification per real incident.
- Prompts for ChatGPT/Codex/Claude: self-contained, no setup from him, say Work, Codex or regular Chat. Include end goal, metric now vs target, this pass, time budget, stop rule (two zero-progress passes), short report.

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

### 2. Local Roots
#### Live now
- Public navigation focus/close behavior, Weather, D&U studio download behavior, route identity, shared decision dialogs and admin workflows are released through PRs #488-#496.
- PR #495 released shared `DecisionDialog` for review resolution and D&U destructive gallery actions. PR #496 merged `25e3b21d8a79b38fd5f6faa893acf7e7258dc453`: explicit `type="submit"` for [... LEDGER.md L37]
- PR #497 merged `c425161d5942d1a4fac15fb272d1293bd8a074b`: completed explicit submit/non-submit semantics in the remaining Local Roots and D&U admin forms. Checks passed and custom-domain r [... LEDGER.md L38]
- PR #498 merged `7785176141a6dfa052718629ca0fa29d24a83c53`: Layout Builder Quick now exposes explicit Build holes / Enter scores modes, and holes can be reordered from the left drag handle [... LEDGER.md L39]
- 2026-12-28 PT: Event pipeline (Supabase wtymjxscneufjlkkywyg), owner-directed: policy v3; lr_public_events() hides unpinned upcoming events unconfirmed 21 days (pin_visible; pinned Morley [... LEDGER.md L40]
- 2027-01-01: Supabase usage rows removed; usage API answers 403 "not available yet", actual use confirms (live call 14:24 PT).
#### Open
- Event pipeline: Morley Field Classic and Cowtown Throwdown unconfirmed (pinned visible); about 21 coverage gaps need dated sources; 8 pattern series end 2027-01-31 unless re-verified; 27 s [... LEDGER.md L43]
- Continue expert review by affected surface only. Preserve public-site no-filler copy, Cabin/earth palette, iOS 12 compatibility and no-new-page rule.
- ChatGPT routing verified; details in SESSION_LOG.md.
#### Rollback
- Prior Pages rollback for PR #496: `310625b0.local-roots.pages.dev`.

## Continuation (continue/lr.md)
Updated: 2026-12-28 PT. Authority: LEDGER.md section 2. Repos oookkkaaayyy/local-roots (public; Pages deploys main) and Supabase wtymjxscneufjlkkywyg.

### State
- Site: local-roots #519 (main 9492ce7) removed the on-site stale notice; prod deploy 7423d0d6, rollback b2387965-7d70-47c4-ac32-b9c574c754bd. No release receipt (owner approved).
- Events: policy v3; lr_public_events() hides unpinned upcoming events unconfirmed 21 days (pin_visible overrides; lr_hidden_stale_events lists them). Pinned: Morley Field Classic, Cowtown Throwdown. 8 pattern series end 2027-01-31.
- Tracking: lr_coverage_overview, lr_review_digest. Weekly sweep trig_018hwTcnMptPRi9vn6MfXtM5 (Mon 6:41 PT) is the only recurring run.

### Artifacts
- Supabase views lr_coverage_overview, lr_review_digest, lr_hidden_stale_events; policy row lr_publication_policy v3; PR local-roots#519.

### Open
1. Confirm Morley Field Classic and Cowtown Throwdown (Cow Town Classic, Mar 6 Prado?).
2. About 21 coverage gaps need dated sources (El Dorado PDGA Tuesday, Yucaipa, Ventura, Altitude, Dog Haus Wed, LA Nomads, LA Beer League, Mojave Narrows, Big Bear).
3. 27 integrity_staging_unhealthy review items uninvestigated.
4. Supabase usage rows: code complete, waiting on Supabase. Usage API (alpha) answers 403 "not available yet", actual use confirms (2027-01-01); other public projects report the same. No date found. Monday sweep step 10 checks and tells Andrew once when rows appear (approved 2027-01-01). No bookmark or typed copy; he uses the Supabase usage page.

### Constraints
- No scraping of PDGA/UDisc/DGS; course or venue required to publish; public text is consumer language; never hide by judgment, only by the 21-day rule or owner pin; no new recurring cost without approval.

### Next step
Mon 2027-01-04 sweep; review its hidden-listings report.

## Newest decisions for this lane (DECISIONS.md line refs; read a clipped entry in full before relying on it)
- L548: 2026-12-28 | lr | Keep listings fresh by checking often; no visitor-facing "details may be out of date" notice ("it looks sloppy and amateurish"). Notice removed (local-roots #519).
- L549: 2026-12-28 | lr | Escondido has one course; use Kit Carson Park.
- L550: 2026-12-28 | lr | Approved coverage watchlist plus weekly gap report. Declined: data-license agreements with UDisc/PDGA/DGS, organizer claim flow, club calendar feeds, Facebook group-admin route.
- L551: 2026-12-28 | lr | Approved merging local-roots #519 without the release receipt, and approved the systemic freshness fix (DB hides unconfirmed listings after 21 days, owner pin override, Thursday task deleted, review digest, policy v3). War [...]
- L561: 2027-01-01 | lr | Approved adding the Supabase usage-rows check to the Monday event sweep ("Yes"). Bookmark and typed-copy options not built.
