# HBNF Layout Planning Protocol

## Mission

Produce creative, compelling, well-flowing round layouts and light-placement guides. Geometry capture is supporting input. The deliverable is a considered round, its trade-offs, and a usable guide.

## Evidence model

Keep these records separate:

1. Permanent course geometry: stable position IDs, labels, coordinates, source, precision, elevation, and when captured.
2. Owner intent: the exact hole sequence, required stretches, par changes, named targets, and notes Andrew supplied.
3. Live UDisc layout: ordered layout-hole records, tee, target, par, distance, note, Active state, and dated readback evidence.
4. Current conditions: basket placements, temporary tees, closures, hazards, event constraints, and time-specific changes.
5. Walking and safety evidence: mapped paths, point connectors, crossings, corridors, site features, field checks, date, and confidence.

Never merge these layers by guessing. In particular, layout-hole number, physical course hole number, and a position label are different fields. If owner intent and live UDisc differ, emit a hole-by-hole discrepancy and stop presenting the live layout as the intended plan until the difference is resolved. Do not silently change UDisc.

## Design workflow

1. Read current owner rules and the latest explicit constraints. Treat them as hard constraints, not optional scoring preferences.
2. Load the latest geometry, current layout, baskets, notes, and relevant guide format. Preserve source provenance and distinguish measured facts from estimates.
3. Enumerate tee-to-target combinations across the course, not only same-hole pairs. Geometry creates creative candidates; it does not prove that UDisc allows a pairing or that it is safe.
4. Reject unconfirmed pairings, known conflicts, disconnected walking transitions, and owner-constraint violations from a playable recommendation. Keep useful rejected ideas in a diagnostics list with the reason.
5. Evaluate complete rounds across distance and par mix, difficulty balance, shot-shape variety when known, target and tee reuse, walking flow, start/finish flow, crossing conflicts, and unique light count. Preserve each raw measure.
6. If owner weights are unset, compare several named profiles and show the Pareto alternatives and trade-offs. Do not invent a single numeric optimum or difficulty claim. A clear recommendation may still be made when one candidate dominates the others on the owner-relevant criteria.
7. Optimize the hole order as a whole. Respect fixed stretches exactly. Walking transitions are from the current hole's basket to the next hole's pad; use verified pad coordinates to assess starts. Never infer a convenient start from a nearby finishing basket.
8. Generate the one-person and two-person light guides from the chosen round's unique physical positions. A reused position is placed once and lists every hole it serves. For two people, minimize the slower person's completion time, including configured placement time; assign each task exactly once.
9. Recommend a second-card start only if its tee location, the other card's active holes, throw corridors, walk crossings, and current conditions have evidence. Otherwise return candidate locations with the unresolved reason, not a claim of safety.
10. Render a separate copy in the established two-tab checkbox-table format. Keep compact numbered stops, hole references and totals; tee rows white, basket rows yellow, narrow columns. Never overwrite Andrew's source guide.
11. Run the validator and regression suite. Read back the rendered artifact and compare every hole, note, distance unit, par, reused point, route assignment, and status against its sources. A saved draft is not an active layout.

## Required outputs

- Recommended layout plus at least two meaningful alternatives when the evidence supports them.
- A compact per-hole table with both layout-hole number and physical tee/target identity.
- Independent pad and basket inventories, each sorted numerically, preserving one entry per layout hole. Do not put basket letters in the inventory. Because these are separate sorted lists, rows do not describe pairings.
- Reuse report grouped by stable position ID and listing every layout hole served.
- Candidate diagnostics: eligibility, route, obstacle, safety, and data-confidence gaps.
- One-person and two-person light guides derived from unique positions, with exact task coverage and route costs.
- Active status only when UDisc Layout Manager directly shows Active in a dated readback.

## Fail-closed checks

The planner must block or downgrade the output when:

- owner plan and live layout disagree;
- a layout hole is missing, duplicated, or paired to unknown position IDs;
- a tee-target pairing lacks UDisc or owner confirmation;
- a note, par, or distance differs from the accepted plan/readback;
- any inventory is not independently sorted or omits repeated hole assignments;
- a reuse report groups by display text instead of stable position ID;
- a light stop is missing, duplicated, assigned to two people, or routed across a null/unverified connector;
- a start recommendation uses a basket endpoint instead of the candidate tee's coordinates;
- a safety claim lacks dated throw-corridor, walk-crossing, and night-condition evidence;
- an active claim lacks a current Layout Manager status readback.

## Light route rule (Andrew 2026-11-29)

Trigger: any light-placement guide. Rule: the recommended route is computed on the walking graph (not straight lines), starts and ends at the parking lot, treats the round's play order as the baseline, and replaces it with an optimized tour only when that tour is at least 15% faster; two-person splits use the same comparison. Opened guides carry a Back link to the builder. Pass condition: studio_regress.mjs light guide checks (Back link, exact one-time coverage, leg total bound). Superseded: straight-line open-path optimizer in studio.js lightPlan.

## Rule changes

When Andrew adds or corrects guidance, record the exact rule, its trigger, its observable pass condition, and any superseded wording. Add or update a regression check in the same change. A chat promise or memory entry alone does not count as an implemented safeguard. Keep the canonical rule in PROJECT_MEMORY and commit it with the checks.

## Known limits

No software check can prove safety when the underlying course geometry, throw corridors, or field conditions are unknown. The system prevents unsupported safety claims by refusing to certify them; field evidence is still required for certification. Candidate rankings are conditional on their source data and declared scoring profile.
