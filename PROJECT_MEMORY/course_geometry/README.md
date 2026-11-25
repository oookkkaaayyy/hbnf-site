# Huntington Beach Central Park geometry planner

## Glow historical geometry ingestion (2026-11-24)

The versioned geometry contract is `data/glow/CONTRACT.md` (schema v2). The geometry dataset now contains 107 UDisc-captured points, the Goldenwest course-parking start, 14 stable unresolved Glo-tee slots, and 56 source-named legacy positions: 178 position IDs total. Four readable historical guides (2026-01-13, 2026-07-18, 2026-10-24, 2026-11-17) are transcribed as 72 layout-hole records. Distances were not supplied in those guides and remain null. One 2026-07-18 pairing (layout hole 1) is explicitly ambiguous and marked unverified; all other pairings are confirmed against guide text, not live UDisc state. These records are source ingestion, not new layout recommendations.

The course geometry CSV identifies UDisc point IDs and coordinates but does not map most historical “Main”/“Short” locations to physical feature IDs or physical-hole numbers. Historical labels therefore receive stable `legacy:` IDs with null coordinates until exact identity is established. The 14 Glo tee slots have stable IDs but remain 14/14 unresolved for coordinates. Owner-supplied/recorded special target coordinates are retained; “Hanging by 15 pad” has its owner coordinate but no verified UDisc point ID.

Guide inventory: 16 historical layout-guide dates were identified. Four have readable complete layouts. 2026-01-20 has a light guide but no complete layout pairing source; 2026-08-22 has a light guide and no matching layout. No readable alternate was located for the layout originals dated 2025-11-11, 2025-12-02, 2025-12-09, 2025-12-15, 2025-12-22, 2026-02-10, 2026-02-24, 2026-03-03, 2026-04-18, 2026-05-23, and 2026-06-20; these remain unreadable Pages sources in this pass. The 2026-11-24 owner document is marked Draft and is not counted as a historical round.

The 8,825 ft matrix anomaly corresponds to graph nodes `xUmd|7pck` and `xUmd|0yZj` (2,689.79 m); their straight-line separation is about 92 m. This is a graph-route anomaly, but current feature-to-physical-hole mapping does not establish that it is hole 2. The reported missing hole-14 path likewise cannot be assigned to physical hole 14 from current IDs. Both remain explicit investigation gaps, not accepted routes.

A standard-library, CI-free reference validator is at `validate_glow_geometry.py`. No stats files were present at ingestion; it will check future Claude-owned stats keys against these dated layout and position records. Workflow files were not changed because they are outside the authorized paths for this task.

Status: durable geometry, elevation, site-feature, walking-network, and route-optimization foundation. Owner-supplied basket coordinates are recorded. Fourteen Glo tees and the provisional Hanging by 15 UDisc ID remain unresolved. The refreshed graph/matrices cover all 107 points. An exploratory 18-hole shortlist is saved, not a validated playable recommendation.

## Geometry inventory

- UDisc Map Manager overview showed 40 tees and 69 target positions. The separate Glo course page showed 14 tees and 10 targets. Their scope and totals are not reconciled with this capture.
- points_partial.csv contains 107 records: 96 entries from the 18 active main-hole lists and 11 Glo targets. Owner screenshots added four targets, refined Hanging by 9, and added Hanging by 15 with a provisional ID. Fourteen Glo tee coordinates remain pending. Main-course completeness relative to UDisc's overview totals remains unresolved.
- Andrew authorized read-only Glo capture. Practice 2 (tall) and Practice 4 (memorial) are stored at exact Advanced precision; 14Tall is stored at the owner-supplied exact coordinates. The 14 Glo tee coordinates remain to be captured.
- Coordinate display precision is preserved; no Map Manager edits or saves were made.
- USGS EPQS returned elevation for all 107 course points and 617 mapped walking-network nodes. The chosen Goldenwest parking centroid was also queried. Reported raster resolution is 1 m; USGS says service-wide RMSE is 0.53 m, not a location-specific guarantee.
- Elevation values are terrain context, not survey data. The observed course-point range is 0.62 to 12.90 m, mean 10.51 m.

## Walking network and site context

- OpenStreetMap snapshot: 36 selected footway/path/cycleway/service ways and 530 source segments. The current complete graph has 725 nodes and 730 edges, including point and parking connectors.
- Credit: © OpenStreetMap contributors. Data is ODbL 1.0: https://www.openstreetmap.org/copyright. Snapshot query bbox: -118.0103,33.6968,-118.0058,33.7001; retrieved 2026-11-24.
- Only allowed route start: the Goldenwest shop/course parking lot, OSM feature 187489243, confirmed by Andrew. It connects to the mapped walking network by a 7.02 m straight connector. The other three mapped parking areas are not disc-golf route starts.
- The walking graph has 7 disconnected components. The matrices include 107 course points plus the Goldenwest start (108 nodes) and have 832 unreachable ordered pairs out of 11,664. Null means no path was found; do not route across it.
- 13 course-point connectors exceed 50 m; the longest is 66.18 m. Connectors are straight-line estimates, may cross grass or obstacles, and are not mapped paths.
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

