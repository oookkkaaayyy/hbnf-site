# TASK: arcade game instructions (Owner 2026-12-03 21:19 PT)

## Owner's words
"I just reviewed the 'guide' displays in arcade. They are INSUFFICIENT. We CAN use words for this (minimally). Wherever possible, just directly mirror the 'real' games' succinct written instructions (controls, 'rules,' whatever) and include visuals to ILLUSTRATE the instructions as appropriate. For games that we made or adapted from preexisting ones (including changes to controls bc it's on a phone, etc), controls should accurately communicate the necessary info, reflecting the exact same style, approach, format, etc used in the 'real' ones. Ground yourself in real-world expertise re: design and approach in REAL games/similar applications."

## Requirements
- Every game in the arcade, not only the ones with obvious gaps.
- Research each original's instruction card, attract screen or manual, and current mobile practice for the same game. Record the source per game.
- Words are allowed and expected, kept minimal. Visuals illustrate the words; they do not replace them. This is the owner's exception to the no-instructional-text rule, for game instructions only.
- "Mirror" means same content, order, brevity and format. Do not copy long copyrighted manual text or original art or branding (see DECISIONS 2026-12-02 23:00, Games); write short instructions in the same style.
- Every statement must be checked against the engine code (controls, scoring, limits, wind, win conditions). Nothing claimed that the game does not do.
- Phone controls are tap and slide anywhere; no on-screen buttons (DECISIONS 2026-12-03 10:30).
- No new pages; instructions stay in the pop-up. One screen without scrolling where the device allows.
- Cover the game pop-up and the pre-challenge ready pop-up; check 2-player and cart wording where it differs.

## Starting points
- mc_v3/site/arcade.js: GUIDE, G_, WIND, guide(), ready(), launch()
- mc_v3/site/arcade.css; mc_v3/site/phone/ (engine.js, local.js, phone.css)
- mc_v3/games/src/hbnf_games.h (game rules and controls), build.py, worker.py
- scripts/layout_guard/sites.mjs (guide-* states; add every game)
- Live: https://arcade.hbnightflyers.com, worker hbnf-arcade 72bd968f (c17a0e3). Publish runbook: INVENTORY.md and WHERE_THINGS_ARE.md.
- Cart copy: Mission Control 21563ab on relay and Opal; republish only after confirming no other chat is working on the Opal.

## Parallel work
Other chats are running: a multi-site admin dashboard and Opal updates. Fetch main before editing and before merging; append to PROJECT_MEMORY, do not rewrite others' entries.

## State verified 2026-12-03 20:25 PT (also in unmerged PR 618)
Cart g163 (rollback fw_g161.bin); Mission Control 21563ab; router usage cuts installed; the cart-script hold is lifted. Do not re-run cart_update_g163.sh or cart_router_usage.sh.

## Result (2026-12-04, PR 627)
Format for every game, in the originals' order: objective line, controls (gesture + action), point table (dot-matrix sprite + value + label), 2-player line on the cart only. Code: mc_v3/site/arcade.js GUIDE/dm()/guide(); styles .gob .gctl .gc .gtab .gr .g2p in arcade.css. Every value checked against mc_v3/games/src/hbnf_games.h and the gesture code in arcade.js (Breakout serves on the first paddle move via the t= target; Lander side jets only while holding; Putt steps back at putts 4, 7, 9 and wind starts at putt 3).
Sources per game (format mirrored, wording our own):
- Snake: Nokia phone manuals, Snake section (manualslib, e.g. Nokia 6185 / 8260 user guides): objective "feed the snake, longer tail, higher score".
- Pong: Atari 1972 cabinet instruction plate (serve automatically, avoid missing ball).
- Breakout: Atari 1976 instruction card and colour scoring (yellow 1, green 3, orange 5, red 7; paddle shrinks at the back wall; speed-ups).
- Tetris: NES manual and tetris.wiki NES page (40/100/300/1200 x (level+1), level every 10 lines), engine header cites the same.
- Invaders: Space Invaders attract-screen Score Advance Table (= 30 / 20 / 10 points).
- Frogger: Konami attract-screen Point Table (10 per step, 50 home, 10 per time unit left, 1000 for five homes).
- Night Maze: Pac-Man cabinet card and attract screen (dot 10, energizer 50, 200-1600 chain, bonus fruit, bonus life 10,000).
- Grand Prix: Pole Position instruction card (qualify, grid bonus, extended time per lap, signs crash, puddles skid).
- Flappy: Flappy Bird Get Ready screen (tap icon), one point per pipe.
- Connect Four: Hasbro rules (four in a row across, down or diagonally).
- Dino Run: Chrome Dinosaur Game (Wikipedia; tap to jump, duck under birds).
- Tron: Bally Midway 1982 light-cycle instructions (avoid walls and trails).
- Air Hockey: USAA rules (puck in goal = point, conceding player gets the puck); first to 7 is ours.
- Putting: our game; formatted like the others. Lunar Lander: Atari 1979 instruction card (land slowly on a pad, fuel, pads of differing size).
