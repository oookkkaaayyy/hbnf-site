# SESSION LOG (one entry per session)
2026-11-20 | Claude | Chat "HBNF Coordinator state and milestones" (859+ turns). Shipped LR/D&U PRs 292-295, security fixes, created PROJECT_MEMORY. Next: sprint per BACKLOG; backfill Nov 17-19 details into LEDGER from chat history by topic.

2026-11-21 | Continuity pass | Added HISTORY_BACKFILL.md, CHANGE DISCIPLINE in START_HERE, .claude Stop hook + SessionStart hook, PR template, auto-log Action (branch auto-log), Codex global ~/.codex/AGENTS.md mandate (backup AGENTS.md.before-project-memory-20261121). Next: ChatGPT and Claude.ai project instructions, trigger auto-log first run, mirror pointer in local-roots.

2026-11-21 | Client instructions | Mandate (read PROJECT_MEMORY, document as you go) installed in ChatGPT projects HBNF Scoring & UDisc, Delivery Desk, Cart Upgrades, Dyed & Unattached, Local Roots, HB Night Flyers General; Claude.ai project HBNF Website; local-roots HANDOFF.md points here; auto-log workflow ran (branch auto-log). Not changed: unrelated ChatGPT projects (Home, Social Media, Various Amazon, Good Work, Universal Delivery System) and Claude.ai Chores Website.

2026-11-21 | Drive and history | Banner added at top of Drive COORDINATOR_STATE and HBNF_MASTER_INDEX pointing to PROJECT_MEMORY as canonical; Cloudflare worker deployment history added to HISTORY_BACKFILL.

2026-11-21 | Enforcement | Added PR check workflow memory-check.yml (fails PRs that change non-docs files without a PROJECT_MEMORY change) to hbnf-site; SessionStart reminder hook added to local-roots.

2026-11-21 | Roadmap | Wrote ROADMAP.md (lanes A-E, time boxes, schedule) and LAUNCH_PROMPTS.md; LEDGER sections 6-7 added (repo hygiene, continuity system).

2026-11-21 | Conductor | Added CONDUCTOR.md (automatic 3-hourly sprint runner protocol), SPRINT_STATUS.md, LOCK.md; scheduled task created to fire runs through Mon 18:00 PT.
- 2026-11-21 01:00-01:30 PT: underglow diagnosis, DDP restored after UV outage, pin sweep done; see LEDGER.
- 2026-11-21 02:06 PT: underglow fixed by per-bus power limit; see LEDGER.
- 2026-11-21 10:30 PT: games g54 compiled, flashed, API-tested; Opal Arcade page deployed; see LEDGER.
- 2026-11-21 03:00 PT: g55 UV/All off firmware and Mission Control UX overhaul deployed and tested; see LEDGER.
- 2026-11-21 03:45 PT: A2 fixed (HTTP command path), g56 slow-kernel optimization flashed; verification of kernel 7 pending Mac reconnect.
- 2026-11-21 04:30 PT: g56 kernel verification, Arcade poll tuning, network findings, SPRINT_STATUS updated; see LEDGER.
- 2026-11-21 10:25 PT | lane B | B1: added read-only hbnf_next_tag_number_v1() (max manual tag + 1 = 13); projection v1 reviewed, unchanged | SQL result 13 | drop function public.hbnf_next_tag_number_v1() | verify projection on 2026-11-24 round, define purchase trigger
- 2026-11-21 13:30 PT: B1 verified live DB tag functions, found purchaser next-tag unwired; see LEDGER.
- 2026-11-21: Andrew live: standing authorization logged in DECISIONS; PR 34 merged.
- 2026-11-21: permission rule added to .claude/settings.json per Andrew.
- 2026-11-21 14:30 PT: B5 revoke, B1 buy-tag function, B2 ace parity alert, B4 restore check; see LEDGER.
- 2026-11-21 15:00 PT: Elite power-cycle recovery, Arcade blank page fix, season decisions; see LEDGER.
- 2026-11-21 15:30 PT: D4 stale PR triage done; see LEDGER.
- 2026-11-21 16:05 PT: trophy rule logged; scheduled task prompt now covers all lanes incl. cart (re-signed by the Mac). Do not toggle "requires a computer" in the task dialog: saving there removes the GitHub repos.
2026-11-21 16:05 PT | sprint run (Claude cloud): B3 done via local-roots PR 299; A3 to A5 skipped, no cart access this run; lock released | next: B4 repo reconcile, C1
