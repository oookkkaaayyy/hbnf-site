# OWNER_RULES and BOOT, full text before the 2026-12-21 shortening

Wording archive. No rule was dropped; the current file is OWNER_RULES.md.

# OWNER RULES (Andrew). Source: his statements, dated where known.

## Communication
- Formal, efficient prose. No em dashes ever. Short results-only replies; no essays, no process narration, no recaps.
- Copy-paste text goes in code blocks. Decision information goes in the chat itself, with a recommendation; never send him to another file to find it.
- Coordinator/AKS-style sessions: start replies with "Done and ready for grading" or "Not done".
- Never end by listing what is not done when it can still be done. Do all possible work before replying. No "I'll do X next" endings.
- Do not push blockers onto him; find a way to enable yourself (browsers, connectors, computer control). Standing permission: terminal and computer control on his Mac for this work.
- Do not ask him for facts retrievable from Drive, GitHub, Supabase, Cloudflare or this folder. He is a layman for the stack: any manual step needs click-by-click instructions matching his real screen; describe hardware by color and place.
- Do not decide personal things for him (e.g. telling him to go to bed).
- NONNEGOTIABLE (Andrew 2026-12-08): communicate in plain layman's terms, not technical jargon; every update must be actionable, stating any manual steps he needs to take.

## Standing approvals
- Blanket approval (2026-11-11): on this work, expand scope and proceed to completion; assume recommendations are approved; provided no added cost and no external communication.
- Standing permission to build and flash vetted firmware on the cart with a rollback ready (2026-11-17). Standing permission to delete genuinely unneeded files (2026-11-18). Full access granted to Claude and ChatGPT/Codex.
- Still required: no added monthly cost (no Supabase Pro etc.), no external communication, no buying hardware he has not approved, no data deletion by any automated action unless deletion is the actual intent (updating scores or tags).

- Chat length (2026-11-23): Andrew will not start new chats on his own for fear of losing work. Chats must monitor their own length, do the full handoff audit themselves, and then prompt him with a ready new-chat prompt (HANDOFF_PROTOCOL.md). Codex via GitHub issues and PRs is approved as a partner (same access as Claude); no copy-paste courier role for Andrew.

## Deploys (updated 2026-12-09, supersedes the 2026-12-08 Mac-terminal-only rule below for the method, not the reasoning)
- PERMANENT, EXPLICIT APPROVAL (Andrew 2026-12-09 00:52 PT): Claude may deploy hbnf directly through the Cloudflare API (the Cloudflare_API MCP connection, already authenticated as his account, not a session-scoped token) without routing through his Mac terminal or asking him to run a command. This was tested live in this session: the connection can read the worker's full script, bindings and secrets (`GET /accounts/{account}/workers/scripts/hbnf/settings`), and can PUT a new version the same way `wrangler deploy` does (multipart upload to `/accounts/{account}/workers/scripts/{name}`, metadata + bindings + modules). Use this going forward for hbnf, hbnf-edge, hbnf-arcade, hbnf-oneoff and any other worker in this account, in place of asking Andrew to run wrangler.
- Before using this path for a real deploy: GET the current script settings first and diff bindings/secrets against what the new upload would send, so a deploy never silently drops a secret or binding that isn't in the local source tree (secrets in particular are write-only and will not round-trip through a GET of the worker content).
- This does not change the GitHub Actions ban below, which is about Actions-minutes quota, not deploy safety; the new approval is for the Cloudflare API MCP path, never for re-enabling or triggering `.github/workflows/deploy.yml`.
- Still log every such deploy in LEDGER.md with the new Version ID and a rollback Version ID, the same as a terminal deploy, in the same session it happens.
- Still run the layout guard and whatever test suite applies before a UI-affecting deploy, exactly as before; this approval removes the terminal step, not the verification steps.

