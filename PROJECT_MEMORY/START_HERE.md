# START HERE (mandatory for every AI session: Claude, Claude Code, Duet, Cowork, ChatGPT, Codex)

PROJECT_MEMORY in oookkkaaayyy/hbnf-site is the single source of truth for HB Night Flyers (HBNF), the HBNF Cart, Local Roots (LR), Dyed & Unattached (D&U) and the HBNF-side record of Good Work. Good Work product authority lives in oookkkaaayyy/good-work-cloudflare (`governance/CONTEXT.md` first). Drive mirror pointer: folder 16Q4tghInjYsWIveQruPzR0bTU_6KYZLu, doc "START_HERE".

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

<!-- END BOOT: everything below is reference, read on demand -->

# REFERENCE

## Standing protocol (reference)
2. NEVER call something missing, unverified, broken or not done until you have (a) searched this folder (grep), (b) searched the chat history and Drive for the topic, and (c) read the live system (Cloudflare, Supabase, device). Repo copies named live, snapshot or stored are NOT live truth.
3. NEVER rebuild, redo or re-verify anything LEDGER marks DONE. Extend it or move to an item that is not DONE. If you believe a DONE item is wrong, bring the specific contradicting evidence to Andrew first.
4. When Andrew says something is done, verified, approved or decided, record it in LEDGER or DECISIONS in the same session, with date and his words in brief.
6. If sources conflict, precedence: Andrew's latest statement in the current chat, then LEDGER.md, then DECISIONS.md, then other docs. Fix the losing document in the same session.
7. Anything a session creates that a future session may need (source, scripts, binaries, build inputs, exports) must be saved to GitHub or Drive and its path logged in INVENTORY.md. Never leave it only in a chat or sandbox.
8. Do not copy data that is retrievable from Supabase, GitHub, Cloudflare or Drive onto Andrew's Mac. Mirror nothing needlessly.
9. Never put secrets, tokens or keys in this folder. Name the secret and where it lives, never its value.
10. CHAT LENGTH: every chat applies HANDOFF_PROTOCOL.md. When a trigger fires (long transcript, compaction, major checkpoint), do the handoff audit yourself, pass the cold-start test, then tell Andrew `Handoff ready. Start a new chat now.` with the new-chat prompt. Andrew will not do this on his own; you must prompt him. Never let a chat run past the HARD trigger.
11. Honest status: never overstate what a tool, test or Andrew can do. If unsure about intended outcome, check DECISIONS before asking Andrew; ask only when DECISIONS is silent.
12. UI WORK: select checks by change scope. Before a UI claim or deploy, verify the affected pages, states, and target viewports. Use the layout guard scoped to affected pages and viewports when that site is represented in `scripts/layout_guard/sites.mjs`. Run the full `npm run guard:layout` matrix when shared styles, design tokens, shared components, guard tooling, or multiple sites are affected. A clean scoped result gates an isolated release; unrelated failures do not block it unless the change touches their shared code. For sites absent from the guard, run their targeted tests and inspect rendered phone and desktop views. Report exact commands, results, and any findings outside the release scope. Add new pages and states to `sites.mjs` when covered there. Mission Control deploys still use `mc_v3/deploy_gate.sh`.

