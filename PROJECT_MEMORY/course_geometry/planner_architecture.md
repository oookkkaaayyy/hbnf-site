# HBNF course planner architecture

## Data layers

1. Course geometry: stable UDisc point IDs, labels, coordinates, coordinate precision, and USGS terrain context. The current snapshot is partial.
2. Layout definitions: selected, eligible tee-target pairings for a specific round.
3. Current course state: current basket placements, temporary positions, closures, and conditions. Keep this separate from permanent geometry.
4. Walking network: dated OSM footpath graph, one owner-approved Goldenwest parking start, point connectors, time/distance matrices, and unresolved access/crossing flags.
5. Site features: mapped water, playgrounds, gates, buildings, parking, and other relevant features with source provenance and confidence.

## Available computations

- 86 same-feature tee-target combinations have direct distance and EPQS elevation difference. Pairings and active status remain unknown.
- USGS EPQS elevations are available for 90 captured points and the walking network nodes. The 1 m raster resolution does not imply 1 m vertical accuracy; the USGS service-wide RMSE is 0.53 m.
- Shortest walking distances and provisional directional travel times are available for 90 course points and the Goldenwest parking start. Seven disconnected OSM components and all null transitions remain explicit.
- A point-to-site proximity report flags R5FP (Main tee in UDisc feature group 6zbN) 8.4 m from an OSM playground polygon. Treat as a diagnostic, not a confirmed hazard.
- route_optimizer.py computes one-person routes and two-person minimum-makespan heuristics from a selected list of marker tasks. It rejects disconnected tasks.

## Layout recommendation

Before recommending playable holes, filter by UDisc active/status data and valid tee-target relationships. Score only measured or derived features: throw distance, elevation, transition effort, reuse, and variety. Safety and obstacle scores need mapped and field-verified corridors. Keep unknowns visible; do not fabricate a safe throw or walk.

Weights remain unset. Inputs include current layout selection, pars, CTP, current basket state, and owner preferences.

## Light-guide generation

- Derive unique basket and tee lights from the selected layout.
- One-person route: minimize estimated time over the chosen marker tasks.
- Two-person route: minimize the larger of two estimated worker completion times (makespan) given the same start/end and selected marker tasks.
- The current route solver uses deterministic heuristic search, not a global-optimum proof. Each connector and disconnected gap remains in diagnostics.
- The only allowed initial route start is the Goldenwest shop/course parking lot (OSM 187489243), per Andrew. The mapped 7.02 m connector remains provisional.
- Output should retain the current Google Doc’s compact numbered checkbox stops, place names, hole numbers served, crew headings, and totals. Existing documents remain untouched until a specific round layout is available.

## Provenance labels

Measured: UDisc coordinate field.
External terrain: USGS EPQS point estimate.
Mapped: OSM contributor feature.
Derived: distance, smoothed slope, graph connector, route cost.
Visual inference: aerial interpretation (not yet performed).
Owner verified: Andrew’s course/location statements or later field observation.


## Current design and fail-closed implementation

The protocol and executable checks are in `LAYOUT_PLANNING_PROTOCOL.md`, `layout_planner.py`, `light_guide_optimizer.py`, `layout_record.schema.json`, and `test_layout_planner.py`. The planner generates full-round alternatives from captured combinations, applies fixed owner constraints and hard evidence gates, preserves Pareto trade-offs, audits owner intent against live layout fields, and derives unique light tasks. Route output starts only at the Goldenwest lot and requires connected graph paths. Unknown inputs remain blockers/diagnostics; the route search is a deterministic heuristic, not a proof of global optimality.
