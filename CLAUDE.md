# MANDATORY: read PROJECT_MEMORY first
Before any plan, build, status claim or change, read PROJECT_MEMORY/START_HERE.md and follow its protocol (OWNER_RULES, LEDGER, DECISIONS, INVENTORY, BACKLOG). Never call anything missing or not done without searching PROJECT_MEMORY and the live systems. Never rebuild anything LEDGER marks done. Before ending a session, update LEDGER.md, DECISIONS.md and SESSION_LOG.md and commit. Never deploy this repo to the live worker.

# UI CHECKLIST (mandatory before ANY UI change, redesign, or UI status claim)
1. Run the layout guard: `npm run guard:layout` (scripts/layout_guard, README there). It must exit 0. Paste its summary line in the report. While iterating use `--page` or `--fast`; run the full set once at the end (a cached pass counts). A UI claim without a green run is not allowed.
2. Look at the annotated screenshots (`layout-guard-report/shots`, or rerun with `--all-shots`) for iPad mini portrait + landscape and iPhone 390; the guard cannot judge taste.
3. New page or new state? Add it to `scripts/layout_guard/sites.mjs` (with mock data and empty/long-name states) in the same change.
4. Fix at the shared CSS level (mc_v3/site/family.css, dash.css): flex/grid children `min-width:0`, no fixed `height:` on anything containing text, panels `min-height:0` + `overflow:auto`, rows `minmax(min-content,Nfr)`, tap floor `--tap:44px`. Never silence the guard with `data-lg-ignore` unless the exception is deliberate and explained.
5. Mission Control deploys to the Opal only after the guard passes (`mc_v3/deploy_gate.sh`).


## Chat length and handoff (mandatory)
Apply PROJECT_MEMORY/HANDOFF_PROTOCOL.md in every chat. When the transcript is long (hook message HANDOFF REQUIRED, a compaction, or a major checkpoint), do the handoff audit yourself, pass the cold-start test, then tell Andrew `Handoff ready. Start a new chat now.` with the new-chat prompt. Andrew will not start new chats on his own. Also read PROJECT_MEMORY/handoffs/NEXT_SESSION.md and WHERE_THINGS_ARE.md at session start.
