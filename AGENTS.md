# MANDATORY: read PROJECT_MEMORY first
Before any plan, build, status claim or change, read PROJECT_MEMORY/START_HERE.md BOOT and then only your lane's context pack (`node scripts/ctx.mjs show <lane>`; lanes hbnf, cart, lr, du, gw). Never call anything missing or not done without searching PROJECT_MEMORY and the live systems. Never rebuild anything LEDGER marks done. Before ending a session, update LEDGER.md and SESSION_LOG.md (DECISIONS.md only for Andrew's decisions) and commit. Merge a PR only after `npm run preflight` and its `PROJECT_MEMORY check` pass; never push to main directly. Never deploy this repo to the live worker.


## HBNF layout planning safeguard
Before designing or presenting an HBNF layout or light guide, read `PROJECT_MEMORY/course_geometry/LAYOUT_PLANNING_PROTOCOL.md`. Run `python3 -m unittest discover -s PROJECT_MEMORY/course_geometry -p 'test_layout_planner.py' -v` before delivery. Owner rules, the exact current UDisc state, and safety evidence must be reconciled; missing evidence blocks claims, not the work of generating clearly labeled alternatives.


## Standing permissions
PERMISSIONS.md is included in your lane's context pack; open the full file only when a grant is in question. Andrew's access grants (GitHub, Cloudflare, Supabase, Drive, Mac, browsers, deploys, firmware) are permanent and apply to every session. Do not ask him to re-confirm access; enable missing tools yourself.
