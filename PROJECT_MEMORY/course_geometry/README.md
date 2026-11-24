# Huntington Beach Central Park geometry model

Status: useful partial foundation, not a complete planner or field-verified route set.

## Captured geometry

- The saved UDisc snapshot has 90 records: 83 main-course feature records and 7 Glo targets.
- The Map Manager overview showed 40 tees and 69 target positions. The separate Glo page showed 14 tees and 10 targets. These counts do not reconcile cleanly with the point capture; main-course completeness is unknown.
- Andrew deferred the remaining Glo coordinates. 17 Glo points remain according to its point list: 14 tees and 3 targets.
- UDisc coordinate precision is preserved. No Map Manager edits or saves were made.
- huntington-beach-central-park-partial.csv.md includes USGS EPQS elevation for every captured point.

## Public sources

- Elevation: USGS The National Map EPQS, queried 2026-11-24 in meters. All 90 queries succeeded. Raster 60725 reports 1 m resolution. Elevations are coarse terrain context, not surveyed grades.
- Walking network: OpenStreetMap API map extract for the documented bounding box, retrieved 2026-11-24. Credit: © OpenStreetMap contributors. Data is ODbL 1.0: https://www.openstreetmap.org/copyright
- The OpenStreetMap walking graph includes tagged footways, paths, pedestrian ways, steps, cycleways, tracks, and service ways that did not declare access=no/private or foot=no. This is a candidate pedestrian network, not a city-approved route map.

## Walking graph snapshot

- 36 selected OSM ways and 530 source segments become a 706-node, 710-edge graph after attaching all 90 captured course points.
- The source graph has 7 disconnected components. The pairwise matrix contains 688 unreachable ordered pairs out of 8,100. Do not silently route across disconnected components.
- 12 point-to-path connectors exceed 50 m; the longest is 66.18 m. Connectors are straight-line estimates and may cross grass, landscaping, play areas, water, or other obstacles.
- walking_distance_matrix.json contains shortest-path distances only within the saved graph; null means no mapped route was found.
- throw_candidates.json contains 86 same-feature tee-to-target geometric combinations. It does not encode active status, allowed pairings, obstacles, or playability.

## Files

- huntington-beach-central-park-partial.csv.md: 90 coordinates plus USGS elevation.
- walking_graph.json: OSM line network, point attachments, and provenance.
- walking_distance_matrix.json: shortest walking distances for the captured nodes.
- throw_candidates.json: candidate throw lengths and elevation deltas.
- route_optimizer.py: reusable one-person route and two-person makespan optimizer for a selected set of marker points.
- planner_architecture.md: layer separation, inputs, and scoring requirements.

## Still required for a publishable layout or guide

- Reconcile UDisc overview totals and capture any main-course points that are missing; add the 17 deferred Glo points when Andrew provides them.
- Capture point activity/status, correct hole-to-tee/target eligibility, and any shared-position rules from UDisc.
- Verify route gaps, park access, crossings, and safety against current aerial imagery and/or targeted owner walkthrough.
- Supply the actual selected layout and common start/finish location before producing a one-person or two-person guide.
- Add explicit physical obstacles and throw corridors before automated safety/difficulty scoring.
