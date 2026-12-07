# START HERE (mandatory for every AI session: Claude, ChatGPT, Codex, any client)

This folder is the single source of truth for Andrew's four connected projects: HB Night Flyers (HBNF league site, Glow/Skins scoring, tags), the HBNF Cart (Matrix, underglow, UV, Opal router), Local Roots (LR events calendar) and Dyed & Unattached (D&U: Stencil and Dye Studio). Repo: oookkkaaayyy/hbnf-site (private), folder PROJECT_MEMORY. A mirror pointer lives in Drive (folder 16Q4tghInjYsWIveQruPzR0bTU_6KYZLu, doc "START_HERE").

## MANDATORY PROTOCOL

0. PERMISSIONS.md lists every standing access grant and the boot checklist. Read it in the core sequence below. All grants are permanent and apply to every chat; never ask Andrew to re-confirm access, enable missing tools yourself.

1. READ FIRST, BEFORE ANY PLAN, BUILD, STATUS CLAIM OR TOOL CALL THAT CHANGES ANYTHING (tiered boot, owner-approved 2026-12-05): always read START_HERE.md, OWNER_RULES.md, PERMISSIONS.md, handoffs/NEXT_SESSION.md, LEDGER.md (section 0 and your lane) and DECISIONS.md (newest 40 entries). Search INVENTORY.md, WHERE_THINGS_ARE.md, BACKLOG.md, ROADMAP.md and the archives on demand for the topic (GitHub code search or grep at the current ref), and always before calling anything missing. Say in your first reply that you read them.
2. NEVER call something missing, unverified, broken or not done until you have (a) searched this folder (grep), (b) searched the chat history and Drive for the topic, and (c) read the live system (Cloudflare, Supabase, device). Repo copies named live, snapshot or stored are NOT live truth.
3. NEVER rebuild, redo or re-verify anything LEDGER marks DONE. Extend it or move to an item that is not DONE. If you believe a DONE item is wrong, bring the specific contradicting evidence to Andrew first.
4. When Andrew says something is done, verified, approved or decided, record it in LEDGER or DECISIONS in the same session, with date and his words in brief.
5. SESSION-END RITUAL (also every ~2 hours in long sessions): rewrite LEDGER.md to current truth (do not append; keep it under 20,000 characters; move history to LEDGER_ARCHIVE_<date>.md), append one SESSION_LOG.md line and DECISIONS.md only for Andrew's decisions, commit via the PR flow, and say so in the reply. A session is not finished until this is done.
6. If sources conflict, precedence: Andrew's latest statement in the current chat, then LEDGER.md, then DECISIONS.md, then other docs. Fix the losing document in the same session.
7. Anything a session creates that a future session may need (source, scripts, binaries, build inputs, exports) must be saved to GitHub or Drive and its path logged once in WHERE_THINGS_ARE.md or INVENTORY.md. Never leave it only in a chat or sandbox.
8. Do not copy data that is retrievable from Supabase, GitHub, Cloudflare or Drive onto Andrew's Mac. Mirror nothing needlessly.
9. Never put secrets, tokens or keys in this folder. Name the secret and where it lives, never its value.
10. CHAT LENGTH: every chat applies HANDOFF_PROTOCOL.md. When a trigger fires (long transcript, compaction, major checkpoint), do the handoff audit yourself, pass the cold-start test, then tell Andrew `Handoff ready. Start a new chat now.` with the new-chat prompt. Andrew will not do this on his own; you must prompt him. Never let a chat run past the HARD trigger.
11. Honest status: never overstate what a tool, test or Andrew can do. If unsure about intended outcome, check DECISIONS before asking Andrew; ask only when DECISIONS is silent.
12. UI WORK: select checks by change scope. Before a UI claim or deploy, verify the affected pages, states, and target viewports. Use the layout guard scoped to affected pages and viewports when that site is represented in `scripts/layout_guard/sites.mjs`. Run the full `npm run guard:layout` matrix when shared styles, design tokens, shared components, guard tooling, or multiple sites are affected. A clean scoped result gates an isolated release; unrelated failures do not block it unless the change touches their shared code. For sites absent from the guard, run their targeted tests and inspect rendered phone and desktop views. Report exact commands, results, and any findings outside the release scope. Add new pages and states to `sites.mjs` when covered there. Mission Control deploys still use `mc_v3/deploy_gate.sh`.