## CHANGE DISCIPLINE (reference; the RECORD list above is the checklist)
- Merge gate: `npm run preflight` locally (it runs `scripts/memory_check.cjs`); the hosted `PROJECT_MEMORY check` also runs on every PR since 2026-12-15 (public repo, no Actions cost). Do not merge on red; if it fails, fix what it lists (usually: rewrite LEDGER to current truth under 20,000 characters, archive history). No direct pushes to main.
- A change is not done until it is logged. Trigger events: PR merge, deploy, migration, firmware flash, config or secret-name change, owner decision, owner statement, discovered fact that contradicts LEDGER.
- "Read-only" or "no build" scope limits code/deploy/Mac actions only. It never exempts logging: a pass that makes zero code changes but surfaces a finding, correction, or decision point still updates LEDGER/SESSION_LOG/continue in the same session. A 2026-12-20 Throw Analysis pass read this as license to skip logging and left real findings unrecorded; do not repeat that reading.
- At each trigger, in the same session and before the next task: (1) LEDGER.md to current truth with date and evidence, (2) DECISIONS.md entry (date, what, Andrew's words in brief), (3) SESSION_LOG.md line, (4) INVENTORY.md for new files, ids, paths, functions, secret names, (5) commit to main.
- Entry format: `YYYY-MM-DD HH:MM PT | lane | what changed | evidence (PR/version/query) | rollback id | next`.
- Reports to Andrew start with "Done and ready for grading" or "Not done, not ready for grading"; any session with changes and no PROJECT_MEMORY commit is the latter. Immediately after that line, add `Logged: <files updated>` or `Logged: none this pass (read-only/no finding)`, so Andrew never has to open GitHub to check whether a pass recorded anything. A pass that surfaces a finding, correction, or decision point and writes `Logged: none` is misreporting, not legitimately read-only (see the read-only/logging rule above).
- Enforcement: GitHub check `memory-check.yml` (`scripts/memory_check.cjs`) on every PR from any client: LEDGER and SESSION_LOG updated when other files change, new files indexed in WHERE_THINGS_ARE or INVENTORY, DECISIONS and SESSION_LOG append-only (trim only via an ARCHIVE file), LEDGER capped at 20,000 characters. Also: Claude Code Stop hook (.claude/stop-check.sh) blocks ending when other files changed but PROJECT_MEMORY did not; PR template checklist; daily AUTO_LOG (branch auto-log) flags a STALE LEDGER; Codex global AGENTS.md and ChatGPT/Claude.ai instructions carry the same mandate.
- ONE ledger: LEDGER.md here is canonical. Drive COORDINATOR_STATE, HBNF_MASTER_INDEX and AKS STATE pages are secondary and defer to it. HISTORY_BACKFILL.md holds the Nov 10-21 timeline.

## FILES
- *_ARCHIVE_20261203.md (LEDGER, DECISIONS, handoffs/NEXT_SESSION): full older records. Search them before calling anything missing.
- Every run ends with cleanup: HANDOFF_PROTOCOL.md section 6.
- HANDOFF_PROTOCOL.md: when and how a chat hands off to a new chat; prompt template.
- WHERE_THINGS_ARE.md: artifact index (paths, hosts, hashes, rollbacks). handoffs/NEXT_SESSION.md: current resume note.
- OWNER_RULES.md: how Andrew wants work done (style, copy, cost, communication, safety).
- LEDGER.md: current truth per lane: done (with date and evidence), open, blocked. Rewritten each session.
- DECISIONS.md: append-only dated decisions and requirements Andrew has stated. Agent work goes in LEDGER and SESSION_LOG, one line each, not here.
- INVENTORY.md: where everything lives (repos, workers, databases, functions, cron, hardware, Drive ids, gotchas).
- ROADMAP.md and LAUNCH_PROMPTS.md: the time-boxed sprint plan and per-lane launch prompts.
- CONDUCTOR.md, SPRINT_STATUS.md, LOCK.md: automatic sprint runner protocol, status Andrew reads, run lock.
- BACKLOG.md, ROADMAP.md: ordered remaining work, derived from LEDGER. Reorder, never invent items that LEDGER says are done.
- SESSION_LOG.md: one short entry per session: what changed, where, what is next.
- HISTORY_BACKFILL.md: dated timeline of merged PRs, migrations and verified milestones, Nov 10-21.
- AUTO_LOG.md (branch auto-log): machine-generated activity log with stale-ledger banner.
- HISTORY.md: pointers to past chats, handoffs, evidence docs.
- HISTORY_LEDGER_20261122.md: the full pre-rewrite LEDGER (cart firmware logs g53-g59, UI deploy notes, per-day lane entries). Read only when LEDGER.md points to it.

## PER-CLIENT ENTRY POINTS
- Claude Code and Codex read AGENTS.md or CLAUDE.md at repo root; both point here.
- Claude.ai, Duet, Cowork: memory holds the pointer; first action every chat is to read the lane pack on branch `context-packs`.
- ChatGPT: project instructions contain the pointer text in OWNER_RULES.md section "Paste for ChatGPT".
- Context packs: `scripts/ctx.mjs` (config `context/lanes.json`; commands show, build, find, verify, measure). Workflow `.github/workflows/context-packs.yml` publishes them to branch `context-packs` on every push to main.

## RESUME IN 5 MINUTES (fresh chat)
0. Read the lane context pack (BOOT step 1); search WHERE_THINGS_ARE.md for any artifact you need.
1. Search INVENTORY.md for ids and deploy runbooks and BACKLOG.md for what is next when the task needs them.
2. Verify the snapshot is still true with one read-only call per system: Cloudflare workers list, Supabase cron (cron.job_run_details), local-roots and hbnf-site open PRs/issues, Opal/Elite reachability via the Mac (device_bash).
3. Hard bans: no deploy of hbnf-site to worker hbnf; no overwrite of Opal admin/index.html; no live taps on the cart beyond existing e2e tests; local-roots is public (no secrets or business-private details); other agents own the LR event pipeline and the dye predictor.
4. Supabase SQL tool: a statement that DROPs or otherwise looks destructive pauses for confirmation and times out; avoid scratch-schema drops, use read-only CTEs.
5. Session end: rewrite LEDGER section 0 and your lane, append SESSION_LOG (DECISIONS only for Andrew's decisions), commit through a PR. MERGE ONLY AFTER THE `PROJECT_MEMORY check` IS GREEN; never merge on red or before it finishes. GitHub Free private repos cannot enforce required checks or branch protection, so this rule is the only gate. Never push to main directly.


## HBNF layout and guide work
Read `course_geometry/LAYOUT_PLANNING_PROTOCOL.md` before any layout or light-placement guide. Its regression suite turns owner corrections into executable acceptance checks. A failed check blocks delivery; missing tee, pairing, safety, or live-state evidence must be reported explicitly, never guessed.
