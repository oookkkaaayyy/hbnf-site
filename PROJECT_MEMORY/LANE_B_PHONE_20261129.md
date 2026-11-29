# Lane B: iPhone pass (2026-11-29)

Worker hbnf-edge versions deployed: 48735262 (phone layout, popups, profile CSS), 83a03d3c (chrome compaction, strokes column, body padding), 727c934f (popup z-index 90000). Rollback target: 81d9e400-e729-4879-bf0c-d0131fe8c394 (previous), original 5a80b63a-1c65-455b-841d-3bb80e8c9894.

## Changes
- Hole labels: holes with no library match (new tee/basket pairing, e.g. 3, 4, 18) now get a derived label via nm2() in the patched holemap (pad name from same pad id, basket name from nearest library basket within 40 m). hm2.js cache key v=3.
- Round, <=600px: one-screen dashboard. Date dropdown on top (the existing select is absolutely positioned above the hero; the SPA re-renders nodes so it is not reparented), compact winner banner, map, chips 1-9/10-18, hole detail strip, standings (Par and Strokes) in the remaining height with internal scroll. --mh on phone = innerHeight - top - 10; Leaflet invalidateSize on change. Body padding-bottom forced 8px on phone via JS.
- Status row compacted on phone (Last played, Reserve, Retainer hidden on phone only).
- Stats, <=600px: single-column player cards with 4 labelled metrics, league tiles 2 per row, charts single column with alternate date labels hidden.
- League tiles open detail popups (.lgp): Rounds, Players, Avg field, Avg winning score, Best round (top 15), Biggest field (top 15), Most wins. Names inside are profile links; popup z-index 90000 sits below profile popup (99999).
- Profile popup Overview, <=600px: 4-column compact tiles, compact hero and header; fits without scroll (checked with 19 tiles at 390x750).

## Verification
Built-in browser pane at 390x750 only. Not verified on a real iPhone or iPad.

## Notes
- HM_CSS is derived from HOME_CSS lines containing .hmp; phone hole rules are prefixed #main.rd.rdm so they stay out of hm2.css.
