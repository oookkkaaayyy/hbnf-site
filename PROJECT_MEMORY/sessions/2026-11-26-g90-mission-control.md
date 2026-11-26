# g90 mission control redesign and UV floor (2026-11-26)

Regression cause: the g89 change that hid the Speed card in Auto left an empty grid row (Brightness box huge, gap, tiny UV).

Redesign (Opal /www/mission-control-local, index.html with dash.js v90, controls.js v90, mc.css v90):
- Three columns in landscape: Round (leaderboard, UDisc link field, Show on matrix, Tag round, End round) | Style + Color | Light (Brightness, Speed hidden in Auto, UV Bar/Rim) + Celebrate. Portrait stacks the same cards.
- Round sheet removed; leaderboard is on the main screen. Pasting a UDisc link starts the round automatically (debounced), Start button as fallback. Show tags and All tags moved to More.
- Speed lives inside the Light card so hiding it leaves no gap. No explanatory copy; empty leaderboard shows 'No scores'.
- Verified in Chrome at 1024x768 with simulated leaderboard entries (test only). Not verified at phone width (window would not resize below desktop minimum).
- Opal backups: dash.js.pre_g90, controls.js.pre_g90, index.html.pre_g90.

UV: firmware g90 floors beat-mode output at 22% of the lamp cap (base is max(base, 0.22 x cap)). Silent probe: rim and bar settle at 56 of 255; beats reach 97 to 107 at low music level. Rollback: g89 bin and usermod.pre_g90.txt (~/b/g88/src).

UDisc on iPad mini: UDisc help page lists iOS 18 or newer as the supported OS for app and website; iPad mini 5 is the oldest mini that runs iOS 18. Older minis cannot load it in any browser (all iOS browsers use WebKit). Workaround: start the round from the iPhone by pasting the link into the Cart page; round state is shared through Supabase, so the iPad shows the leaderboard.

Files: work/g89 (dash.js, controls.js, mc.css, index.html, matrix_elite_g90.bin, usermod.g90.txt).
