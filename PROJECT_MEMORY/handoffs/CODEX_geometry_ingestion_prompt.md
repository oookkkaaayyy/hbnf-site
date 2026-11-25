# Codex task: geometry ingestion for the Safari Hole Repository
Use: a NEW Codex conversation on repo oookkkaaayyy/hbnf-site (main). Self-contained; no manual setup.

Read first, silently: PROJECT_MEMORY/START_HERE.md, OWNER_RULES.md, LEDGER.md, DECISIONS.md, INVENTORY.md, BACKLOG.md, then data/glow/CONTRACT.md, data/glow/stats/hole_encyclopedia.json (positions[] and holes[]), data/glow/stats/layouts.json, and everything in PROJECT_MEMORY/course_geometry. Follow OWNER_RULES (no em dashes, no cost, no external communication, no data erasure, no explanatory copy on public pages, layout guard where UI is touched).

## Goal ledger
- END GOAL: a Layout Studio that grades every hole in context (flow, walk time, safety and crossfire, difficulty balance, pace, light counts) and later proposes layouts. Your lane is geometry and planning only: data/glow/geometry and PROJECT_MEMORY/course_geometry. Claude owns data/glow/stats and holes/. Do not edit those.
- METRIC NOW: 0 of 64 encyclopedia positions have coordinates keyed by position_id; 0 of 5 guide layouts have a validated layout record; 14 Glo tee coordinates and Hanging by 15 unresolved; hole 2 route anomaly (8,825 ft) and missing hole 14 path unexplained.
- TARGET: 64 of 64 positions resolved or explicitly marked unresolved with reason; 5 of 5 layouts validated; anomalies explained or fixed; scoring weights derived; 2 to 3 Pareto alternatives.
- THIS PASS: pick the next unfinished item below in order; one bounded PR per item.
- STOP RULE: two consecutive passes with zero metric progress, stop and report the blocker.
- REPORT: first line "Done and ready for grading" or "Not done, not ready for grading"; then metric now vs target, PR links, one blocker if any. Short.

## Items, in order
1. Create data/glow/geometry/positions.json: one record per positions[] entry in hole_encyclopedia.json, same position_id, with udisc_ref (UDisc point id from points_partial.csv), latitude, longitude, elevation_m, coordinate_source and precision, or an explicit unresolved reason. Do not rename or renumber ids. Report any position you think should be merged or split as an issue, not an edit.
2. Create data/glow/geometry/layouts/<event_date>.json for every layout in data/glow/stats/layouts.json (2026-01-13, 07-18, 10-24, 11-17, 11-24) validated against PROJECT_MEMORY/course_geometry/layout_record.schema.json. Use pad_id and basket_id equal to the encyclopedia ids, layout_hole equal to the guide index, physical_pad_number and physical_basket_number from the ids, event_date set. Mark pairing_state unverified where the guide gives no target variant. 2026-11-24 hole 8 uses 17 Short per the LEDGER UDisc readback; reconcile the holes 2 and 3 discrepancy. Add a CI check that validates all layout files.
3. Resolve the 14 Glo tee coordinates and Hanging by 15 (read-only UDisc capture, no Map Manager edits). Update points_partial.csv and positions.json.
4. Investigate the 8,825 ft hole 2 route anomaly and the missing hole 14 path in the walking graph; fix or document.
5. Stop producing provisional layouts until items 1 and 2 are merged.
6. Derive scoring weights from historical layouts plus stats.* fields (difficulty_rank, vs_team_avg, birdie_pct, bogey_pct, discrimination). Owner has not approved weights: present them as proposals.
7. Present 2 to 3 Pareto alternatives for the next round with trade-offs; owner chooses.
8. Path-filter your CI so it runs only when course_geometry or data/glow/geometry change.
Write distance_ft, elevation_change_m, walk_time_s and safety fields per hole_id into data/glow/geometry/hole_geometry.json so the stats side can join them. Update LEDGER, DECISIONS, INVENTORY and SESSION_LOG through your PR.
