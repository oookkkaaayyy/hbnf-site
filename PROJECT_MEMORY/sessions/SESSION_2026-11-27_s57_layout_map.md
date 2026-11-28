# s57 layout map (queue item 5)

## Layout source: UDisc directly
- `https://udisc.com/scorecards/<scorecard_id>.data` (one-off rounds) and `https://udisc.com/events/<event_id>/leaderboard.data` (Glow events) return React Router turbo-stream data. Decoded, `holes[]` has per hole: par, distance (m), teePosition and targetPosition lat/lon, doglegs, holeId, pathConfigurationId, tee/target ids. This is the real round layout, including custom Glow layouts (e.g. "HB Glow Dubs 11.24.26", layout 150408).
- UDisc web has no live-round map; its Caddie Book (`/courses/<slug>/layouts/<id>/caddie-book`) is a satellite map with a bottom sheet and Overview/1..18 tabs (par, ft per hole). Our view follows that pattern: map above, scores below, tap a hole for details, Expand for map-first.
- Cloudflare worker `hbnf-udisc-layout` (account Andrewzarnich@gmail.com, https://hbnf-udisc-layout.azworker.workers.dev/?event=<scorecard_id|event_id>) fetches, decodes and returns compact JSON {layout, holes:[{n,par,m,ft,tee,basket,dog,hid,tid,gid,pc}]}; cached 6 h at the edge. Supabase edge function slots are at the plan limit, so it is a Worker.

## Mission Control (live on Opal /www/mission-control-local, backups *.pre_s57)
- Files: dash.js (hooks), holemap.js, holemap.css, holedata.js (window.HBD from Layout Builder: hole stats keyed by UDisc hole|tee ids, built by build_holedata.py). Sources on Mac: ~/local-roots/work/g102_s57/mc2.
- Map shows only while a round is active (one-off status.active, or Glow feed label GLOW with event id). Hole details (par, ft from UDisc; avg, birdie/par/bogey %, aces, rank from Layout Builder stats when the hole matches by UDisc ids and basket within 9 m).
- Next-hole text on matrix: "H<n> PAR <p> <ft>FT" 7 s on hole change.

## Open
- HBNF /glow scorecard and history pages: not wired. Page is served by worker hbnf-edge (domain hbnightflyers.com) in front of service HBNF; hbnf-edge already injects JS/CSS via `inject()`. Plan: inject a script tag for the shared map module there, mounted on the scorecard view. Do not deploy the repo (LIVE_SYNC_WARNING.md).
- Full dash.js/holemap.js/holedata.js not yet in this repo; copies on the Mac and the Opal.
- LEDGER, DECISIONS, SESSION_LOG entries pending.
