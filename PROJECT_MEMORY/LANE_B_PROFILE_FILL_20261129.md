# Lane B: profile Overview fill (2026-11-29)

Worker hbnf-edge versions: 272cc2cf (profile CSS), 6660e028 (no-cache on /profile/*.js). Previous: a2490450. Original: 5a80b63a-1c65-455b-841d-3bb80e8c9894.

- Profile popup Overview, <=600px: .hbp-body is a flex column; the two tile grids grow (flex 2 and 3 by row count) with grid-auto-rows 1fr, tiles centre their content, value font clamp(16px, min(2.7vh, 5.6vw), 24px), labels wrap to two lines. Fills the screen at 396x860 with no scroll. Other tabs (Rounds, Partners) unchanged.
- Cause of the earlier tiny tiles: the previous pass sized tiles for a 750 px tall viewport; a real iPhone is taller.
- /profile/*.js had long edge/browser caching with a fixed ?v=1 URL, so profile CSS changes did not reach browsers. The worker now sends Cache-Control: no-cache for /profile/*.js. Devices that cached the old file may need one reload.
