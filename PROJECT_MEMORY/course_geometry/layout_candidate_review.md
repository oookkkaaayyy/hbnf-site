# HBNF layout candidate review (exploratory, 2026-11-24)

## What this provides

A first evidence-backed geometric shortlist from the captured main-course points, with walking transition estimates. It is a preparation artifact for Andrew's review, not a claim that these combinations are active, safe, or selected in UDisc. No existing Google Doc was changed.

## Candidate screen

- 122 tee-to-target geometric combinations across 18 active main-hole feature groups.
- For each feature group, the table below picks one exploratory representative near 75 m with smaller absolute EPQS elevation change and a lower mapped walking transition as tie-break factors.
- Formula is deliberately exposed: `abs(throw distance - 75 m) + 1.5 * abs(elevation delta) + min(walking distance / 30, 5)`. These are arbitrary, unapproved weights; ranking is a starting point for comparing candidates, not a recommendation score.
- Exact pair eligibility has not been verified. Safety/corridors/tree clearance are unknown. Glo tees are not captured, so no complete Glo layout can yet be scored.
- 14Tall is owner-supplied; remaining 14 Glo tee coordinates are outstanding. The newly created Hanging by 15 point has a provisional record ID pending UDisc readback.

| Hole feature ID | Tee | Target | Throw m | Elevation delta m | Walking transition m | Exploratory score |
|---|---|---|---:|---:|---:|---:|
| 1p9M | Short | C | 78.1 | -0.40 | 102.4 | 7.11 |
| 3XO3 | Main | C | 72.8 | +2.46 | 210.7 | 10.89 |
| 6zbN | Main | C | 74.0 | +7.86 | 132.3 | 17.20 |
| AUNO | Short | B | 74.3 | -0.18 | 123.0 | 5.07 |
| D0OQ | Main | C | 74.3 | +2.10 | 281.8 | 8.85 |
| EAbF | Short | C | 72.3 | +0.51 | 86.2 | 6.34 |
| Ezga | Main | A | 69.6 | +0.17 | 2,741.7 | 10.66 |
| Ie4R | Main | A | 79.3 | -2.35 | 451.1 | 12.82 |
| PNWY | Short | B | 69.4 | +3.42 | 81.4 | 13.44 |
| Vsry | Short | C | 68.5 | +0.22 | 89.9 | 9.83 |
| hKOs | Short | New 16 | 79.1 | +0.54 | 382.6 | 9.91 |
| jeeP | Main | A | 94.3 | -1.87 | Not connected | 25.44* |
| k2cf | Short | B | 73.1 | +0.02 | 76.0 | 4.46 |
| mrpQ | Main | A | 75.9 | +0.42 | 96.9 | 4.76 |
| rflz | Main | B | 79.4 | -0.61 | 103.2 | 8.76 |
| uQRn | Short | A | 82.2 | +2.72 | 358.5 | 16.28 |
| xUmd | Short | B | 65.5 | -0.28 | 2,737.6 | 14.92 |
| znrL | Short | B | 82.7 | -0.14 | 95.0 | 11.08 |

`*` The jeeP representative has no mapped tee-to-target walking path; score uses the 5-point capped walking penalty. Do not treat as a routable pair.

## Interpretation

The geometric data yields useful variety: most representative throws sit near 65–82 m; the larger elevation changes (6zbN Main to C, +7.86 m; PNWY Short to B, +3.42 m) are visible as distinct challenge options. The 6zbN Main tee is also only 8.4 m from an OSM playground polygon in the existing diagnostic, so it requires specific field review before consideration. Several candidate pairs have large mapped walking transitions or disconnected paths; these need routing/geospatial inspection rather than acceptance from the score.

The immediate best-supported next step is to treat `layout_candidates_partial.json` as a comparison list, obtain current eligible pairings/basket state and the 14 Glo tee coordinates, then remove invalid combinations and apply owner-selected throw mix/variety preferences. Only then should the route optimizer create a one-person/two-person guide.
