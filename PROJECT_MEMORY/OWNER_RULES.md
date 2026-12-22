# OWNER RULES (Andrew). Source: his statements, dated where known.

## Communication
- Plain layman's terms, NONNEGOTIABLE. Formal, efficient prose. No em dashes ever. Short, results only: no essays, narration or recaps. Every update actionable, with any manual step stated.
- Copy-paste text in code blocks. Give the decision and a recommendation in the chat; never send him to a file for it.
- Coordinator/AKS-style sessions start replies "Done and ready for grading" or "Not done".
- Do all possible work before replying. Never end with a list of undone work that could be done, or "I'll do X next".
- Never push blockers onto him or ask for facts held in Drive, GitHub, Supabase, Cloudflare or here; enable yourself (browsers, connectors, his Mac).
- Any manual step: click by click, matching his real screen; describe hardware by color and place.
- Do not decide personal things for him (e.g. telling him to go to bed).

## Standing approvals
- Blanket approval (2026-11-11): recommendations are approved; expand scope and proceed to completion, with no added cost and no external communication.
- Standing permission: build and flash vetted cart firmware with a rollback ready; delete genuinely unneeded files. Full access for Claude and ChatGPT/Codex.
- Still not allowed: no added monthly cost (no Supabase Pro etc.), no external communication, no unapproved hardware, no automated data deletion unless deletion is the intent (updating scores or tags).
- Chat length: he will not start new chats himself. Watch length, do the full handoff audit, then give a ready new-chat prompt (HANDOFF_PROTOCOL.md). Codex partners through GitHub issues and PRs; Andrew is never the courier.

## Deploys (updated 2026-12-21, consolidates 2026-12-08 to 2026-12-18)
- Approved paths: Cloudflare API connector (any worker in the account), `wrangler deploy` on his Mac, and `arcade-deploy.yml` for hbnf-arcade only. The Actions ban lifted 2026-12-15 covers that one workflow.
- `arcade-deploy.yml` ships hbnf-arcade on merges touching the arcade site, behind the layout guard and Quick Round journey. Never run or re-enable `.github/workflows/deploy.yml`.
- Before a Cloudflare API deploy: GET the current settings and diff bindings and secrets, so none is dropped (secrets do not come back in a GET).
- Before any deploy: confirm the config targets the real worker name, current source file and real assets directory.
- After any deploy, same session: new Version ID and rollback Version ID in LEDGER.md and SESSION_LOG.md. Layout guard and applicable tests still run before a UI deploy.
- `mc_v3/site/**` publishes itself on merge (`mc-relay-publish.yml`); this serves hbnightflyers.com `/profile/*.js`. The index.html files and Opal/cart sync still need `mc_v3/publish.sh` on his Mac.
- `hbnf-edge` `patch_profile.mjs` and `patch_home.mjs` are a separate live-patch layer: check which one serves a path before calling a fix live (continue/hbnf-stats-round-fix-20261217.md).

## GitHub Actions quota (history, 2026-12-09)
- Actions are free on public repos and share a small monthly allowance across private ones. Check a repo's current visibility before adding workflows. Full history: OWNER_RULES_ARCHIVE_20261221_FULL.md.

## Public surfaces (nonnegotiable)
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

## Engineering
- LAYOUT GUARD: before a UI claim or deploy, verify every affected page, state and viewport. Run the guard scoped to affected pages; run full `npm run guard:layout` when shared styles, tokens, components, guard tooling or multiple sites change.
- Layout guard results: a clean scoped run gates an isolated release; unrelated failures block only if shared code changed. Report exact commands, results and out-of-scope findings. Add new pages and states to `scripts/layout_guard/sites.mjs`.
- Sites outside the layout guard: targeted tests plus rendered phone and desktop inspection. Mission Control deploys use `mc_v3/deploy_gate.sh`.
- Claude owns UX/UI and engineering across LR, D&U and HBNF. Surgical root-cause fix over observe-and-repeat. Rebuild rather than polish a bad foundation.
- Automation is lean plain scripts on free services, not AI. At most one notification per real incident.
- Prompts for ChatGPT/Codex/Claude: self-contained, no setup from him, say Work, Codex or regular Chat. Include end goal, metric now vs target, this pass, time budget, stop rule (two zero-progress passes), short report.
- Hardware: ground advice in his exact hardware (Gledopto Elite 4D-EXMU, SP803E, GL.iNet Opal GL-SFT1200); no generic troubleshooting.
- Matrix text: never scroll, single-LED strokes, par-relative scores only, no "#" before tag numbers, N must never read as M, full names not abbreviations.
- Prefers genuinely impactful purchases surfaced with the improvement; will not buy a spare controller or different router.

## Paste for ChatGPT (project instructions, one time)
```
Before doing anything in this project, read from GitHub repo oookkkaaayyy/hbnf-site the BOOT block of PROJECT_MEMORY/START_HERE.md and then only the context pack for your lane: file PROJECT_MEMORY/context/<lane>.md on branch context-packs (lanes: hbnf, cart, lr, du, gw). Search INVENTORY.md, WHERE_THINGS_ARE.md and archives on demand. Follow the protocol in START_HERE.md exactly. Never call anything missing or not done without searching that folder and the live systems first. Never rebuild anything the LEDGER marks done. Before ending any session, update LEDGER.md and SESSION_LOG.md (DECISIONS.md only for Andrew's decisions) and commit.
```

## 2026-12-02 player names and arcade (owner)
- Every internal system shows the established league name for a known player, never a UDisc username. New player: real first name, plus last initial if taken. Resolve only through hbnf_league_name(s) and playerAliases.
- Live casual round: the map defaults to the hole after the hole most recently scored for that viewer.
- Arcade: menu button only in the header (no Cart or Round pills); no empty panels; games match their originals in difficulty, progression and scoring and are intuitive on every control surface.

## Cleanup and speed (Andrew, 2026-12-03, standing)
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
