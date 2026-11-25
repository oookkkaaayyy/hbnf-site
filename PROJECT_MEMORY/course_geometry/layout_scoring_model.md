# HBNF layout scoring model (provisional)

Purpose: rank geometry candidates for owner review without presenting them as playable until UDisc layout eligibility, current baskets, and safety are confirmed.

## Current evidence

- 18 main-hole feature groups are available; 96 tee/target records were captured from their active map lists.
- Candidate table `throw_candidates.json` contains same-feature geometric combinations only. It does not identify which tee-to-target pairings UDisc currently permits.
- Five Glo basket positions have owner-screenshot coordinate records in `points_partial.csv`; all 107 captured course points are in the refreshed walking graph and matrices. Glo tee points remain incomplete.
- OSM paths, public terrain, and mapped site features provide rough travel context. They do not identify trees, throw corridors, current closures, or nighttime safety.

## Ranking dimensions

Store each criterion separately and preserve raw evidence:

1. **Pairing validity (hard gate):** only owner/UDisc-confirmed tee-target pairings enter playable recommendations.
2. **Safety (hard gate):** reject known conflicts; unknown crossing/obstacle states remain flagged, never scored as safe.
3. **Distance fit:** compare measured throw distance with owner-selected target band; avoid unsupported “difficulty” labels.
4. **Elevation:** include absolute change and direction from EPQS, with its 0.53 m service-wide RMSE caveat.
5. **Walking flow:** use path-network cost, disconnected-component status, connector length, and sequence transitions; all connectors stay provisional until field checked.
6. **Variety:** measure throw distance/elevation spread and avoid repeated corridors/targets. Keep this subordinate to validity and safety.
7. **Reuse and light count:** count unique tees and targets across a selected set; optimize only after the selected 18-hole set and light-placement rules are confirmed.

## Recommendation status

No numeric weights have been owner-approved. Do not generate one “best layout” or final light route yet. Provide a candidate shortlist with criterion values, uncertainty, and exact open checks once eligible pairings and route network are reconciled. Any weight set used for exploration must be explicitly labeled exploratory and include a sensitivity comparison rather than a single definitive score.


## Executable ranking safeguards (2026-11-24)

Use `LAYOUT_PLANNING_PROTOCOL.md` and `layout_planner.py`. Full-round suggestions must honor required pairings, exclude unverified pairings from playable recommendations, and return named exploratory profiles/Pareto trade-offs while owner weights remain unset. No arbitrary scalar winner, safety score, difficulty claim, or active-state claim is permitted. Local regression command: `python3 -m unittest discover -s PROJECT_MEMORY/course_geometry -p 'test_layout_planner.py' -v`.