- `throw_candidates.json` retains the original 86 same-feature combinations (28.2–129.9 m; elevation delta −2.92 to +8.06 m). `layout_candidates_partial.json` enumerates 122 combinations across the 18 main-hole feature groups (28.2–172.0 m).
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

- Capture the 14 remaining Glo tee coordinates and reconcile the provisional ID for Hanging by 15 pad.
- Identify the current round selection and UDisc tee-target eligibility; capture the 14 Glo tee coordinates and reconcile Hanging by 15's provisional ID.
- The Goldenwest lot identity is owner-confirmed; field-check the exact 7.02 m connector alignment before treating it as a verified walking path.
- Validate mapped route gaps, crossings, and play-area clearance; add tree/canopy, obstacle, and safety layers from suitable imagery or targeted owner observations.
- Set layout scoring weights and constraints only from owner-approved preferences.
- Generate the chosen layout, one-person guide, two-person guide, and diagnostics from the existing Docs format without overwriting existing owner content.

## 2026-11-24 live UDisc main-hole capture

A read-only pass through the 18 active main-hole Map Manager lists found and captured 13 point records absent from the earlier CSV: 10 tees and 3 targets. Together with the existing records, the CSV now contains 103 records (96 main-hole point-list entries and 7 Glo targets). The 13 new rows preserve displayed Advanced latitude/longitude precision. No Map Manager fields were changed or saved.

The Map Manager overview separately reports 40 tees and 69 target positions; those are overview totals whose relationship to repeated/shared per-hole records and the Glo page has not been reconciled. Therefore this capture establishes completeness for the 96 point links visible in the 18 main-hole lists at capture time, but does not certify every unique map element. Andrew has since authorized read-only capture of remaining Glo assets.

The next section records the then-current elevation and walking graph refresh for all 103 points. A later owner-screenshot update below expands the table and graph to 107 points. The Goldenwest course-side lot remains the only allowed route start.


## 2026-11-24 complete main-hole point capture and route refresh

The 13 new UDisc Advanced records now have USGS EPQS elevations (raster 60725, 1 m resolution), and the walking graph and both all-pairs matrices now include all 107 CSV points plus the owner-confirmed Goldenwest start (108 matrix nodes). At that stage the graph contained 721 nodes and 726 edges; each added point connects by a straight-line connector to its nearest OSM walking-network node. These connectors remain unverified on foot and can cross grass or obstacles. Existing OSM path coverage caveats still apply.

The 18 active main-hole lists shown during capture account for 96 point entries; 11 Glo targets are now represented after owner screenshot additions. UDisc overview totals (40 tees/69 target positions) remain unreconciled to per-hole/shared positions. Andrew authorized read-only capture of Glo items. Practice 2 (tall) was read from its Advanced fields at 33.6987849, -118.0070499; its EPQS elevation was refreshed to 12.293886185 m (raster 60725, 1 m resolution). Andrew supplied 14Tall at 33.6978268, -118.0090905. Practice 1 (shop) was previously observed at 33.6989856, -118.0070618; this continuation reconciled it to that exact value and refreshed its EPQS elevation. Practice 4 (memorial) was read from Advanced at 33.6982482, -118.0066195; USGS EPQS returned 12.448874474 m (raster 60725, 1 m). Later owner screenshots added four Glo targets at full displayed precision and a new Hanging by 15 pad. All five target records have EPQS elevations; four new target points and the refined Hanging by 9 point are in the refreshed graph/matrices. No Map Manager edits or saves were made. Only the Goldenwest shop/course lot is an allowed start.

## 2026-11-24 owner screenshot coordinate additions

Andrew supplied screenshots showing the Glo target coordinates: Hanging by 9 pad 33.6990973, -118.0085606; Hanging by 6 long 33.6986163, -118.0086515; Hanging by 14 pad 33.6976929, -118.0096047; Hanging by 12 33.6976869, -118.0081359; and the newly added Hanging by 15 pad 33.6979794, -118.0079575. These are transcribed owner screenshot evidence. The new position's UDisc point ID was not visible, so its CSV key is provisional and must be reconciled on the next read-only Map Manager visit. USGS EPQS elevations were queried for all five. Existing Hanging by 9 CSV row was corrected from rounded values to screenshot precision.

These new Glo targets are appended to the coordinate table and the graph/matrices now cover all 107 points. The 14 Glo tee coordinates remain uncaptured. The basket positions alone do not identify current layout eligibility or safe tee-to-basket pairings, so they support route/layout candidates rather than a final playable recommendation. No Google Doc was changed.

See `layout_scoring_model.md` and `layout_candidate_review.md` for the hard gates, ranking formula, and 18-hole exploratory shortlist. The 18 representative pairings are unverified and must not be treated as playable until UDisc eligibility and safety are checked.


## Planner safeguards and use

Read `LAYOUT_PLANNING_PROTOCOL.md` before producing layouts or light guides. The executable helper files, schema, and regression suite live beside this README. Run `python3 -m unittest discover -s PROJECT_MEMORY/course_geometry -p 'test_layout_planner.py' -v`; CI runs the same suite. The planner compares complete-round alternatives and preserves trade-offs when owner weights are unset. Geometric candidates never become playable/safe claims without current pairing and field evidence. The exact owner plan and live UDisc readback are separate inputs; discrepancies stop delivery.