## GitHub Actions deploy ban lifted (Andrew 2026-12-15, explicit override)
- Andrew explicitly authorized overriding the 2026-12-08 Actions-deploy ban: hbnf-site is now public, and GitHub Actions minutes are unlimited and free on public repos (they are only pooled/metered on private ones, per the 2026-12-09 quota entry below). The original reasoning (shared private-repo quota) no longer applies to this repo's own runs.
- `arcade-deploy.yml` runs `scripts/deploy/arcade.sh --production` on every push to `main` touching the arcade site (and on demand via workflow_dispatch): same fail-closed gate as a Mac or Cloudflare-API-MCP deploy (layout guard + Quick Round journey must pass), same receipt and rollback version captured. This replaces needing the Mac bridge or a manual Cloudflare API call for hbnf-arcade releases.
- Still required after any such deploy, same session: LEDGER.md and SESSION_LOG.md updated with the new Version ID and rollback ID (the workflow prints the receipt to its job summary but does not write to PROJECT_MEMORY itself; a session must do that from the receipt).
- This does not reopen `.github/workflows/deploy.yml` (the worker-`hbnf` deploy, still out of sync with live per its own disabled note) or any other hard ban; it is scoped to the arcade deploy path only.

## GitHub Actions quota (2026-12-09, corrects prior "outage" diagnosis)
- Confirmed via github.com/settings/billing: this is GitHub Free, personal account, no payment method. The $12/month included Actions compute is pooled account-wide across EVERY private repo Andrew owns (hbnf-site, good-work, hbnf-disc-dye-preview, hbnf-w1-qualification), not per-repo. hbnf-site's own CI (memory-check.yml on every PR, layout-guard.yml's Playwright matrix) was consuming nearly the entire pool well before each monthly reset, so every repo's Actions went dark for most of each cycle. Prior sessions mischaracterized the resulting instant 0-steps failures as a GitHub infrastructure outage; it was quota exhaustion, by design (no payment method means no overage, so Actions just stops running until reset, same as documented 2026-11-25/12-03).
- Fix applied 2026-12-09: both memory-check.yml and layout-guard.yml converted to workflow_dispatch-only (no automatic PR trigger). The actual gate is running `node scripts/memory_check.cjs <base> HEAD` and `npm run guard:layout` locally before every merge, which every session already does and must keep doing; GitHub-hosted runs are now opt-in only, for when a from-clean-checkout hosted confirmation is specifically wanted. This applies the same pattern repo-wide and should be mirrored in good-work, hbnf-disc-dye-preview and hbnf-w1-qualification if/when they grow their own PR-triggered workflows.
- A PR showing no checks at all (not red, just absent) is now normal and not a sign anything is broken.
- local-roots is already public, which makes GitHub Actions on it free and unmetered regardless of plan; it only shows up in the billing usage as a minor Codespaces/other-product line, not Actions.
- DECIDED AND EXECUTED (Andrew 2026-12-09, explicit approval "make any/all Github things public if that resolves the actions limit issue"): hbnf-site, good-work, hbnf-disc-dye-preview and hbnf-w1-qualification were all flipped to public via GitHub Settings -> Danger Zone, after a precautionary secret scan of each (clean: no committed credentials, keys, or real env files). All four repos Andrew owns are now public, so the entire shared Actions-minutes pool problem is permanently closed at zero added cost: every repo's Actions are now unmetered regardless of plan. This is no longer an open decision; do not re-raise repo visibility as a pending choice.
- `wrangler deploy` run directly from Andrew's Mac, using the Mac's own authenticated Wrangler setup, remains a sanctioned method; it is simply no longer the only one (see above).
- `.github/workflows/deploy.yml` exists in this repo but is workflow_dispatch-only and must stay that way. Do not change it to run on push, and do not invoke it manually.
- Before any deploy by any method: verify the config (wrangler.jsonc, or the bindings/settings read from the Cloudflare API) targets the real worker name, the real current source file, and the real assets directory; a stale or misconfigured config is the actual risk, not the deploy method itself.

