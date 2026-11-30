# Lane B 2026-11-29: live layout guard sweep

Owner approved a local guard run. The repo guard (scripts/layout_guard) needs a Playwright Chromium. The Linux session shell cannot download one, and the Mac agent inbox was denied by the permission system, so the guard itself was not run. Substitute: an in-pane DOM sweep (text clipped, outside viewport, tap target under 40 px, controls touching or overlapping, horizontal scroll) of /, Stats, Tags, /standings, /live, /ace-ledger at 360x740, 396x860 and 768x1024.

Findings: no overflow, clipping or touching controls anywhere. Tap targets under 40 px on the home page: Menu (30 px), the Round/Stats/Tags tabs (32 px), Layout and Expand (33 px), the locate button (36 px), hole chips (37x30).

Fix (hbnf-edge 16d1e6ae-e6c8-4648-85f8-647f91c42ad3, patch_home.mjs phone block): Menu, Layout, Expand and locate 40 px, tabs 40 px. Hole chips stay 37x30 on purpose: 18 chips in two rows are the compact control that keeps the map and standings on one screen (a 40 px version cut the map to 191 px). Documented exception to the 40 px rule. Result at 396x860: document height 860 = viewport, map 205 px, standings 215 px.

Rollback: hbnf-edge version 0ae51a49-14ca-4bf8-a4e4-c3b95429dfe3.
