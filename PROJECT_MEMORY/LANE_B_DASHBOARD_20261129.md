# Lane B home dashboard layout, 2026-11-29 12:5x PT

Owner feedback: expanded map chips wrapped 18 onto its own row, hole description cut off, round table jumped wide on scroll, wasted space below map, standings tacked on.

- hbnf-edge version 3b3e6430-b831-4905-82e0-c992ec846829 live at 100%. Previous: bcc244ee, 9fa03464, b9c06d5a, 2c240d5b, 6042fe28, 796e7b51. Original rollback: 5a80b63a-1c65-455b-841d-3bb80e8c9894.
- Chips: 10 columns (All + 18 = two rows). Hole description moved to top of the detail banner (order:-1, large, wraps).
- Home Round view at 860px and up: single-screen dashboard, map column left, scorecards right, page does not scroll. Status and tabs share one row. Height set by JS from viewport (--mh).
- Standings clone removed from Round view. Jump-wide glitch cause: layout toggled on map presence during re-render; now keyed on date having a map.
- Verified in built-in browser: 1024x768 and 1440x900 doc height equals viewport, table fits without inner scroll; expanded map chips 2 rows, banner inside viewport.
- Not verified: portrait, iPhone, layout guard run, profile view after these changes.
- Module sources live in the worker (patch_home.mjs via /content/v2); Mac copy ~/HBNF/lane_b_ui/patch/patch_home.mjs is older than the deployed one.