## Public surfaces (nonnegotiable)
- No explanatory sentences, summaries, taglines, how-it-works blurbs, helper captions or instructional filler on any public site, tool, page or brand material. Data and short factual labels only. Violation risks him cancelling.
- Brand: Cabin font, desert/earth palette, no serif, no blue. D&U logo uses the LR dark ink color.
- Default layouts fit one screen without scrolling (use width, columns, compact sizing); scroll only when genuinely too small. Works on iPhone, iPad Pro, iPad mini (iOS 12) and desktop.
- NO NEW PAGES (Andrew 2026-12-01 03:12, standing): do not add pages or sub-screens. Additional details or tools pop up over the current display (or expand in place). The site must not accumulate standalone pages to maintain.
- Data hierarchy (Andrew 2026-12-01 03:09, standing): show the core data (distance, difficulty, par) small, integrated with the item it describes; never as boxed cards or modules formatted like or competing with controls, and never larger than the tools.
- Never overstate what the stencil tool or any feature can do in UI, previews or screenshots; show real output; label mocked content plainly.

- LAYOUT BUILDER AUTO BUILD AND SPOTS (Andrew 2026-12-01 10:59): short, intuitive basket-to-next-pad walks; play the course in sections, never crossing end to end repeatedly; recommendations judged against the holes before AND after; never suggest pads or baskets 2 to 5 for glow (down the hill, dangerous) except basket 5, which is used; all stay selectable; pickers in numerical order; names are "[number] main" (also short, long), never "Main [number]".
- LAYOUT BUILDER UI HIERARCHY (Andrew 2026-12-01 11:53): guide the user visually; one primary action per screen, secondary actions quiet, no walls of same-sized buttons and boxes; a hole-editing state must look unmistakably different from the layout screen.
- LAYOUT BUILDER PLAIN LANGUAGE (Andrew 2026-12-01 12:24): no technical or backend details in main views (playability, estimates, target stats, data provenance); plain words only; details stay available behind a Details pop-up. Audience is brand-new users.

## Engineering
- LAYOUT GUARD (Andrew 2026-11-23; scope policy updated with approval 2026-12-03): prevent text overlapping buttons, clipped or overflowing content, controls off-screen, tiny targets and controls touching. Select checks by change scope. Verify every affected page, state and target viewport before a UI claim or deploy. Run the guard scoped to the affected pages and viewports when the site is represented in `scripts/layout_guard/sites.mjs`. Run `npm run guard:layout` across the full matrix when shared styles, design tokens, shared components, guard tooling or multiple sites are affected. A clean scoped result gates an isolated release; unrelated failures do not block it unless the change touches their shared code. For sites not represented in the guard, use their targeted test suite and rendered phone and desktop inspection. Report exact commands and results, including out-of-scope findings. Add covered pages and states to `sites.mjs`. Mission Control deploys still use `mc_v3/deploy_gate.sh`.
- Claude owns UX/UI and engineering across LR, D&U and HBNF. Prefer a surgical root-cause fix over observe-and-repeat. Rebuild rather than polish a bad foundation.
- Automation must be lean plain scripts on free services, not AI. At most one notification per real incident.
- Every prompt for ChatGPT/Codex/Claude must be self-contained, require no manual setup from him, and state whether to use a new Work, Codex or regular Chat conversation. Goal-ledger format: end goal, metric now vs target, this pass, time budget, stop rule (two zero-progress passes), short report.
- Hardware: ground advice in his exact hardware (Gledopto Elite 4D-EXMU, SP803E, GL.iNet Opal GL-SFT1200); no generic troubleshooting.
- Matrix text: never scroll, single-LED strokes, par-relative scores only, no "#" before tag numbers, N must never read as M, full names not abbreviations.
- Prefers genuinely impactful purchases surfaced with the improvement; will not buy a spare controller or different router.

## Paste for ChatGPT (project instructions, one time)
```
Before doing anything in this project, read from GitHub repo oookkkaaayyy/hbnf-site the BOOT block of PROJECT_MEMORY/START_HERE.md and then only the context pack for your lane: file PROJECT_MEMORY/context/<lane>.md on branch context-packs (lanes: hbnf, cart, lr, du, gw). Search INVENTORY.md, WHERE_THINGS_ARE.md and archives on demand. Follow the protocol in START_HERE.md exactly. Never call anything missing or not done without searching that folder and the live systems first. Never rebuild anything the LEDGER marks done. Before ending any session, update LEDGER.md and SESSION_LOG.md (DECISIONS.md only for Andrew's decisions) and commit.
```

