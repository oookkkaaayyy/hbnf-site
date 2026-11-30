# TARGET POSITIONS (A/B/C... per hole) 2026-11-29

Problem: every hole has several UDisc target positions (letters A to E, plus Glo temporaries) and the baskets move every few weeks. Layout Builder, geo.json and the hole encyclopedia kept one basket per number, so current maps and every historical map could show the wrong position.

## Data
- Source of truth for coordinates and Active flags: UDisc Map Manager (Advanced coordinates), read 2026-11-29, no edits made. Coordinates equal PROJECT_MEMORY/course_geometry/points_partial.csv (read 2026-11-24).
- Active now: 1 C, 2 B, 3 C, 4 B, 5 A, 6 B, 7 B, 8 A, 9 D, 10 A, 11 A, 12 A, 13 B, 14 A, 15 B, 16 C, 17 C, 18 B. Cross-checked against the public Main and Short Tees layout hole distances (all 36 agree).
- local-roots app/public/hbnf-holes/studio/positions.json: holes, tees, targets, active map, history per hole.
- studio/round_positions.json: per round date and layout hole, the target position resolved by matching the UDisc event hole distance (event leaderboard view=scores) to tee-to-target distance. Status values: verified (one position within 6 ft), distance-best, inferred (ambiguous, chosen from neighbouring rounds), ambiguous, no-match (no current UDisc position matches; likely a position or tee that no longer exists or an approximate special pad), n/a (practice or non-numbered basket). Counts: verified 191, distance-best 16, inferred 11, ambiguous 5, no-match 28. Never guessed beyond these; unresolved rounds show no letter.
- studio/geo.json: numbered baskets now point at the active node; 103 nodes; geo.active and geo.alts added. 57 pad>basket combos changed.
- UDisc event ids for all past Glow rounds: league manage/events/all?status=past&page=N (page 1 to 2). Distances per hole come from /events/<id>/leaderboard?view=scores.

## Builder (local-roots PR 407, 408; studio.js v54)
- History detail shows UDisc length and Target letter per hole; the history ghost map draws each round's resolved basket (slot.bk, pgeo()).
- Layers popover: Other basket positions (default off), small lettered rings.
- liveAct(): on load fetches the sync worker and applies the live active map in place (geo b, d, pred, alts), 2.5 s timeout, static files as fallback.

## Change detection (no login needed)
- Cloudflare worker hbnf-positions (account e3bc6b78...), KV namespace hbnf-positions (1ad6af67...), cron every 15 min, https://hbnf-positions.azworker.workers.dev/ (positions, checked, unmatched), /log, POST /run.
- Method: public course page udisc.com/courses/huntington-beach-central-park-A9Fe embeds the Main and Short Tees layouts with per-hole feet, which UDisc updates automatically from the active positions. Worker decodes the turbo-stream, matches each hole to the target whose tee distance is within 9 ft for both layouts, writes changes and a log. Unknown distances (a new or moved position) are logged once as unmatched; coordinates for a new position must then be read from UDisc Advanced options and added to positions.json.
- Seed: localrootsdg.com/hbnf-holes/studio/positions.json (read on first run only).
- Round pages: holemap already gets live layout coordinates from UDisc via hbnf-udisc-layout. hbnf-edge patchHolemap now also indexes every variant coordinate (VP) so library stats match whichever position is active. hbnf-edge version b0167baa-6fd1-40c6-992d-51a81a3191ff; previous 07868745-2b47-4bdd-abe1-3dbf2b023511.

## Not done / limits
- Hole statistics in the encyclopedia and holedata.js still pool all positions of one basket number (per pad>basket combo); per-position stats need a split of scores by resolved position.
- holedata.js on round.hbnightflyers.com is served from Mission Control (Opal) and was not redeployed; the edge patch covers matching.
- Supabase tables for positions were not created (the Supabase server asked for an approval nobody answered); KV is the store.

## Rollback
Revert local-roots PRs 407 and 408; hbnf-edge version 07868745-2b47-4bdd-abe1-3dbf2b023511; delete worker hbnf-positions.

