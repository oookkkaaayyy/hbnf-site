# Layout Builder map shell and print (2026-11-29)

Repo: local-roots, app/public/hbnf-holes/studio (index.html, studio.js v48, vendor/mapx.js). PRs 396, 398, 399, 400, 401 (397 closed unmerged, superseded).

Phone map: collapses on sheet scroll or hole selection (data-mapc); default 42/58 split, build 36/64, placement 60/40.
Full screen: expand button on the map; bottom strip with prev/next arrows and 18 hole chips (route and build views).
Map controls match the shared map: round icon buttons, bullseye location, fit icon, Unused toggle inside the key, help "?" popover (pulse dot until first open, localStorage hbnf_maphelp).
Long-press tools: shared MapX copied to vendor/mapx.js (v3, same origin because the pane blocked round.hbnightflyers.com). Drift risk: re-copy if round mapx.js changes.
Top bar: one row (Cart, base select, Undo, overflow menu with Reset and Copy). Tabs: one row, no caret. Route toolbar: New layout, layout name, Print menu (players' sheet, lights 1 and 2 people).
Removed: pull and keep tags from the builder; keep class from map pins (hbnf-edge). Live pull tag only in Glow rounds (hbnf-edge 4baf3f5f).
Print: in-app viewer (iframe) with Back and Print, safe-area top, readable on phone. Letter fit verified by measurement: one-person guide twice per page, two-person guide in two columns, 4-up players' sheet at 10.2in. No instruction text; no start row.
Rollback: revert PR 396 to 401 in local-roots.
