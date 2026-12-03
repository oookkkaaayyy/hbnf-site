# TASK: fast verification and self-cleaning runs (Andrew, 2026-12-03)

## A. Layout guard speed (permanent fix)
Code: scripts/layout_guard/ (guard.mjs, sites.mjs, README), npm run guard:layout, mc_v3/deploy_gate.sh, .github/workflows/layout-guard*.yml.
Measured in the cloud container 2026-12-02/03: arcade 585 runs 498 s; mc 717 runs 563 s; mc --full 984 runs 745 s. All 0 failures at the end.
Waste observed: arcade run 3 times in full while fixing; mc quick then mc full (redundant); fixed per-step waits (ready/settle/{wait:ms}); full-page screenshots and --all-shots; the gate reruns the full matrix after the same commit already passed.
Profile before changing. Candidates: parallel pages/contexts; event-based waits instead of fixed sleeps; one page load per device with viewport and text-size changes instead of reload; dedupe near-identical devices and states; screenshot only on failure; changed-only selection; cache a pass by content hash so the gate reuses it; --page/--device filter for iteration.
Acceptance: seeded defects (overlap, clipped text, small text, tap size, label wrap) still caught; same failures as the old guard on the same input; report before and after times. Update README and the CLAUDE.md UI checklist.

## B. Other time and usage waste
Review this and recent sessions' habits: long sleep polling, truncated large outputs re-read, LEDGER.md and DECISIONS.md too large for one read at every boot (archive or index them without losing history), stale tests mc_v3/tests t_arcade.py t_arc2.py t_arc3.py (fix or delete).

## C. Self-cleaning runs
Rule is in OWNER_RULES.md "Cleanup and speed". Build one script the closing step of every run calls, plus the rule in HANDOFF_PROTOCOL.md. Inventory first: Mac ~/local-roots/work (hbnf-arcade has dozens of arcade_worker_*.js and worker_*.js; _mc has many deploy*.sh, tgz, opal backups; agent/mac_done and mac_outbox), other Mac folders (HBNF_CART_UI_BACKUP_*, wt_*, Storage_Recovery_Staging, LocalRoots-release-*), Drive, merged git branches.
Keep: secrets, current and previous rollback of each live system, anything unique, uncommitted work in any worktree. Verify "held elsewhere" by hash or commit before deleting. Never delete other agents' active work. local-roots is public: no private details in it.
Mac access: the owner connected /Users/andrew to the 2026-12-03 chat; device_bash cannot delete until device_request_delete_permission is granted.