## Update 2026-11-29 (late)
- Correction: Supabase tables for positions were created then dropped. The store is the KV of worker hbnf-positions (cron every 15 min). No Supabase tables are used.
- Builder v56: position_stats.json plus a by-target score row in hole detail. v57: legend fit order, swap card overflow (local-roots PR 411).
- Layout guard (lr, studio page): remaining content-cut-off findings are swap-list cards scrolled out of view inside the horizontal scroller .swc. The guard treats them as cut off by the card or its span (overflow hidden for ellipsis). Not fixed: needs a guard heuristic change (shared) or a card layout change. Owner approval not yet requested.
- Open: Opal holedata.js single-point baskets (edge patch covers matching), unresolved round holes pending owner reconciliation (6 ambiguous, 15 no-match, 23 nearest, 10 inferred).

## Update 2026-11-29 (night, owner directions 22:00)
- Cron on worker hbnf-positions REMOVED (owner: polling every 15 min is wasteful). The worker is on-demand only (POST /run). Change trigger: owner tells Claude when positions change; Claude updates positions.json, geo.json and the worker KV. A UDisc position-change email was searched in Gmail and not found; email trigger not built.
- Round positions reconciled by a forward-backward timeline model per physical hole (script: recon.py, kept in /tmp/pos; method recorded here): observation costs from UDisc distances, transition cost per gap scaled by the share of other holes that moved in that gap (batch moves). Statuses added: timeline (prob 0.6 or more), unclear (best estimate, prob under 0.6). Owner decided Claude owns reconciliation; no further owner review requested.
- Stats: position-weighted estimate per hole combo (position_stats.json: pos raw by target, a = weighted estimate). Weight 1 for same target, 0.25 to 0.75 by basket distance otherwise, scores length-adjusted by 1.0153 strokes per 100 m, halved-confidence for estimated positions. Builder v58 uses the estimate for avg, rel, bird, bog so a current target with no history still has stats. Per-player stats by position not done.
- Not done: Opal holedata.js rebuild (needs the Mission Control gate and Mac deploy); layout guard findings on swap cards (guard heuristic).

## Update 2026-11-29 (22:40)
- Opal holedata.js rebuilt (build_holedata.py now reads studio/position_stats.json) and deployed to /www/mission-control-local/holedata.js; dash.js and round/index.html bumped to holedata.js?v=5 on the Opal and in the repo. admin/index.html untouched. Pre-change copies on the Mac: work/_mc/pre_pos_20261129/. Saved build: work/_mc/holedata_20261129_positions.js.
- Layout guard changed (owner approved): content-cut-off ignores text that lies fully inside its clipping box when that box sits in a horizontal scroller (checks.js); studio steps pin and pinback are optional (the Locations list is empty after the owner reconciled all review items).
- Builder v59 (local-roots): CSP connect-src now includes hbnf-positions.azworker.workers.dev (live detection was blocked by CSP before); swap cards wrap instead of ellipsis; undo icon centred; header column width at 400px or less.
- Owner trigger rule: owner tells Claude when baskets change; Claude reads UDisc Map Manager and updates positions.json, geo.json, worker KV (POST /run).

## Update 2026-11-29 (23:00)
- Builder v59 to v61 live (local-roots PRs 413 to 415): CSP allows the positions worker, swap cards wrap, map control and legend spacing, pgeo null guard. Layout guard on lr studio page, default viewport set: see LEDGER for the final count.
- Opal holedata.js v=5 verified served at round.hbnightflyers.com.

## Update 2026-11-29 (23:40) pipeline
- The position work now lives in the stats pipeline so refresh.py cannot overwrite it. Inputs stored: data/glow/geometry/udisc_positions.json (UDisc tees, targets, active flags; update this when baskets move), data/glow/stats/round_positions.json (reconciled position per round hole; add new rounds via the recon method in PROJECT_MEMORY/tools_positions). Scripts: apply_positions.py (active baskets into studio_geo.json), build_position_stats.py (position_stats.json incl. per-player estimates, and history). refresh.py runs both and mirrors position_stats.json, round_positions.json, positions.json to local-roots studio/. CI step in glow-stats.yml checks the outputs are committed.
- Before this, a refresh.py run would have reverted 57 baskets to the old single point in geo.json.
- A round with no entry in round_positions.json counts at weight 0.5 until resolved.
- Holes page shows position-weighted player to-par values.
