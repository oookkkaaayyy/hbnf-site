# MANDATORY: read PROJECT_MEMORY first
Before any plan, build, status claim or change, read PROJECT_MEMORY/START_HERE.md and follow its tiered boot read. Never call anything missing or not done without searching PROJECT_MEMORY and the live systems. Never rebuild anything LEDGER marks done. Before ending a session, update LEDGER.md and SESSION_LOG.md (DECISIONS.md only for Andrew's decisions) and commit. Merge a PR only after its `PROJECT_MEMORY check` passes; never push to main directly. Never deploy this repo to the live worker.

# UI CHECKLIST (mandatory before ANY UI change, redesign, or UI status claim)
1. Apply the scope policy in `PROJECT_MEMORY/START_HERE.md` and `PROJECT_MEMORY/OWNER_RULES.md` (owner-approved 2026-12-03). Verify every affected page, state and target viewport. For covered sites, run the scoped layout guard for isolated changes; run the full `npm run guard:layout` matrix when shared styles, design tokens, shared components, guard tooling or multiple sites are affected. A clean scoped result gates an isolated release; unrelated failures do not block it unless shared code is affected. For uncovered sites, run their targeted tests and inspect rendered phone and desktop views. Report exact commands, results and out-of-scope findings. Mission Control still uses its deploy gate.
2. Look at the annotated screenshots (`layout-guard-report/shots`, or rerun with `--all-shots`) for iPad mini portrait + landscape and iPhone 390; the guard cannot judge taste.
3. New page or new state? Add it to `scripts/layout_guard/sites.mjs` (with mock data and empty/long-name states) in the same change.
4. Fix at the shared CSS level (mc_v3/site/family.css, dash.css): flex/grid children `min-width:0`, no fixed `height:` on anything containing text, panels `min-height:0` + `overflow:auto`, rows `minmax(min-content,Nfr)`, tap floor `--tap:44px`. Never silence the guard with `data-lg-ignore` unless the exception is deliberate and explained.
5. Mission Control deploys to the Opal only after the guard passes (`mc_v3/deploy_gate.sh`).


## Chat length and handoff (mandatory)
Apply PROJECT_MEMORY/HANDOFF_PROTOCOL.md in every chat. When the transcript is long (hook message HANDOFF REQUIRED, a compaction, or a major checkpoint), do the handoff audit yourself, pass the cold-start test, then tell Andrew `Handoff ready. Start a new chat now.` with the new-chat prompt. Andrew will not start new chats on his own. Also read PROJECT_MEMORY/handoffs/NEXT_SESSION.md at session start; search WHERE_THINGS_ARE.md on demand.
