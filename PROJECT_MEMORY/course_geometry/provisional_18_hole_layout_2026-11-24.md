# Provisional 18-hole layout recommendation

**Prepared 2026-11-24 from captured UDisc geometry.** This is a concrete course-play draft for owner review. It is not saved to UDisc and does not modify the existing Google guide.

## Suggested sequence

The order below is a geographic continuity pass from the Goldenwest shop/course parking lot. It minimizes straight-line transitions with nearest-neighbor starts plus 2-opt; it is **not a verified walking route**. The incomplete OSM graph has gaps and disconnected areas.

| Hole | Feature ID | Tee → target | Throw | EPQS elevation change | Tee-to-target mapped walk | Review note |
|---:|---|---|---:|---:|---:|---|
| 1 | `1p9M` | Short (`V05X`) → C (`3eq7`) | 78.1 m | -0.40 m | 102.4 m | Confirm UDisc pairing and throw corridor before play. |
| 2 | `xUmd` | Main (`7pck`) → B (`0yZj`) | 92.7 m | -0.34 m | 2689.8 m | Unusually long mapped tee-to-target route; inspect path coverage/access. |
| 3 | `Ezga` | Short (`sQOa`) → B (`owUC`) | 62.4 m | +0.57 m | 133.3 m | Short tee chosen to avoid the mapped 2.7 km Main-tee route anomaly. |
| 4 | `hKOs` | Main (`gijg`) → A (`TMsW`) | 118.3 m | -0.54 m | 165.2 m | Long throw; confirm New 16 target is current and eligible. |
| 5 | `EAbF` | Short (`qaV0`) → C (`pin_zcoeqi4jm5zh5hmcz57eauvc`) | 72.3 m | +0.51 m | 86.2 m | Confirm UDisc pairing and throw corridor before play. |
| 6 | `AUNO` | Short (`Re3P`) → B (`9vGv`) | 74.3 m | -0.18 m | 123.0 m | Confirm UDisc pairing and throw corridor before play. |
| 7 | `mrpQ` | Main (`imrS`) → A (`myip`) | 75.9 m | +0.42 m | 96.9 m | Confirm UDisc pairing and throw corridor before play. |
| 8 | `Ie4R` | Main (`F63l`) → A (`HBE4`) | 79.3 m | -2.35 m | 451.1 m | Confirm UDisc pairing and throw corridor before play. |
| 9 | `uQRn` | Short (`2gfV`) → A (`xQW4`) | 82.2 m | +2.72 m | 358.5 m | Confirm UDisc pairing and throw corridor before play. |
| 10 | `znrL` | Short (`qYVq`) → B (`8twa`) | 82.7 m | -0.14 m | 95.0 m | Confirm UDisc pairing and throw corridor before play. |
| 11 | `k2cf` | Short (`mllO`) → B (`do45`) | 73.1 m | +0.02 m | 76.0 m | Confirm UDisc pairing and throw corridor before play. |
| 12 | `Vsry` | Short (`6aaF`) → C (`lY9y`) | 68.5 m | +0.22 m | 89.9 m | Confirm UDisc pairing and throw corridor before play. |
| 13 | `rflz` | Main (`Av9h`) → B (`bbaN`) | 79.4 m | -0.61 m | 103.2 m | Confirm UDisc pairing and throw corridor before play. |
| 14 | `jeeP` | Main (`DsgO`) → A (`rPlT`) | 94.3 m | -1.87 m | No mapped path | No mapped route in current graph; access is unresolved. |
| 15 | `3XO3` | Main (`Uymn`) → C (`749W`) | 72.8 m | +2.46 m | 210.7 m | Confirm UDisc pairing and throw corridor before play. |
| 16 | `PNWY` | Short (`DagR`) → B (`pIRP`) | 69.4 m | +3.42 m | 81.4 m | Confirm UDisc pairing and throw corridor before play. |
| 17 | `6zbN` | Main (`R5FP`) → B (`lyGk`) | 70.0 m | +8.06 m | 133.7 m | Main tee is 8.4 m from mapped playground; confirm clear corridor. Short tee alternative exists. |
| 18 | `D0OQ` | Short (`BDFb`) → A (`b435`) | 77.5 m | +3.18 m | 266.7 m | Confirm UDisc pairing and throw corridor before play. |

## What this draft gives you

- 18 holes, one candidate pairing from each of the 18 captured main-hole feature groups; throw distances range 62.4–118.3 m (mean 79.1 m).
- Geographic continuity estimate: about 0.83 km of straight-line transitions including parking start/end. 1.38 km of inter-hole transitions have mapped-network routes; 1 of 17 inter-hole legs have no path in the saved network. This is not walking mileage.
- Pairings come from same-feature tee/target geometry. UDisc eligibility is unverified; treat each as a proposal until checked against the active layout.
- Obstacles and throw corridors were not verified. The 6zbN Main tee is flagged near a mapped playground. Keep that hole out if clearance is not obvious; use its Short tee to target B (34.4 m, +6.66 m) as the conservative geometry alternative.
- This is a main-course draft. A Glo-specific playable layout and light-placement guide still need the remaining 14 Glo tee coordinates and current pairing confirmation.

## Suggested use

Use the sequence as a same-day test layout: confirm each tee-target pairing on UDisc; skip any target that is not currently available; walk the 6zbN and graph-gap transitions before committing. If a pairing is unavailable, swap only within the same feature using `layout_candidates_partial.json` and recheck distance and path diagnostics.

## Data and rollback

- Throw distances/elevation: `layout_candidates_partial.json`, derived from `points_partial.csv` and USGS EPQS.
- Route ordering: captured point coordinates plus owner-confirmed Goldenwest parking; straight-line geography only.
- Rollback: remove this recommendation file and its ledger/session references. No UDisc or Google Doc changes were made.
