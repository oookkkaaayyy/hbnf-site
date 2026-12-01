# Phone arcade and view-only personalization (approved by Andrew 2026-12-01 00:44 PT; BUILT 2026-12-01)
Source: Drive doc SPEC_20261201_phone_arcade_personalization_APPROVED, id 1rPv7LiHU6uC05rcduxHskexK1Azm9qzo4dNhqwRRiX8. Supersedes DECISION_20261201, b and c.
## Requirements
- Cart one-player games (Snake, Pong vs CPU, Breakout, Tetris, Invaders, Frogger, Flappy) on the player's own device: same rules, pace, controls, colors, screens and arcade backend; 32x16 matrix with the same pad below; no cart Wi-Fi; one game source; black background; no separate scoring.
- Scores save with a hidden phone/cart tag and a hidden device record so bad scores can be removed.
- Personalization is view only. No new editing rights. No phone numbers. Name never required; tapped once at first saved score; recognized afterwards. Live round: own name among active players. Repeated opens of one profile quietly feature that player (clear control, never used for scoring). Name already on another device: one "Playing as <Name>?" prompt. Short data-only line that pushes nothing down. Server-set cookie. Memory is per web domain.
- Order: games, HBNF and Mission Control views, Local Roots and D&U where something personal exists.
## As built
- Page https://arcade.hbnightflyers.com (moved 02:40 PT; worker hbnf-arcade: custom domain, plus route hbnightflyers.com/arcade* for redirect, me.js and id). Source mc_v3/games (build.py compiles cart header + usermod game block from mc_v3/firmware_g159 to WebAssembly), mc_v3/site/phone, mc_v3/site/arcade.js, mc_v3/site/me.js.
- Live round tap shows one "Playing as <Name>?" prompt before assigning (Claude choice, prevents a stray tap assigning a name). Not exercised live: no open round.
- Name line: HBNF home header subtitle (not Glow/Skins edit pages: no room); Mission Control dashboard and round headers, hidden under 480 px and whenever it cannot fit.
- Local Roots and D&U: nothing identity-based exists; Dye Studio already restores the last design and Weather its preferences. No change.
## Verification
- Cart g159 frames (strip read-out) vs phone engine: matching layouts and colors; differences are the cart's dimmed background and random food/pieces. Invaders and Frogger 1.00 lit-pixel match.
- Chromium iPhone/iPad emulation and live built-in browser. Not tested on a physical iPhone or iPad Safari.
- Layout guard: arcade 98 runs 0 failures; Mission Control gate 984 runs 0 failures (v120).
- Live score save verified (source phone, device record, recognized after storage clear via cookie); test players and rows deleted (2 players, 3 devices, 0 scores remain).
## Deploy and rollback
- hbnf-arcade version de3850ca-9007-44bb-a3c5-f4414b4bcb51; rollback: delete route hbnightflyers.com/arcade* (page returns to 404, as before). Deploy from Mac ~/local-roots/work/hbnf-arcade with wrangler (PATH /Users/andrew/.local/node/bin).
- hbnf-edge 9f47e4fb-59b9-4e44-b16d-fb55da2db92d (adds /arcade/me.js script); rollback c812a651-ce2f-4948-aa41-237360c19c1c.
- Mission Control 7b0e880 on relay and Opal; Opal rollback ~/local-roots/work/_mc/opal_backup_pre_7b0e880_20261201022200.tgz.
- Supabase HBNF migrations arcade_phone_personalization_20261201, arcade_live_names_20261201 (mc_v3/sql/arcade_phone_20261201.sql, rollback noted there).
## Removing a bad score
Find rows in arcade_scores (source, device_id) joined to arcade_device_info (ua, first_seen); delete by id.
- 2026-12-01 02:40 PT | Arcade address | LIVE at https://arcade.hbnightflyers.com (hbnf-arcade 2e2f2639-c58a-4d5c-8c8d-c28367f587c3, custom domain). hbnightflyers.com/arcade redirects there; /arcade/me.js and /arcade/id stay on the main host; device cookie now Domain=hbnightflyers.com. Verified live; arcade guard 98 runs 0 failures. Rollback: deploy worker_prev_de3850ca.js without the custom_domain route.
- 2026-12-01 02:55 PT | Arcade navigation | LIVE hbnf-arcade de9c7036-e6ab-4ba6-bab7-c24516a8ba01 (rollback worker_prev_2e2f2639.js): top buttons Mission Control, Round, Site; Glow and Skins removed; title returns to game selection. Guard 98 runs 0 failures. OPEN: public site menus (home, standings, live, admin) still link /glow and /skins; hbnf-edge edit to remove them was blocked by the permission check and not retried (live stays 9f47e4fb).
- 2026-12-01 03:00 PT | Old Glow/Skins links | DONE (owner approved 02:58): hbnf-edge a35858b4-2a54-442b-9548-8348eadf4d9a strips links to /glow and /skins (.html too) from HTML pages; pages themselves kept. Verified home menu, standings, live, admin: 0 old links. Rollback: hbnf-edge 9f47e4fb-59b9-4e44-b16d-fb55da2db92d. Supersedes the OPEN note at 02:55.