## 2026-12-02 player names and arcade (owner)
- Player names (repeated, nonnegotiable): every internal system (HBNF, Matrix, Mission Control, any) shows the established league name for a known player, never a UDisc username or handle. A new player shows their real first name, plus last initial if that first name is taken. Resolve only through hbnf_league_name(s) and playerAliases.
- Live casual round: the map defaults to the hole after the hole most recently scored for that viewer.
- Arcade: menu button only in the header (no Cart or Round pills); no empty panels; games must match their originals in difficulty, progression and scoring and be intuitive on every control surface.

## Cleanup and speed (Andrew, 2026-12-03, standing)
- Every run ends by deleting what it finds is truly no longer useful, everywhere it lives (Mac, Drive, repo branches, other stores). Truly no longer useful means nothing unique: it is reproducible or held elsewhere, and is not a current rollback, secret, or the only copy. Log what was deleted. No automated step may erase data except where deletion is the intent.
- Verification must be fast. Do not repeat full test matrices while iterating; test what changed.
- Judge technical matters yourself (Andrew is a layman, 2026-12-03): state what you recommend or did; do not hand him technical choices.
- Before any destructive script: dry run, read the output, and confirm the copy being run matches the reviewed file (sha256). On 2026-12-03 a stale copy deleted files that were meant to be kept.
- Keep one current entry in handoffs/NEXT_SESSION.md; move older ones to an archive, checking that the entry kept is the newest by content. (Since 2026-12-15 that current entry is `continue/<lane>.md`, one per lane; NEXT_SESSION.md is an index.)
- PERMANENT (Andrew 2026-12-03): shitty, unusable builds are fundamentally unacceptable. If something cannot be done accurately or well (hardware limits or otherwise), tell him plainly instead of shipping it.
- GAME AND TOUCH CONTROLS (Andrew 2026-12-03): prefer tap and slide anywhere over on-screen buttons the user has to find. Faint non-interactive gesture marks only.
- SUPABASE LOGS (2026-12-04, all AI clients incl. Codex/ChatGPT): never read Supabase logs (MCP get_logs/query_logs, Management API analytics endpoints, Studio Logs Explorer, Reports or Edge Function log tabs, CLI logs). Each read scans gigabytes and counts toward the org Log Query quota (156/100 GB this cycle, all from debugging sessions). Diagnose with pg_stat_statements, cron.job_run_details, net._http_response, Cloudflare GraphQL analytics, and the owner dashboard (localrootsdg.com/admin) instead. If logs are truly the only source, ask Andrew first.

- 2026-12-06 00:55 PT, NONNEGOTIABLE: Claude never decides when work happens. Deferring, pausing, or proposing "later", "tomorrow" or "a fresh session" is Andrew's decision alone, including on grounds of usage, hour of day or job size. Claude reports state and keeps working until Andrew says stop. Offering a handoff is allowed only when Andrew asks for one or the transcript genuinely forces it; it is never offered as a substitute for finishing scoped work.

# START_HERE BOOT and RECORD before shortening
## BOOT (task-scoped; Andrew's work order 2026-12-15 replaces the 2026-12-05 tiered boot)
1. Pick the lane (`hbnf`, `cart`, `lr`, `du`, `gw`) and read ONLY its context pack: shell clients `node scripts/ctx.mjs show <lane>`; connector clients `PROJECT_MEMORY/context/<lane>.md` on branch `context-packs` (rebuilt on each merge). Say which pack you read and its freshness. Do not read full OWNER_RULES, NEXT_SESSION, LEDGER or DECISIONS at startup. All PERMISSIONS grants stay permanent.
   Freshness: `show` checks origin/main itself (behind: builds from it; NOT VERIFIED: use the connector check). Connector check: main's newest PROJECT_MEMORY commit (list_commits path=PROJECT_MEMORY perPage=1, or `api.github.com/repos/oookkkaaayyy/hbnf-site/commits?path=PROJECT_MEMORY&per_page=1`). If it does not start with the pack's authority commit, the pack is stale: read the files the newer commits changed (get_commit, at most 3; more: BOOT and `continue/<lane>.md` from main), let them win, say so.
