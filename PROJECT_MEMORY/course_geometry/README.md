# Huntington Beach Central Park geometry planner

Status: durable partial geometry, elevation, site-feature, walking-network, and route-optimization foundation. Not yet ready to issue a recommended playable 18-hole layout or final light guides.

## Geometry inventory

- UDisc Map Manager overview showed 40 tees and 69 target positions. The separate Glo course page showed 14 tees and 10 targets. Their scope and totals are not reconciled with this capture.
- points_partial.csv contains 90 UDisc records: 83 records grouped under main-course feature IDs and 7 Glo targets. Main-course completeness is unresolved.
- Andrew deferred Glo capture. Its point list had 14 tees and 3 targets still missing.
- Coordinate display precision is preserved; no Map Manager edits or saves were made.
- USGS EPQS returned elevation for all 90 course points and 706 walking-graph nodes. The chosen Goldenwest parking centroid was also queried. Reported raster resolution is 1 m; USGS says service-wide RMSE is 0.53 m, not a location-specific guarantee.
- Elevation values are terrain context, not survey data. The observed course-point range was 0.62 to 12.90 m, mean 10.33 m.

## Walking network and site context

- OpenStreetMap snapshot: 36 selected footway/path/cycleway/service ways, 530 source segments, 708 final graph nodes and 713 edges, including point and parking connectors.
- Credit: © OpenStreetMap contributors. Data is ODbL 1.0: https://www.openstreetmap.org/copyright. Snapshot query bbox: -118.0103,33.6968,-118.0058,33.7001; retrieved 2026-11-24.
- Only allowed route start: the Goldenwest shop/course parking lot, OSM feature 187489243, confirmed by Andrew. It connects to the mapped walking network by a 7.02 m straight connector. The other three mapped parking areas are not disc-golf route starts.
- The walking graph has 7 disconnected components. The 91-point distance/time matrices have 696 unreachable ordered pairs out of 8,281. Null means no path was found; do not route across it.
- 12 course-point connectors exceed 50 m; the longest is 66.18 m. Connectors are straight-line estimates, may cross grass or obstacles, and are not mapped paths.
- site_features.json preserves 44 nearby mapped park features, including water, playgrounds, gates, parking, buildings and paths. site_proximity.json measures each saved point to those features. It flags UDisc point R5FP (feature ID 6zbN, Main tee) 8.4 m from a mapped playground polygon; confirm before using it.
- OSM features are incomplete and may be outdated. Trees, low branches, throw corridors, closures, and night safety are not comprehensively mapped. No aerial-image classification or field verification has been performed.

## Elevation-based route cost

- walking_graph.json stores EPQS elevation for mapped path nodes and a 10 m smoothed grade for mapped-way edges.
- walking_time_matrix.json estimates directional walking time with Tobler’s hiking function. It uses a provisional 0.6 speed factor on unmapped straight connectors. The model is generic, uncalibrated for carrying lights or nighttime walking, and sensitive to local DEM error.
- walking_distance_matrix.json provides shortest mapped distance for comparison.
- The source model is Tobler’s 1993 variable-terrain hiking model; the formula is documented in Esri’s vertical-factor reference. These are estimates, not observed walking times.

## Official City map context

- City of Huntington Beach course information and its Central Park West aerial map both place the course and course parking by Goldenwest. This independently corroborates the owner-confirmed Goldenwest shop/course lot as the only route start; the owner statement remains the controlling selection. Sources, scope limits, and what these older/static maps cannot establish are recorded in `city_reference_notes.md`.
- The city sheet's static hole/basket and multiple-tees/pins fields do not establish current UDisc inventory or basket state. The aerial map was not used for obstacle/path classification.

## Throw candidates

- throw_candidates.json records 86 same-feature tee-to-target geometric combinations: horizontal distances 28.2 to 129.9 m and EPQS elevation deltas -2.92 to +8.06 m.
- UDisc activity/status, valid tee-to-target pairings, current basket state, safety, and obstacles were not captured. These rows are geometric candidates only, not playable recommendations.

## Reusable route optimizer

- route_optimizer.py consumes walking_time_matrix.json for estimated minutes or walking_distance_matrix.json for meters.
- Input is the selected marker-point IDs, start, optional end, and one or two people.
- Two-person routing minimizes the larger worker cost using deterministic tour cuts, seed partitions, and local moves/swaps. It is a heuristic best-found result, not a proof of global optimality.
- Disconnected tasks are rejected rather than silently bridged.

## Existing HBNF output format

- The current 11/17/26 Google Doc is 1bVD5G_XKRNZmFWJL3R1StvDIH-O6bT31bQCykyhmH9o. It has a one-person tab and a “2 People” tab, each using compact numbered checkbox stops, place names, hole numbers served, and totals.
- That document was inspected read-only and left unchanged. The older 7/18/26 DOCX is not the current template.

## Still required before final outputs

- Reconcile UDisc course totals and capture missing main-course records/statuses when browser access is available; add Glo positions later when Andrew provides them.
- Identify the selected round layout, current basket positions, and point-pair eligibility.
- The Goldenwest lot identity is owner-confirmed; field-check the exact 7.02 m connector alignment before treating it as a verified walking path.
- Validate mapped route gaps, crossings, and play-area clearance; add tree/canopy, obstacle, and safety layers from suitable imagery or targeted owner observations.
- Set layout scoring weights and constraints only from owner-approved preferences.
- Generate the chosen layout, one-person guide, two-person guide, and diagnostics from the existing Docs format without overwriting existing owner content.

## 2026-11-24 live UDisc main-hole capture

A read-only pass through the 18 active main-hole Map Manager lists found and captured 13 point records absent from the earlier CSV: 10 tees and 3 targets. Together with the existing records, the CSV now contains 103 records (96 main-hole point-list entries and 7 Glo targets). The 13 new rows preserve the displayed Advanced latitude/longitude precision. No Map Manager fields were changed or saved.

The Map Manager overview separately reports 40 tees and 69 target positions; those are overview totals whose relationship to repeated/shared per-hole records and the Glo page has not been reconciled. Therefore this capture establishes completeness for the 96 point links visible in the 18 main-hole lists at capture time, but does not certify every unique map element. Owner-deferred Glo capture remains deferred: 14 Glo tees and 3 Glo target positions were not added.

The 13 new points have not yet been incorporated into the walking graph or distance/time matrices; those routing artifacts remain based on the prior 90-point bundle and must be regenerated before using route outputs for these points. Elevation fields are blank for the new rows pending batch EPQS lookup. The Goldenwest course-side lot remains the only allowed route start.


## 2026-11-24 complete main-hole point capture and route refresh

The 13 new UDisc Advanced records now have USGS EPQS elevations (raster 60725, 1 m resolution), and the walking graph and both all-pairs matrices now include all 103 CSV records plus the owner-confirmed Goldenwest start (104 matrix nodes). The graph contains 721 nodes and 726 edges; each added point connects by a straight-line connector to its nearest OSM walking-network node. These connectors remain unverified on foot and can cross grass or obstacles. Existing OSM path coverage caveats still apply.

The 18 active main-hole lists shown during capture account for 96 point entries, plus 7 existing Glo targets. UDisc overview totals (40 tees/69 target positions) remain unreconciled to per-hole/shared positions. The owner deferred capture of 14 Glo tees and 3 Glo target positions; no Map Manager edits were made. Only the Goldenwest shop/course lot is an allowed start.
