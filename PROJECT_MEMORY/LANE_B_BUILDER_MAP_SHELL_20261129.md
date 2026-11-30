# Layout Builder map shell and print (2026-11-29)

Repo: local-roots, app/public/hbnf-holes/studio (index.html, studio.js v53, vendor/mapx.js). PRs 396, 398 to 406 (397 closed unmerged, superseded).

Phone map: slides between sizes (grid-template-rows transition .34s, Leaflet resized per frame); compact at sheet scrollTop>24 with room>280, expands at <=4. Default 42/58 split, build 36/64, placement 60/40.
Full screen: expand button on the map; bottom strip with prev/next, Edit/Done and 18 hole chips. Edit opens the real panel as a bottom sheet above the strip; #map height:auto with bottom var(--bot) (v52 fix, earlier height:100% ignored the offset). fsFollow refits the map to the selected hole plus any previewed swap after edits, panel resize (ResizeObserver) and renderAll.
Key: one row (Easier, 3 dots, Harder, Pad, Basket, Overlap; Swap option only while a swap is previewed). legendFit adds .tight/.tighter to hide labels if it would overflow.
Layers button (stack icon, above fit): popover with Unused spots, Trees, Edit trees. Persisted in localStorage hbnf_layers. Trees drawn near-invisible (scale .5, opacity .4) unless editing. Edit trees: chip with Add (drops at map center), Delete, Done; trees draggable and tappable. Locations tab Trees and OB flow unchanged.
Hole editor (inlineHtml): Pad/Basket selects, Par segmented, Undo/Earlier/Later/Lock row, Swap carousel (sort chips wrap, search on its own row, Untested), stats grid. Card tap or tap a faint candidate line on the map previews the swap (st.ep, purple dashed ghost, one-line deltas) and sticky Apply/Cancel applies it. "Par, order, replace" toggle removed.
Text containment (v53): swap cards clip children with ellipsis (.sc>* min-width:0, overflow hidden). Overflow scan method: for every visible text element compare its Range rect to its nearest button/card/label box and the viewport; run per view (route, selected, scrolled, full, full edit, preview, layers, Locations, History, Auto) at 390x844. Result after v53: no real overflow (remaining flags are ellipsis titles and off-screen scroll strips).
Last used shown as a date (fmtD, e.g. Nov 24) in rows, cards and stats; "Latest" removed.
Map controls match the shared map: round icon buttons, bullseye location, fit icon, help "?" popover (localStorage hbnf_maphelp).
Long-press tools: shared MapX copied to vendor/mapx.js (v3, same origin because the pane blocked round.hbnightflyers.com). Drift risk: re-copy if round mapx.js changes.
Top bar: one row (Cart, base select, Undo, overflow menu with Reset and Copy). Tabs: one row. Route toolbar: New layout, layout name, Print menu.
Removed: pull and keep tags from the builder; keep class from map pins (hbnf-edge). Live pull tag only in Glow rounds (hbnf-edge 4baf3f5f).
Print: in-app viewer (iframe) with Back and Print, safe-area top. Letter fit verified by measurement. No instruction text; no start row.
QA 390x844 (v53): map 320 px expanded, 183 px compact, animated; key 26 px one row; tree add and delete; full-screen edit sheet with selected hole and swap ghost both above the sheet.
Rollback: revert PR 396 to 406 in local-roots.