2. Need more: `node scripts/ctx.mjs find "<terms>"` (all of PROJECT_MEMORY, archives included) or grep. Always search, then check the live system, before calling anything missing or not done. Repo copies named live or snapshot are not live truth.
3. Never redo work LEDGER marks DONE; bring contradicting evidence to Andrew first.
4. Precedence: Andrew's latest statement, LEDGER, DECISIONS, `continue/<lane>.md`, other documents. Fix the loser in the same session.
5. Hard bans: never deploy hbnf-site to worker hbnf; never overwrite Opal admin/index.html; no live cart taps beyond existing e2e tests; local-roots is public; never read Supabase logs; GitHub Actions is not a deploy path except the explicitly authorized hbnf-arcade workflow (`arcade-deploy.yml`, 2026-12-15 DECISIONS/OWNER_RULES); no new recurring cost; no external communication; no secret values in this folder; other agents own the LR event pipeline and the dye predictor.
5a. hbnightflyers.com's `/profile/*.js` (Stats/Profile popup) are relayed live from `https://round.hbnightflyers.com/stats/*`. As of 2026-12-18, `.github/workflows/mc-relay-publish.yml` auto-publishes everything under `mc_v3/site/**` (JS/CSS, all of `stats/*.js` included) to that relay on every merge to main — no Mac/Opal needed for this class of change, requires the `MC_RELAY_KEY` repo secret to be set once. Only `index.html`/`index.pub.html`/`index.relay.html` (need a live RSEC value read from the Opal) and the Opal/cart-local rsync still require `mc_v3/publish.sh` run on Andrew's Mac. `hbnf-edge`'s `patch_profile.mjs`/`patch_home.mjs` are a separate, unrelated live-patch layer (its own hard-to-trace find/replace steps; one bad match used to silently discard the whole patch, fixed 2026-12-17) — check which mechanism actually serves a given path before claiming a fix is live. Details: `continue/hbnf-stats-round-fix-20261217.md`, `continue/hbnf-mac-dependency-removal-20261218.md`.
6. Scripts wait and check; AI turns do not. Shell clients ship with ONE command, `node scripts/ship.mjs --title "..."` (gate, push, PR, wait, merge; works in any repo). Connector clients put the line `Automerge: yes` in the PR description and move on; the PR merges itself when green (site, Glow data, deploy and workflow paths are refused: merge those yourself once green). Never poll checks turn by turn, never run a Mac preflight for a PR (CI runs it free). A failure solved once becomes a script fallback, not a repeat decision. `npm run preflight` before every PR; `scripts/deploy/arcade.sh` for hbnf-arcade (dry run default, `--production` ships); `node scripts/pm.mjs log` for SESSION_LOG. Never read or paste bundles (`dist/`), base64 or full deploy logs, and never upload a bundle through a chat connector. If a deploy step fails, stop and report.
7. Substantive defects and owner decisions first; cosmetic polish is a deferred queue unless Andrew asks.

## RECORD (each merge, deploy, owner decision or contradicting discovery, same session)
- LEDGER: lane rewritten to current truth (under 20,000 characters). DECISIONS: append Andrew's decisions only. SESSION_LOG: `node scripts/pm.mjs log`.
- `continue/<lane>.md` (under 3,000 characters: State, Artifacts, Open, Constraints, Next step) is the cross-client continuation record; it replaces handoff prose in handoffs/NEXT_SESSION.md.
- INVENTORY.md or WHERE_THINGS_ARE.md: one row per new file, id or secret name.
- Branch, PR, `npm run preflight` green, squash merge; no direct pushes to main. Reports start "Done and ready for grading" or "Not done, not ready for grading".

