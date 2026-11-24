# Provisional 18-hole layout recommendation

**Prepared 2026-11-24 from captured UDisc geometry.** This is a concrete course-play draft for owner review. It is not saved to UDisc and does not modify the existing Google guide.

## Suggested sequence

The order below is a geographic continuity pass from the Goldenwest shop/course parking lot. It minimizes straight-line transitions with nearest-neighbor starts plus 2-opt; it is **not a verified walking route**. The incomplete OSM graph has gaps and disconnected areas.

| Hole | Feature ID | Tee → target | Throw distance (ft) | EPQS elevation change (ft) | Tee-to-target mapped walk (ft) | Review note |
|---:|---|---|---:|---:|---:|---|
| 1 | `1p9M` | Short (`V05X`) → C (`3eq7`) | 256.2 ft | -1.3 ft | 336.0 ft | Confirm UDisc pairing and throw corridor before play. |
| 2 | `xUmd` | Main (`7pck`) → B (`0yZj`) | 304.1 ft | -1.1 ft | 8824.8 ft | Unusually long mapped tee-to-target route; inspect path coverage/access. |
| 3 | `Ezga` | Short (`sQOa`) → B (`owUC`) | 204.7 ft | 1.9 ft | 437.3 ft | Short tee chosen to avoid the mapped 8,990 ft Main-tee route anomaly. |
| 4 | `hKOs` | Main (`gijg`) → A (`TMsW`) | 388.1 ft | -1.8 ft | 542.0 ft | Long throw; confirm New 16 target is current and eligible. |
| 5 | `EAbF` | Short (`qaV0`) → C (`pin_zcoeqi4jm5zh5hmcz57eauvc`) | 237.2 ft | 1.7 ft | 282.8 ft | Confirm UDisc pairing and throw corridor before play. |
| 6 | `AUNO` | Short (`Re3P`) → B (`9vGv`) | 243.8 ft | -0.6 ft | 403.5 ft | Confirm UDisc pairing and throw corridor before play. |
| 7 | `mrpQ` | Main (`imrS`) → A (`myip`) | 249.0 ft | 1.4 ft | 317.9 ft | Confirm UDisc pairing and throw corridor before play. |
| 8 | `Ie4R` | Main (`F63l`) → A (`HBE4`) | 260.2 ft | -7.7 ft | 1480.0 ft | Confirm UDisc pairing and throw corridor before play. |
| 9 | `uQRn` | Short (`2gfV`) → A (`xQW4`) | 269.7 ft | 8.9 ft | 1176.2 ft | Confirm UDisc pairing and throw corridor before play. |
| 10 | `znrL` | Short (`qYVq`) → B (`8twa`) | 271.3 ft | -0.5 ft | 311.7 ft | Confirm UDisc pairing and throw corridor before play. |
| 11 | `k2cf` | Short (`mllO`) → B (`do45`) | 239.8 ft | 0.1 ft | 249.3 ft | Confirm UDisc pairing and throw corridor before play. |
| 12 | `Vsry` | Short (`6aaF`) → C (`lY9y`) | 224.7 ft | 0.7 ft | 294.9 ft | Confirm UDisc pairing and throw corridor before play. |
| 13 | `rflz` | Main (`Av9h`) → B (`bbaN`) | 260.5 ft | -2.0 ft | 338.6 ft | Confirm UDisc pairing and throw corridor before play. |
| 14 | `jeeP` | Main (`DsgO`) → A (`rPlT`) | 309.4 ft | -6.1 ft | No mapped path | No mapped route in current graph; access is unresolved. |
| 15 | `3XO3` | Main (`Uymn`) → C (`749W`) | 238.8 ft | 8.1 ft | 691.3 ft | Confirm UDisc pairing and throw corridor before play. |
| 16 | `PNWY` | Short (`DagR`) → B (`pIRP`) | 227.7 ft | 11.2 ft | 267.1 ft | Confirm UDisc pairing and throw corridor before play. |
| 17 | `6zbN` | Main (`R5FP`) → B (`lyGk`) | 229.7 ft | 26.4 ft | 438.6 ft | Main tee is about 27.6 ft from mapped playground; confirm clear corridor. Short tee alternative exists. |
| 18 | `D0OQ` | Short (`BDFb`) → A (`b435`) | 254.3 ft | 10.4 ft | 875.0 ft | Confirm UDisc pairing and throw corridor before play. |

## What this draft gives you

- 18 holes, one candidate pairing from each of the 18 captured main-hole feature groups; throw distances range 205–388 ft (mean 260 ft).
- Geographic continuity estimate: about 2,736 ft of straight-line transitions including parking start/end. 4,514 ft of inter-hole transitions have mapped-network routes; 1 of 17 inter-hole legs have no path in the saved network. This is not walking mileage.
- Pairings come from same-feature tee/target geometry. UDisc eligibility is unverified; treat each as a proposal until checked against the active layout.
- Obstacles and throw corridors were not verified. The 6zbN Main tee is flagged near a mapped playground. Keep that hole out if clearance is not obvious; use its Short tee to target B (113 ft, +21.9 ft) as the conservative geometry alternative.
- This is a main-course draft. A Glo-specific playable layout and light-placement guide still need the remaining 14 Glo tee coordinates and current pairing confirmation.

## Suggested use

Use the sequence as a same-day test layout: confirm each tee-target pairing on UDisc; skip any target that is not currently available; walk the 6zbN and graph-gap transitions before committing. If a pairing is unavailable, swap only within the same feature using `layout_candidates_partial.json` and recheck distance and path diagnostics.

## Data and rollback

- Throw distances/elevation (source values remain in meters; this layout displays feet): `layout_candidates_partial.json`, derived from `points_partial.csv` and USGS EPQS.
- Route ordering: captured point coordinates plus owner-confirmed Goldenwest parking; straight-line geography only.
- Rollback: remove this recommendation file and its ledger/session references. No UDisc or Google Doc changes were made.
