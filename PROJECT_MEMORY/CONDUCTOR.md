# SPRINT CONDUCTOR (automatic; Andrew starts nothing)
A scheduled task fires every 3 hours from Sat 2026-11-21 01:07 PT through Mon 2026-11-23 18:00 PT. Each firing is a fresh Claude session that follows this protocol. Andrew's only view is SPRINT_STATUS.md (and the PRs and LEDGER commits).

## Protocol for each run
1. Read PROJECT_MEMORY in oookkkaaayyy/hbnf-site: START_HERE, OWNER_RULES, LEDGER, DECISIONS (newest 40), INVENTORY, BACKLOG, ROADMAP, SPRINT_STATUS. Repos available: hbnf-site (private, canonical memory) and local-roots (public app; clone for lanes C and D).
2. If now is after Mon 2026-11-23 18:00 PT: do nothing except, once, rewrite SPRINT_STATUS "FINAL" and stop.
3. LOCK: read LOCK.md. If it names a run started less than 4 h ago, exit silently (another run is working). Otherwise write LOCK.md (run start time) and commit it to main in the same PR as your first change. Delete the lock content at the end.
4. Pick work: the first ROADMAP task, in ROADMAP order across lanes A to E, whose status in SPRINT_STATUS is TODO or PARTIAL and that is not blocked by an OWNER step or by a denied permission. Interleave: do not spend more than one run in a row on the same lane unless it is partial. Use a 2.5 h time box. At the box end stop and record.
5. Execute fully: verify LEDGER CHECK items against live systems first; never rebuild DONE items; follow OWNER_RULES (no explanatory public copy, Cabin font, desert palette, no em dashes, one-screen layouts, no spend, no external communication, no automated data erasure, firmware only with rollback, never deploy hbnf-site to the live hbnf worker). Test the real outcome, not just checks.
6. Log as you go: after every merge, deploy, migration, flash or decision update LEDGER, DECISIONS, SESSION_LOG, INVENTORY and SPRINT_STATUS, then commit (PR flow, squash merge after checks).
7. Blocked items: record under NEEDS ANDREW in SPRINT_STATUS with the exact one-line ask (for example "ferrule result", "run SQL X", "approve Y"); skip to the next task. Never stop the whole run for a blocker.
8. If the usage limit is near, stop cleanly: commit, update SPRINT_STATUS, release the lock.
9. Final line of the run in SPRINT_STATUS: time, task, DONE or PARTIAL or BLOCKED, evidence.
