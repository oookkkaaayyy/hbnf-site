# MANDATORY: read PROJECT_MEMORY first
Before any plan, build, status claim or change, read PROJECT_MEMORY/START_HERE.md and follow its tiered boot read. Never call anything missing or not done without searching PROJECT_MEMORY and the live systems. Never rebuild anything LEDGER marks done. Before ending a session, update LEDGER.md and SESSION_LOG.md (DECISIONS.md only for Andrew's decisions) and commit. Apply START_HERE's exact-head/current-base merge gate, including the reviewer-side preflight where shell access exists; never push to main directly. Never deploy this repo to the live worker.


## HBNF layout planning safeguard
Before designing or presenting an HBNF layout or light guide, read `PROJECT_MEMORY/course_geometry/LAYOUT_PLANNING_PROTOCOL.md`. Run `python3 -m unittest discover -s PROJECT_MEMORY/course_geometry -p 'test_layout_planner.py' -v` before delivery. Owner rules, the exact current UDisc state, and safety evidence must be reconciled; missing evidence blocks claims, not the work of generating clearly labeled alternatives.


## Standing permissions
Read PROJECT_MEMORY/PERMISSIONS.md. Andrew's access grants (GitHub, Cloudflare, Supabase, Drive, Mac, browsers, deploys, firmware) are permanent and apply to every session. Do not ask him to re-confirm access; enable missing tools yourself.
