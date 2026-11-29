# Stats page: league section, tappable tiles, par fix, 2026-11-29 13:4x PT

- hbnf-edge 81d9e400-e729-4879-bf0c-d0131fe8c394 live. Prior d0e65984. Original rollback 5a80b63a-1c65-455b-841d-3bb80e8c9894.
- Stats tab: two collapsible sections (League, Players), state kept in JS across re-renders. League: seven tiles (Rounds, Players, Avg field, Avg winning score, Best round, Biggest field, Most wins) and two bar charts by round (winning score, players). Data from HBStats.load() rounds dated 2026 up to today (LA).
- Player tiles: the whole tile is tappable and opens the profile popup (delegated click forwards to the name link).
- Par fix: hbstats.js patched (PR.patchStats) so round relative score uses UDisc udiscSync relativeScore when present. Resolves the open 2026-11-24 mismatch: profile and stats now show -6 for Jacob O and Andrew, Andrew season total -158, same as home. Cause: rounds without holePars in scorecardText defaulted every hole to par 3 (54) while the real layout is 56.
- Verified in built-in browser at 1024x704: league section 306px tall, one row of tiles, two charts, collapse/expand works, tile tap opens popup.