## CHANGE DISCIPLINE (document as you go, enforced)
- A change is not done until it is logged. Trigger events: PR merge, deploy, migration, firmware flash, config or secret-name change, owner decision, owner statement, discovered fact that contradicts LEDGER.
- At each trigger, in the same session and before the next task: (1) LEDGER.md to current truth with date and evidence, (2) DECISIONS.md only for Andrew's decisions, (3) one SESSION_LOG.md line, (4) WHERE_THINGS_ARE.md or INVENTORY.md for new files, ids, paths, functions, secret names, (5) commit via PR.
- Entry format: `YYYY-MM-DD HH:MM PT | lane | what changed | evidence (PR/version/query) | rollback id | next`.
- Reports to Andrew start with "Done and ready for grading" or "Not done, not ready for grading"; any session with changes and no PROJECT_MEMORY commit is the latter.
- Enforcement: GitHub check `memory-check.yml` (`scripts/memory_check.cjs`) on every PR from any client: LEDGER and SESSION_LOG updated when other files change (including workflow and hook edits), new files indexed in WHERE_THINGS_ARE or INVENTORY, DECISIONS and SESSION_LOG append-only (trim only via an ARCHIVE file), LEDGER capped at 20,000 characters; over-cap compaction preserves the exact prior LEDGER in a matching archive; mandatory boot and on-demand authority files must exist and be nonempty. CI records event base/head, tested integration commit, cached source reads and per-lane selective source-size estimates (not actual tokens or allowance). Also: Claude Code Stop hook (.claude/stop-check.sh) checks scoped committed non-memory changes for both updated LEDGER and SESSION_LOG, flags uncommitted work without requiring unrelated user changes to be committed; handoff hook safely handles zero compaction matches and stale/invalid markers; PR template checklist; daily AUTO_LOG (branch auto-log) flags a STALE LEDGER; Codex global AGENTS.md and ChatGPT/Claude.ai instructions carry the same mandate.
- MERGE GATE (no bypass): Claude verifies the exact candidate PR head and current base, a successful PROJECT_MEMORY check and all scope-required checks before merging. Failed, cancelled, pending or absent required checks stop merge; reconcile newer main and rerun affected checks as needed. GitHub currently reports main unprotected on the private free repo, so this is a reviewer obligation, not server enforcement. Do not buy a plan or make the repo public. No direct pushes to main. From a reviewed candidate checkout, the reviewer can run `node scripts/aks_merge_gate.cjs <PR> --head <reviewed-SHA> --base <current-main-SHA>` for read-only preflight; append `--require <workflow-file.yml>` for additional applicable remote workflows. Only the authorized reviewer, after reviewing all scope-required evidence (including any required local tests) and authority, may add `--reviewed-scope --merge` for an exact-head squash merge. The wrapper checks latest run/attempt, PR/base association and required steps, then rechecks immediately before the write; the server cannot atomically pin main. Never execute unreviewed candidate code with credentials. API-only reviewers apply the same evidence checks. The existing workflow also audits main first-parent pushes for records, associated merged PR and exact pre-merge successful memory-check receipt (immutable event refs in Actions run title); direct/unassociated pushes and absent, stale or late evidence fail. This detects after the fact, not server prevention or proof of every scope-specific test. No historical success is inferred when timestamps or evidence are unavailable.
- ONE ledger: LEDGER.md here is canonical. Drive COORDINATOR_STATE, HBNF_MASTER_INDEX and AKS STATE pages are secondary and defer to it. HISTORY_BACKFILL.md holds the Nov 10-21 timeline.

## FILES
- LEDGER_ARCHIVE_20261205.md and later dated LEDGER archives, plus *_ARCHIVE_20261203.md (LEDGER, DECISIONS, handoffs/NEXT_SESSION): full older records. Search them before calling anything missing.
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
- Claude.ai: memory holds the pointer and the read-first mandate; first action every chat is to read this folder.
- ChatGPT: project instructions contain the pointer text in OWNER_RULES.md section "Paste for ChatGPT".

## RESUME IN 5 MINUTES (fresh chat)
For selective boot, pin the current GitHub commit. Local shell clients may use `node scripts/aks_boot.cjs <verified-current-local-ref-or-SHA> <lane 0..6>` after checking the ref against GitHub. It prints the core files, snapshot, one lane and newest 40 decisions without writing or fetching; query on-demand authority separately. Use connector line ranges where available, or filter the file inside the tool before returning only section 0, your lane and the newest 40 decision entries. Derive ranges at that same ref; never reuse stale line numbers or omit on-demand searches. Full-file fallback is valid when selective access is unavailable.
0. Read handoffs/NEXT_SESSION.md first; search WHERE_THINGS_ARE.md for any artifact you need.
1. Read LEDGER.md section 0 (live snapshot) and your lane section; skim DECISIONS.md newest 40; search INVENTORY.md for ids and deploy runbooks and BACKLOG.md for what is next when the task needs them.
2. Verify the snapshot is still true with one read-only call per system: Cloudflare workers list, Supabase cron (cron.job_run_details), local-roots and hbnf-site open PRs/issues, Opal/Elite reachability via the Mac (device_bash).
3. Hard bans: no deploy of hbnf-site to worker hbnf; no overwrite of Opal admin/index.html; no live taps on the cart beyond existing e2e tests; local-roots is public (no secrets or business-private details); other agents own the LR event pipeline and the dye predictor.
4. Supabase SQL tool: a statement that DROPs or otherwise looks destructive pauses for confirmation and times out; avoid scratch-schema drops, use read-only CTEs.
5. Session end: rewrite LEDGER section 0 and your lane, append SESSION_LOG and DECISIONS only for Andrew's decisions; commit through a PR and apply the merge gate.


## HBNF layout and guide work
Read `course_geometry/LAYOUT_PLANNING_PROTOCOL.md` before any layout or light-placement guide. Its regression suite turns owner corrections into executable acceptance checks. A failed check blocks delivery; missing tee, pairing, safety, or live-state evidence must be reported explicitly, never guessed.
