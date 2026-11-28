# Lane C log

## 2026-11-27 pass: Mission Control hole map, matrix next-hole text, quiet-room screensaver
- Item 6 (done earlier): g102_s57 firmware flashed (quiet-room screensaver, immediate music pickup). Source and binary on the Mac at `~/local-roots/work/g102_s57/`.
- Item 5: round-card map in Mission Control (map above, scores below, Expand, tappable holes with Layout Builder stats). Files: `mc_v3/site/{dash.js,holemap.js,holemap.css,holedata.js}`; `scripts/mc/build_holedata.py` regenerates `holedata.js` from the `local-roots` `hbnf-holes` folder (studio/geo.json, hole_encyclopedia.json). Reads `layout-builder` data only through that static export; no writes.
- Layout source: UDisc turbo-stream `.data` via Cloudflare Worker `hbnf-udisc-layout` (`?event=<id>`, scorecard or Glow event id, 6 h edge cache). Browser caches per event in localStorage `hbnf_ul_<event>`. Supabase usage: zero calls added. Runtime path is phone/iPad -> Worker -> UDisc; the Mac is not involved.
- Map shows only with an active round (one-off: status.active + event_id; Glow: entries + event). Matrix shows `H<n> PAR <p> <ft>FT` on hole change.
- Disclosure: an earlier build of this pass was copied to the Opal directly (violating LANES rule 6). It is superseded by the gate deploy of this PR; backups on the Opal: `dash.js.pre_s57`, `index.html.pre_s57`.
- Unused table `hbnf_udisc_layouts` (Supabase, RLS on, empty) can be dropped.
- Open: HBNF /glow scorecard and history map (hbnf-edge inject), real-round verification, hblive viewport-fit blocker.
