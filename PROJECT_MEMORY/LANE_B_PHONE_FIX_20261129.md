# Lane B: phone fixes 2 (2026-11-29)

Worker hbnf-edge versions: e4713419, 221be0a0, a2490450 (live). Previous: 727c934f. Original: 5a80b63a-1c65-455b-841d-3bb80e8c9894.

## Root causes and permanent fixes (<=600px)
- Full-screen leaderboard flash: the SPA re-renders the Round view every refresh and the map card is absent for about 270 ms; the standings card was flex:1 and expanded to the whole #main. Standings card now has a fixed height (32% of --mh) so it cannot expand when the map is missing.
- Top of page shifted/vignetted: the header was position:sticky and the document was 6 px taller than the viewport (header top margin collapsing through body plus body padding), so the page could scroll and the header slid. Header is now position:relative, margin moved into body padding-top 6px, body padding-bottom 0 on the Round view, so document height equals viewport height (checked 750 = 750).
- Inconsistent edges: main.wrap had 16 px side padding while the header had 8 px margins; wrap padding is now 0 so header, status, tabs, date, hero, map and standings share 8 px side margins.
- Par/Strokes header collision: head and row columns now share fixed widths (Par 48, Strokes 64, chevron 20), head font 10 px.

## Notes
- Edge caching delays a new deploy by roughly 20 to 30 s; test with a fresh query string after waiting.
- Verified in the built-in browser pane at 390x750 only.
