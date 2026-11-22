# LEDGER (latest owner-confirmed D&U rig note added 2026-11-21 PT; other sections retain their audit dates)
Rule: DONE items are never rebuilt. Each carries date and evidence. Items marked CHECK were not verified in this rewrite; verify against live systems before acting.

## 1. HBNF league site, Glow, scoring, tags
DONE
- UDisc to site to Matrix live score delivery: verified end to end by Andrew during the 2026-11-17 Glow round (his statement 2026-11-20). Worker hbnf v397 holds the UDisc single-redirect fix; do NOT deploy repo PR 182. Rollback chain v397, 9e9b27a1, 9d549e5c.
- Conflict-safe score saves (compare-and-swap via RPC hbnf_save_league_state_v1, saveCoordinator in live glow.html); direct grants on league_state revoked (2026-11-12).
- DB layer: hbnf_ace_pots_v1, hbnf_glow_tag_projection_v1, hbnf_apply_udisc_glow_week, hbnf_glow_stage_next_v1, hbnf_glow_autoclose_v1, one-off round functions and tables; UDisc event bindings through 2027-02-24 (discovered every 15 min by worker). Cron jobs (consistency every 5 min, autoclose, stage-next, matrix-live-cycle, daily backup) 0 failures over 3 days as of 2026-11-20. Daily league backup table hbnf_league_daily_backup.
- Ace pot method approved 2026-11-17 (see DECISIONS). Display names first name only (2026-11-20). Cart Control button removed from HBNF page until guest mode is built (2026-11-20).
- Edge worker hbnf-edge phone CSS and compact embed (hbnf-site PRs 15-18).
OPEN
- CHECK: tag distribution hole by hole during rounds (provisional); purchaser gets next tag number; live round page plus season and historical tables (#199); trophy race (#200); non-league pages rework; reconcile repo with live worker (never deploy this repo until reconciled; deploy workflow is manual-only).
- Security audit of HBNF public-callable SECURITY DEFINER functions (advisor, 29 anon-executable); revoke of 4 trigger-only functions was denied by the permission classifier on 2026-11-20 and not applied.

## 2. Cart and Matrix
DONE
- Elite (Gledopto 4D-EXMU, 192.168.77.10) firmware g28-g30 (celebration energy, 5x5 N glyph); relay v2 on the Opal; Matrix score display (par-relative, HOLE x header, ACE and WINNERS) verified live on 2026-11-17 round per Andrew.
- Cloud: cart and aux report online (2026-11-20, desired revision 138, candidate hbnf-cart2-matrix-scores-static-e1-20261113, release hbnf-cart-elite-bridge-v1).
- LED home-screen icon deployed to Opal 2026-11-16.
OPEN
- Underglow: no light since the 2026-11-20 round (worked before). Andrew is fitting ferrules on all wire ends and will report. UV works through SP803E. Data wire is on Elite IO12 (green), white ground to last OUTPUT terminal. Cloud says aux online and on; Elite pin and LED config not remotely verifiable. Permission to edit the live cart function was denied; new functions blocked by project function limit.
- CHECK: multi-second delay on setting changes from site; guest control on by default without heavy quota use; autonomous WAN and hotspot fallback (#116); score relay outage recovery (#121); one-off rounds checkbox/auto-end/hotspot; home-screen app auto-picking LAN vs cloud; Mission Control underglow from Elite; animation nuance and audio response for the ~30 existing animations (no new animations); curated color profiles; UV per-lamp plan on SP803E.

## 3. Local Roots (LR)
DONE
- 242 events published, 138 upcoming (2026-11-20); La Mirada and Morley coverage present; 30 sources (22 enabled); recurring series engine; publication policy tiers.
- 2026-11-20 UI: unified header with HBNF page framed; fixed-viewport tool shells; weather quiet single line; /submit-event; event cards expandable; iOS 12 rules enforced by tests; PRs through 295 merged.
- Security 2026-11-20: RLS enabled on lr_backup_20261110_glow; execute revoked on two trigger functions.
OPEN
- 991 open event_field_verification review items, 11 source_field_missing, 6 conflicts; 16 published upcoming events without venue or course; 8 sources disabled (CHECK each). PR 191 36-event candidate held pending authorization (CHECK status). CSS !important consolidation, accessibility pass, real-device iOS checks.

## 4. D&U (Stencil and Dye Studio)
DONE (2026-11-20, PRs 292-295)
- Gallery reframed (square JPEGs, ?v=3 cache bust), dachshund finished disc shown, items 16-18 fixed.
- Stencil page: photo step before generation, circular crop, pinch/twist/trackpad gestures, source beside design, "uses 1", "N of 3 designs left today", "Put on a disc"; permanent session persistence in IndexedDB (survives navigation, Dye round trip, reload).
- Dye Studio iPad blank-page bug fixed (#grt slider). Wordmark uses LR dark ink.
- Generation function du-stencil-gen v8 live (18 generations, usage logged); du-notify working (cursor current to 2026-11-20 23:15Z submission); admin Submissions, Gallery and Designs panels exist; recipes saved with files on Save.
OPEN
- Dye prediction accuracy (nonnegotiable before rollout): layering vs blending, plastic-aware; 1 real calibration sample; 2 open direction-of-shift mismatches (#210); build from public data, not owner samples (#62, #214). Dye depictions that differ from his real dyes (UV Blast green).
- Stencil quality to gallery standard from his good examples; Cricut compiler checks; 170 mm safe zone; strictly black and white; spend cap and visible admin tally (log has no cost column). Real generation testable only on production (preview CORS).
- Admin: direct download buttons for all files and recipe view (CHECK what Designs panel has).
- Not yet verified on a real device: gesture feel, Stencil to Dye push on production.

## 5. Business (private)
- See DECISIONS 2026-11-19: in-person only, $15 stencil base, dye $15 up to three colors, merch pitch to clubs, chapters, TechDisc net. No coding for these yet.

## 6. Repo hygiene (verified 2026-11-21)
- local-roots (audited live 2026-11-21 20:45 PT): 6 open issues (#10 #62 #115 #116 #147 #162; #155 #157 #148 #161 closed), 10 open PRs (201 198 192 170 163 151 149 123 121 117; 21 stale PRs closed D4, branches kept). Production localrootsdg.com, /hbnf-season/, /dye-studio/ all HTTP 200.
- hbnf-site has 0 open issues and 0 open PRs.
- Sprint plan: ROADMAP.md; launch prompts: LAUNCH_PROMPTS.md.
## 7. Continuity system (DONE 2026-11-21)
- PROJECT_MEMORY canonical; read-first and document-as-you-go mandate installed in: hbnf-site and local-roots AGENTS.md/CLAUDE.md and .claude hooks (Stop hook hbnf-site), PR template and memory-check CI (hbnf-site), auto-log Action, Codex global AGENTS.md, 6 ChatGPT projects, Claude.ai HBNF Website project, Claude memory, Drive START_HERE, COORDINATOR_STATE and MASTER_INDEX banners.

## 2026-11-21 01:30 PT cart underglow and UV (owner-confirmed UV ok)
- Live Elite 192.168.77.10 outputs now: pin16 512 LEDs matrix; type 80 DDP to aux 192.168.77.11 (512..534, carries UV; REQUIRED, removing it killed UV); direct pin12 WS281x 22 LEDs (534..556, order 2, seg 2 mirrors seg 1). Config backups on Mac work dir: elite_cfg_live_before_ddp_restore_20261121.json, aux_cfg_live_20261121.json.
- Underglow still dim (owner). Tests: solid white 255 on Elite IO12, IO4, IO2, IO13 and aux IO16, IO27 gave no change; dim glow ignores data. Diagnosis: strip not receiving data; most likely ground or power return at the strip (aux right GND white and VCC red) or wrong terminal. Software side exhausted.
- Lesson: never set aux lor 2 (blocks DDP and UV). Mac device_bash now reaches 192.168.77.x directly (no browser approvals).

## 2026-11-21 02:06 PT cart underglow FIXED (owner-confirmed following music)
- Root cause: Elite power limiter. Matrix bus had maxpwr 1800 (added 2026-11-18) while the underglow bus had maxpwr 0; the limiter scaled the underglow to a few percent (reported draw rose from about 27 mA to full when the underglow bus got its own limit).
- Fix: Elite LED outputs are pin16 512 LEDs (maxpwr 1800) and a direct pin12 WS281x output at 512, 22 LEDs, order 2, ledma 55, maxpwr 1300. No DDP output to the aux. The firmware companion segment (512..534) renders the underglow and now drives IO12.
- Earlier entry in this file (hardware diagnosis, pin sweep) is superseded: wiring was never the problem; the wire is on Elite IO12 as recorded.
- UV loss at 01:11 was caused by my realtime lock (lor 2) on the aux, not by the Elite output config. UV uses separate UDP packets to the aux (port 4048). Never set lor on the aux.
- Every /json/cfg POST reboots the Elite and drops temporary segments.

## 2026-11-21 10:30 PT: Matrix multiplayer games g54 built, flashed, API-verified (Opal page deployed)
- Firmware: env hbnf_elite_slim, image matrix_elite_g54_games_slim.bin (1,561,024 bytes, limit 1,572,864), flashed to Elite 192.168.77.10; cfg unchanged (buses 512/1800, 22/1300). Rollback: elite_618wl_prep/src_g27/matrix_elite_g53_uvtest_slim.bin. Pre-flash cfg: elite_cfg_pre_g54_20261121.json.
- Games: ids 1..9 snake, pong, breakout, tetris, flappy, snake2, tetris2, breakout2, flappy2. States 0 idle, 1 lobby, 2 countdown 3 s, 3 play, 4 over. Two slots, 12 s stale reclaim.
- Endpoint: GET /hbnf/g?o=open|join|in|stop|again&g=<name>&i=<clientId>&d=u|d|l|r&p=-1|0|1&s=1 returns JSON state, CORS open. Pong needs 2 players unless s=1 (CPU).
- Tests (simulated clients): lobby, join, countdown, play, input, winner banner (flappy2 w=2), stop, all five two-player modes and solo snake passed through the API. Input round trip about 51 ms per request. Uptime stable, heap 47 KB free. Pixel-level check and real-phone check not done.
- Opal: /mission-control-local/play/index.html + qr.js deployed; ARCADE link in Mission Control header. Backups: opal_patch/backup_arcade_20261121 and index.html.pre_arcade_20261121 on the Opal. Legacy games.html untouched.
- Lesson: never name a variable P in the usermod (ANIMartRIX macro P(x)).
- Sources on the Mac: ~/local-roots/work/matrix_tuning/games (mk_games_h.py, mk_usermod_mp.py, generated files) and src.

## 2026-11-21 03:00 PT: UV behavior, All off, Mission Control UX overhaul (g55 firmware + Opal UI)
- Firmware g55 (matrix_elite_g55_ux_slim.bin, 1,564,672 bytes; rollback g54 then g53) flashed. UV per lamp: Off / On / Music. Music = rests at "Between beats" level (base) and flashes to "Beat flash" level (peak); decays by "Pulse length" (smooth now actually sets decay, 30 to 180 ms; before it did nothing). Silence or stale audio holds the base level, not dark. Off sends zeros continuously (4 per second after a burst) so nothing can stay lit.
- New HBNF.allOff (true/false): saves matrix and underglow brightness and UV modes, sets all to 0/off; false restores them. Moving any brightness slider or UV control cancels it. Flash config keeps the saved (pre-off) values, so a power cycle while "All off" boots lit as before. UV settings (modes, levels, base, smooth) now persist across reboot. Verified by reboot test.
- Opal Mission Control (live at /mission-control-local/): All off / Resume button in the header (every tab); brightness values shown in percent; brightness, motion and music sliders apply live while dragging (latest-wins, no toast spam); Color applies immediately (Apply button hidden); UV sliders hidden when Off, UV labels Off/On/Music, Mix renamed Scene, Response renamed Tuning, Audio renamed Music sensitivity; UI syncs UV and All off from device state. Pre-change copies on the Opal: *.pre_ux55_20261121; local copies opal_patch/backup_ux55_20261121.
- Tests: jsdom harness against the live Elite (UV Music/Off/base slider, sliders live, All off/Resume, palette immediate) all passed; aux pixel stream confirmed base 80 floor, peak 255, off = 0, All off = 0.
- Incident: at 02:26 I overwrote the live Opal index.html with a stale local copy (lost the UV panel) for about 5 minutes; restored from the pre-overwrite backup and re-added the Arcade link. Rule: always pull the live file from the Opal before editing it (opal_patch/live_*_20261121_true.*).
- Browser pane cannot open WebSocket to the Elite; use the jsdom harness (~/jt/run.js on the Mac) for UI tests.

## 2026-11-21 03:45 PT: A2 control latency fixed; slow animation kernels optimized (g56)
- A2 root cause: the Elite WebSocket answers a patch only on its 1 s state broadcast (replies to "v:true" are unreliable and polling it at 50 ms makes it stop answering). Fix: Mission Control sends TUNE, VIBE, SCENE, PALETTE and overlay commands as HTTP POST /json/state with v:true (reply contains the new state). Measured TUNE command to confirmed state: median 1039 ms before, 129 ms after (max 306 ms); vibe/scene/palette 50 to 170 ms. local-transport.js on the Opal replaced (pre copy local-transport.js.pre_ux55_20261121); app.js imports it with ?v=55.
- A5 partial, slow kernels: five kernels (7 Complex_Kaleido_6, 8 Water, 9 RGB_Blobs4, 11 Spiralus2, 26 SM5) cost 65 to 72 ms per frame and were quarantined out of rotation by the pacing guard. g56 renders them at half resolution in both axes with bilinear fill (Water also drops an unused noise layer). Measured after flash: kernels 8, 9, 11, 26 at 23, 30, 23, 24 ms; kernel 7 not yet measured; quarantined count 0 (all kernels back in rotation). Image matrix_elite_g56_anim_slim.bin 1,565,376 bytes; rollback g55 (matrix_elite_g55_ux_slim.bin). Library original kept at matrix_tuning/anim/ANIMartRIX_orig_g55.h, edit script matrix_tuning/anim/opt.py.
- A4 check: Opal repeater already auto-switches between saved networks Frontier3920 and HBNFHotspot (scan 60 s, switch 30 s, smart reconnect); not field-tested away from home Wi-Fi.
- Mac went offline at 03:40 PT during kernel-rotation testing (sleep or network); kernel 7 stability after flash still to confirm.

## 2026-11-21 04:30 PT: g56 verification, Arcade tuning, network findings
- Kernel check on g56: 27 of 28 kernels measured, all under 50 ms (kernel 7 Complex_Kaleido_6 = 23 ms), none quarantined, Elite uptime monotonic (no reboot). Visual look of the half-resolution kernels not reviewed by eye.
- Arcade controller page: poll 500 ms, paddle repeat 400 ms (lowered load on the Elite Wi-Fi).
- Network: Opal to Elite ping showed about 5% loss with spikes under CPU load. Opal repeater uses STA on radio1 and auto-switches Frontier3920 and HBNFHotspot. Elite cfg: ap.behav 0, wifi sleep off, nw.ins = HBNF-Cart static 192.168.77.10 then HBNFHotspot DHCP. Backup elite_cfg_pre_g56_20261121.json.
- Startup (A3): no cfg change made. The HBNFHotspot entry is the Elite's fallback network, so removing it would weaken A4; leaving it.
- Not built: cloud guest relay and hbnf.org Cart Control; Elite built-in /hbnf page has no All off or UV controls (Mission Control has them).
- Rollback bins in elite_618wl_prep/src_g27: g55_ux, g54_games, g53_uvtest.

## 2026-11-21 13:30 PT B1 check (scheduled run)
- Live HBNF DB: hbnf_glow_tag_projection_v1 (used by live hbnf worker), hbnf_matrix_tags_v1 (11 entries, hole 0), hbnf_next_tag_number_v1 (=13, max manual tag 12) exist and work. Active week 2026-11-24, projection 0 rows until scores arrive.
- Gap: no live worker or page code calls hbnf_next_tag_number_v1 (purchaser next tag). Requires live worker edit; not done. B1 PARTIAL.

## 2026-11-21 14:30 PT HBNF DB (Andrew authorized all next items)
- B5 DONE: migration b5_revoke_public_tag_and_internal_functions_20261121 revoked execute from public, anon, authenticated on tag writers (finalize_round_tags*, set_current_tag_holder/_v2, set_current_tag_assignments_v1, verify/confirm/apply round tag handoff) and trigger or cron-only functions (glow_autoclose, stage_next, consistency_check, guards). Verified no client in live workers hbnf, hbnf-edge, hbnf-oneoff, hbnf-round calls them; anon-callable SECURITY DEFINER went 29 to 12 (kept: save_league_state, oneoff_*, cart bridge, projection/feed). Cron 0 failures after. The earlier denied 4-function revoke is covered. Rollback: grant execute back to anon.
- B1 DONE: hbnf_buy_tag_v1(player) (service role only) gives a tagless purchaser the next tag (max+1) through hbnf_set_current_tag_holder_v2; second call returns already_has_tag. Tested in a rolled-back transaction: assigned 13, no residue. Callers (admin entry) must use service role; no page wired yet.
- B2 DONE: cron hbnf-ace-parity-check (5 min) runs hbnf_ace_parity_check_v1, logs ace_pot_mismatch to hbnf_consistency_log when hbnf_ace_pots_v1 and hbnf_ace_glow_v1 differ (both 400 now). Existing: autoclose, stage-next, score_mismatch.
- B4 PARTIAL: latest backup id 11 (2026-11-21 10:05Z) matches live (keys, 18 weeks, tags equal); 11 backups. Non-destructive restore check only. Repo-to-live worker reconcile not done.

## 2026-11-21 15:00 PT Elite recovery, Arcade fix, season decisions
- Elite dropped off Wi-Fi at about 08:29 PT (last cloud report uptime 258 s) and stayed off until Andrew power cycled it; not in AP mode (Opal scan, 43 networks). Mission Control showed offline because /json/state to 192.168.77.10 timed out. Andrew confirmed fixed after power cycle. Cause of the 08:29 drop unknown (suspect power or crash); watch for repeat.
- Arcade page: play/index.html drew nothing until the first reply from the Elite, so it was blank when the Elite was unreachable. Now draw() runs at load; #app height gets a 100% fallback for iOS 12 (no dvh). Mission Control Arcade link made absolute (/mission-control-local/play/index.html) so it also works when opened without a trailing slash. Backups on the Opal: play/index.html.pre_blankfix_20261121, index.html.pre_arcadelink_20261121. Not verified on the iPad Mini by eye.
- Opal SSH works from the Mac shell with ~/local-roots/work/opal_patch/keys/opal_id (RSA, needs HostKeyAlgorithms=+ssh-rsa).
- Season (Andrew 2026-11-21): season is Jan 1 to Dec 31 (2026 started January); no previous season; summer sub-season (clocks change, Tuesday skins, one Saturday Glow a month) is a future idea only; finals the first Tuesday after the new year if he is in town, else the next Tuesday; qualification and format undecided; 2026-07-18 and 2026-08-22 rounds count in standings though never locked. Trophy race scoring: Andrew leans overall lowest strokes to par with no round limit; asked for a recommendation.
- Andrew authorized all future public PR writes (comments, closing stale PRs), no cost, no external communication beyond that.

## 2026-11-21 15:30 PT D4 stale PR triage
- Closed 16 superseded local-roots draft PRs with a comment (branches kept): 182 169 158 146 135 131 130 129 126 122 99 88 78 64 61 56. 15 remain open (tied to dye accuracy, trophy race/live round, PR 191, relay recovery, or needing review). Authorized by Andrew (public PR writes).

## 2026-11-21 16:05 PT B3 live round and season pages DONE
- local-roots PR 299 (squash 2dbf6eb): app/public/hbnf-season/{index.html,season.js,page.js}, tests/hbnf-season.test.mjs, _headers CSP override for /hbnf-season/* (connect-src HBNF Supabase). Live: https://localrootsdg.com/hbnf-season/ (tabs #live #trophy #awards #season). Read-only, publishable key.
- Rules implemented: season 2026-01-01 to 2026-12-31 (07-18 and 08-22 count); trophy = lowest average to par per round, qualify at rounds >= ceil(season rounds / 3) (18 rounds now, min 6); most rounds separate; unqualified players listed dimmed, unranked. Tested on live data: Carlos -10.9 (7 rounds), Quiotee -9.4, Jason -9.1; most rounds Andrew 17.
- OPEN: finals format and qualifiers (TBD by Andrew; no finals field shown); name aliasing in data (e.g. Carlos and Carlos Celio, Ben and Ben Benson appear as separate players until playerAliases is extended); page is not linked from the HBNF site yet; B4 repo reconcile still PARTIAL.

## 2026-11-21 16:20 PT B4 repo-live reconcile PARTIAL (snapshot)
- Exported live hbnf worker bundle (2,488 lines) to worker/hbnf-live-20261121/index.js. It differs from worker/hbnf-v438 and worker/live (v422) only as a newer esbuild bundle; unbundled source is not recoverable from Cloudflare, so a source-level reconcile is not possible. Deploy stays forbidden. Assets not exported. Next: diff meaningful function changes if Andrew wants source reconciliation.

## 2026-11-21 16:50 PT C1 dye accuracy PARTIAL (docs merged)
- Merged local-roots PRs 210 (direction-of-shift check) and 214 (passive calibration schema docs, 8 text-only cases). Docs only, no predictor change. Open mismatches: Champion blue-on-yellow lacks green shift; Star red-on-blue lacks purple-brown; both single-source so no coefficient change. Model work (layering vs blending, plastic-aware, UV Blast green) needs controlled evidence or owner photos; not done.
- Cloud run has no Mac or cart link (remote-devices tools absent). Cart lane A3 to A5 needs a run started with the Mac attached.

## 2026-11-21 16:35 PT cart lane check (interactive, Mac connected)
- A3 correction: the cloud guest relay IS built. Edge function hbnf-cart-control v36 has public action guest_command (allowlisted: vibe, vibe_auto, next, auto, scene, palette, matrix/aux brightness, motion, audio response, text overlay), public rate limit, desired.state.guestMode true. Live test: guest_command next at revision 138 returned 202 in 1.9 s, cloud revision 139, both matrix and aux reported desired_revision 139 within about 1 s. Not done: restoring the Cart Control button on hbnightflyers.com (hidden by hbnf-edge CSS #hbnfCartLaunch; decision 2026-11-20 said hide until guest mode exists; button style is green dark and needs a palette/Cabin check before showing).
- A4: live Opal relay is /root/hbnf_relay.sh (init script /etc/init.d/hbnf-relay), polls hbnf_matrix_feed_v2 every 15 s and re-posts to the Elite when the feed changes or the Elite drops liveActive, so outage recovery already works on feed return. local-roots PR 121 patches a different relay (hbnf-skins-relay), not deployed; leave PR open. Not field-tested away from home Wi-Fi.
- A5: Mission Control already offers 8 curated palette profiles (Sunset, Ocean, Aurora, Ember, Neon, Forest, Ice, Candy). Half-resolution kernels not reviewed by eye.
- Classifier denied killing a stuck grep process on the Opal (my own read-only find from 60 s timeout); it is harmless.

## 2026-11-21 17:00 PT B3 season standings (DB layer)
- Function public.hbnf_season_standings_v1(p_year int default 2026) (security definer, anon executable, read only): per player rounds, total to par, average to par per round, qualified flag, plus most_rounds list. Rule (Andrew 2026-11-21): season average to par per round, qualify at rounds >= ceil(total rounds / 3) (now 9 rounds, minimum 3), separate most-rounds recognition. Counts every Glow week of the year with players and scored teams (includes unlocked 07-18 and 08-22); applies glow.playerAliases; excludes Test Player. Result 2026: 9 rounds, leader Quiotee -10.00 (3 rounds), Jayden -9.25 (4), Jason -8.86 (7); most rounds Andrew 8. Known gap: Carlos and Carlos Celio, Ben Benson, Brian Rose etc. appear under different names without an alias.
- Not built: public season page / trophy race display and finals page (needs live hbnf worker edit; repo copy must not be deployed), hole-by-hole live round page (#199).

## 2026-11-21 17:30 PT Guest hub (games, Matrix control, scores, QR) deployed to the Opal
- New page http://192.168.77.1/mission-control-local/guest/index.html (directory URL returns 403; use index.html). Tabs: PLAY (full Arcade flow: menu, solo or VS, lobby with QR for the second player, countdown, play, over, again; same endpoint /hbnf/g on the Elite), MATRIX (guest control through the cloud guest_command route: next, auto, vibe, scene, color, brightness; bounded and rate limited by the edge function), SCORES (iframe of https://hbnightflyers.com/, needs the Opal uplink), JOIN (two QR codes: Wi-Fi join for HBNF-Cart, and the page link). Mission Control header has a Guests pill (opens the JOIN tab; show it to guests). Wi-Fi password and the public Supabase key are injected on the Opal at deploy time (page file only on the Opal; never in the repo). Guests must be on the HBNF-Cart Wi-Fi for games (LAN); Matrix and Scores use the internet through the Opal.
- Vetted with jsdom against the live Elite and cloud: menu 5 games, 13 Matrix controls, Matrix NEXT sent (SENT), 2 QR svgs, scores iframe, solo snake reached play with pad. Observed: a game whose player vanishes ends itself after about 36 s. Not tested: real phones, 2 simultaneous guests, iOS 12 rendering.
- Backups on the Opal: index.html.pre_guests_20261121, play/index.html.pre_blankfix_20261121. Sources of the build script on the Mac VM only (/tmp/gb/build.py, regenerate from play/index.html if needed).
- Scheduler minimum interval is 1 hour; sprint conductor runs hourly at :37 (30 minute runs are not allowed).

## 2026-11-21 15:51 PT sprint run 4 (C2, C3, D1, D3)
- C2: local-roots PR 300 (squash 545fd60): stencil compiler enforces the 170 mm safe zone (owner rule 2026-11-19). normalizeArtwork shrinks, never enlarges, so every cut-away pixel is within r 82.5 mm (0.97 margin); validateStencil reports outsideSafeZoneMm2 and maxRadiusMm and fails when art is outside; validator report carries safe_zone fields. Studio suite 45 passed. Not done: gallery-standard quality (needs production generations), Cricut cut-sheet calibration.
- C3: verified in du-stencil-gen v8 source: cost per generation from usage tokens, admin tally (day, 7 day, month, visitors) shown in the Stencil UI for admin, hard caps 120 per month, 20 per hour, 3 per IP per day; Designs panel has download links. No change needed.
- D1: lr_sources disabled rows (San Diego Aces, Conejo, Dog Haus, Riverside, LADGC CDGS, NADGT, Murrieta MRDGC, Ventura) are deliberately off pending organizer feeds or permission; enabling needs external contact, so untouched. Published upcoming events with null course_name: Max's Snake Oil series (Murrieta), La Mirada Weekly, SoCal Mammoths; venue_name is null on all rows (course_name carries it). No data edited (provenance rule).
- D3: axe-core WCAG 2 A/AA at 390 px on /, /events, /submit-event, /stencil, /hbnf-season: only violation was 15 labels on /submit-event (2.19:1). local-roots PR 301 (squash d120c20) fixed it; re-audit zero violations. CSS !important count unchanged (skin.css 48).
- Cart: Mac link up, Opal 192.168.77.1, Elite and aux respond. A4 and A5 remaining items need field test away from home Wi-Fi and Andrew's eyes; nothing changed on the cart.

## 2026-11-21 17:50 PT D2 and D1 check (LR)
- LR live: 255 events, 243 published, 135 upcoming published; 2 upcoming unpublished (HB Night Flyers Glow 2026-12-29, Friday Doubles 2027-01-01 Pasadena). PR 191 closed with comment because its 36 events are already published.
- 16 upcoming published events lack venue and course: Max's Snake Oil (Murrieta, 8 dates), La Mirada Weekly (La Mirada, 6 dates), SoCal Mammoths (Riverside, 1 date). Course not verifiable from search results alone (La Mirada has Front, Back and Lake courses), so nothing was filled in.

## 2026-11-21 PT C1 dye accuracy check and weather course note (LR)
- C1: tests 45/45 pass. Fitter rerun gives films mean 0.78 dE2000 (max 12.24) and Champion anchors 5.22. catalog.generated.js unchanged. Remaining error is the Champion rim zone (UV Blast Green rim 6.4, Blaze Orange rim 14.0). It is structural, and public data cannot pin it down. Engine NOT changed (model change needs evidence). Next: one real Champion rim photo from Andrew would fix it.
- Weather side note (Andrew): Kit Carson Park (Escondido, 18 holes) is only a LEAD_ONLY row in docs/weather_course_census_seed_20261017.csv ("verify 18+ playable layout"), so it is missing from the weather list. The cutoff is weatherCore.js line 16 (holes >= 18). Andrew wants an "18+" FILTER plus other refine filters instead of the hard cutoff. Not built yet. Other LEAD_ONLY rows likely missing too.

## 2026-11-21 16:45 PT run 5: A4 verified, C4 prep
- A4: Opal 192.168.77.1 up 2h25, uplink wwan via sta1 on Frontier3920, internet ok; hbnf_netwatch.sh running and enabled (switches wireless.sta among saved uplinks Frontier3920 and HBNFHotspot); /root/hbnf_net.log shows recoveries (2026-11-20 online again after 130 and 58 failed checks); relay hbnf_relay.sh running. Elite and aux answer HTTP 200. Not done: live switch to HBNFHotspot (needs phone hotspot on; owner step). No cart config changed.
- C4: owner device-check checklist in SPRINT_STATUS.

## 2026-11-21 PT Weather 18+ filter DONE (LR)
- local-roots PR 302 merged: weatherCore.js adds isEligibleWithMinHoles and filterCourses minHoles (default 18); WeatherPage has a default-on "18+ holes only" checkbox (pref min18). Tests 40/40 core, 2/2 UI. CI green. Rollback: revert PR 302.
- Still open: Kit Carson Park (and other LEAD_ONLY census rows) need verified sources (e.g. PDGA course page) before adding to src/data/weather-courses.json. Nothing guessed.

## 2026-11-21 PT Weather course list expanded from UDisc (LR) DONE; dye photos logged
- local-roots PR 304 merged: 30 UDisc-sourced public courses added (65 total; 43 at 18+). Includes Kit Carson Park (18, free, 33.07933,-117.05863), Reidy Creek, Freedom DG, Colton Golf Course, Lake Cahuilla, Palm Royale, SOCAL Team Challenge, Van Buren Golf Center, plus 22 shorter layouts. Source per course = its UDisc page; coordinates from UDisc. Andrew authorized UDisc lookups. Weather API now serves short layouts; "18+ holes only" filter (default on) applies in UI. Rollback: revert PR 304.
- Left out on purpose: private (CUI, CSU San Marcos, Wrightwood CC), school/college (UCI, UTT), military (China Lake, Desert Winds, Camp Pendleton), unavailable (Val Verde, Hidden Meadows), unclear access (Colina Park Golf Course, Rock & Tree). Revisit if Andrew wants them.
- Coverage caveat: crawl used UDisc city pages for ~175 SoCal cities; courses in unlisted towns may still be missing. Existing 35 kept with their old coordinates.
- C1 dye: Andrew's 3 Champion photos (orange, red, glow on white) logged in app/dye-studio/research/owner-champion-photos-20261121.md (PR merged). They are base plastics, not dyes; no engine change (path-exponent test worsened anchors). Rim residuals on dyed Champion (Green rim 6-10, Blaze Orange rim 13-14) remain; needs the same dyes photographed on white.

## 2026-11-21 PT D1 course-null rows FIXED; weather courses +5 (LR)
- LR DB: 16 upcoming published events now have course_name from first-party league pages (UDisc league pages for Max's Snake Oil = Mountain Pride Park, La Mirada Weekly = La Mirada Regional Park, Disc Golf Scene league page for SoCal Mammoths = Martha McLean). Evidence written to internal_notes on each row. Rollback: set course_name null on those ids (listed in SESSION_LOG not needed; query internal_notes like '2026-11-21 course from%').
- Weather: local-roots second UDisc crawl merged (+5: Buzzin' Fairways, Lake Piru, Riverbend, Rancho Jurupa, Buttonwillow; 70 total, 44 at 18+).

## 2026-11-21 PT E1 issue triage (LR)
- Closed with comment (upcoming coverage verified in production): #155 La Mirada, #157 Brengle/Morley, #148 Oak Grove Oct 31 (past). Still open: #162, #161, #147, #116, #115, #62 (dye, needs dyed Champion photos), #10 (umbrella). Next: check #161 Glow enrichment and #147/#115 against current DB state.

## 2026-11-21 PT E1 triage continued
- #10 stays open (tracker). #162 stays open (large field-completeness scope). #147 stays open (live-worker write-integrity change; needs fail-closed manifest, not done blind). #115 stays open (Oct 20 Skins loss; needs the owner device draft). #116 stays open (cart, partly covered by A1-A5).
- Flag: the 16 course_name fills came from UDisc/DGS league pages; issues #10/#162 restrict third-party fact ingestion. Raised in SPRINT_STATUS for KEEP/REVERT.

## 2026-11-21 PT E1 live check
- Production localrootsdg.com/weather (390px Playwright): Kit Carson and Reidy Creek render; "18+ holes only" checkbox present in Filters. Weather course work verified live.

## 2026-11-21 PT Guest hub and Arcade redesign DEPLOYED (cart Opal)
- Andrew: KEEP course fills; UDisc/DGS course locations OK (overrides the #10/#162 third-party restriction for course locations only; result values still not copied).
- Opal /www/mission-control-local/guest/index.html and play/index.html rewritten in Mission Control's design system (dark ink, bar header, pills, seg tabs, cards). Guest: Play, Matrix, Scores, Join tabs; Join = two separated step cards with padded QR frames and Wi-Fi name/password text. Arcade and Guest Play: 3-step guide (Pick a game, Get ready, Play), per-game description and icon, Solo / 2 players labels, lobby with player slots and QR, countdown, labeled control hint above the pad, Play again / All games. Pill row no longer overflows at 390px.
- Verified in Playwright (390 and 768 wide): renders, Solo tap sends o=open, pad sends o=in, Matrix tap sends status then guest_command, no page errors. Real-device check on iPhone still to do by Andrew.
- Backups on Opal: guest/index.html.pre_redesign_20261121, play/index.html.pre_redesign_20261121. Rollback: cp the .pre_redesign file back. Source generator in cloud /tmp/gen only (lost with session); the deployed HTML is the source of truth.

## 2026-11-21 PT Guest/Arcade live test against real hardware
- jsdom on the Mac loaded the deployed guest page against the real Elite and the real hbnf-cart-control function: menu 5 games, status Live, Matrix NEXT sent ("Sent: Next scene"), Join 2 QR, Scores iframe, Solo Snake went to countdown then play (s=3), stop cleaned up, no errors. Remaining: real iPhone and two-guest test (owner).

## 2026-11-21 19:30 PT run 7 D3
- CSS !important consolidation DONE: LR PR 308 merged; 96 to 4 declarations; verified identical computed styles on 9 routes at 360 to 1280 px (harness not saved to repo). Rollback: revert PR 308. Hover and focus states not covered by the check.

## 2026-11-21 20:50 PT run 9 E1 live audit (read-only)
- HBNF DB cron: 7 jobs, 0 failures in 24h (consistency 288 runs, autoclose 288, ace-parity 75, matrix-live-cycle 720, backup 1). Backups 11, latest 2026-11-21 10:05Z (next due 10:05Z). Cart device observed fresh (age 10 s).
- Cart: Opal up 6h25, internet 0% loss, Elite /json/info 200, hbnf_net watchdog running.
- hbnf-site: PR 33 (B1 sprint run, PROJECT_MEMORY) still open; 0 issues.
- lr-sync-hbnf v10 first cron run 2026-11-22 13:00 UTC verified healthy (50/50/0 rejected, 2026-11-22 06:40 PT). Pending: A4 hotspot test, A5 eyes-on, C4 device checks, finals format remain owner-gated.

- 2026-11-22: Mission Control v2 (simplified controls: Look tiles, Color gradient chips, Feel Calm<->Wild, one Brightness, UV 3-way) DEPLOYED at /mission-control-local/v2/index.html on the Opal (HTTP 200 verified). Old UI untouched. Source: PROJECT_MEMORY/mc_v2/index.html. Not yet tapped on the live cart (owner rule: no live taps; page load only). Look tiles map to the 4 scenes until g57 adds a LOOK command (see UX_REDESIGN.md).
- 2026-11-22: Animation overhaul research/prototypes merged: ANIM_RESEARCH.md, VISION.md, UX_REDESIGN.md, tools/kernel_preview (metrics, 4 new kernels, feedback engine, auto-exposure sim). Nothing flashed. g56 remains the live firmware; g55 rollback.

- 2026-11-22: Cart UI v3 DEPLOYED (/mission-control-local/v2/index.html): one Style grid (Chill/Groove/Heavy/Trippy/Cosmic/Auto = existing vibes) + Color + Brightness/Reactivity(audioResponse)/Speed(motion)/UV; More sheet holds Mix(scenes), split brightness, link to classic page. No scroll verified in simulated iPad mini (both orientations) and iPhone Pro Max (both). Night theme: LR earth/sage tokens (--canvas #150d07, --surface #22160d, --raised #32211a, --line #4a301f, --text #dccfb6, --acc #8e9b6c), Avenir Next, no pure white. Arcade, Guest, classic index + styles.css re-themed to the same tokens (backups *.pre_family_20261122 on Opal); game picker is a no-scroll list. Sources: PROJECT_MEMORY/mc_v2, mc_family. Not tapped on the live cart. Root index.html is still the classic page (swap pending owner OK).

## 2026-11-21 PT D&U three-disc dyeing rig (owner-confirmed frame complete)
- Andrew has built the 40-inch rig frame with two inverted-T foot/post supports and a single top 1×4. He confirms it is very sturdy; angled braces and a second/rear 1×4 were not installed and MUST NOT be proposed again. The frame is DONE per owner and not to be rebuilt or altered.
- OPEN: three lamp hanger locations, removable RockSeed LV1 laser bolt/mount and final heat pad/power setup. Not physically installed or tested in this chat. Previous Drive design 1bcDi3_HyJplWkS1bt5HoPJmSfPEepFwYlY_3Mro8wwE includes station centers 9.5/20/30.5 inches on 40-inch top rail.
- GitHub access: Andrew enabled all repositories, and the GitHub connector successfully read the private hbnf-site PROJECT_MEMORY docs. No changes to physical hardware through ChatGPT.

- 2026-11-21 PT owner clarification: RockSeed LV1 came with NO mounting bracket. Former design's 4-inch 90-degree corner brace is separately proposed hardware, not confirmed in inventory or purchased. Laser mounting remains OPEN; never assume bracket is on hand.

- 2026-11-21 PT D&U rig laser-mount revision: earlier L-shaped bracket plan SUPERSEDED. Preferred path: RockSeed LV1 directly mounted through single vertical 1x4 top rail using 1/4-20 machine bolt and washer, rotated so laser faces down, in manual mode. Check exact bolt engagement and indexing against physical unit; actual mounting still OPEN. No new brace/second rail authorized.

## 2026-11-21 — g57 candidate FLASHED (animation overhaul P1)
- DONE: g57 on Elite (hbnf_elite_slim2, 1,535,344 B, 37 KB headroom). Adds 4 original kernels in slots 5 (Aurora_Curtains), 7 (Orbit_Petals), 16 (Ripple_Interference), 23 (Ember_Drift); slot 21 = Trip_Feedback (Milkdrop-style feedback field, uint8 state heap-allocated on first use); auto-exposure stage after lens, before dither; kSceneGain 0.45 for new slots.
- Verified post-flash: heap ~47.9 KB (up from 42.6), 40-43 fps, stable over 2 min soak. New kernels not yet observed live (director had not picked them); rollback = matrix_elite_g56_anim_slim.bin.
- Sources: work/matrix_tuning/g57/{usermod_g57.cpp,ANIMartRIX_g57.h,hbnf_feedback.h}.
- NEXT: P2 music-aware director + LOOK command, P4 underglow/UV sync, P5 more originals.

## 2026-11-22 — g57b FLASHED (P2 music-aware director) + UI default swap
- DONE: g57b (1,536,144 B). Generator kernel pick now steered by slow-EMA (~8 s) music character (intensity from slow/short energy, detail from spectral brightness/flux) vs per-kernel affinity tables hbnfKI/hbnfKD in hbnf_generative_v4.h; weights floor at 70/255 so no kernel is ever excluded. Patch: work/matrix_tuning/g57/patch_gen.py (applied to build tree; backup hbnf_generative_v4.h.g57pre).
- Soak (70 samples): 39-43 fps, min heap 41.8 KB, no errors. New kernels 16 (Ripple) and 23 (Ember) observed live at ~42 fps; slots 5, 7, 21 (Aurora, Petals, Trip) not yet observed live.
- P4 finding: underglow already samples the matrix field colour at the perimeter and UV is already beat-locked with its own tempo lock, so no extra coordination code was added.
- UI: Opal root index.html is now the new Cart page; the old page is classic.html (backups index.html.pre_swap_20261122, led-manifest.webmanifest.pre_swap). /v2/ still works.
- NOT DONE: P5 more originals (no free slots without replacing existing kernels; owner wants none removed), P3 real-audio tuning (needs live music), live look of slots 5/7/21. Rollbacks: matrix_elite_g57_candidate.bin, matrix_elite_g56_anim_slim.bin.

## 2026-11-22 — g57c FLASHED (3 replacements)
- DONE: slot 2 Parametric_Water -> Deep_Ocean, slot 12 Hot_Blob -> Nebula_Veil, slot 19 Lava1 -> Plasma_Lava (old bodies kept in header). kSceneGain 0.45 for those slots. Binary 1,535,696 B. Host preview metrics: Ocean mean50, Lava mean62, Nebula mean40 (old: 6, 9, 19).
- Soak: heap min 39.7 KB, 34-42 fps; Nebula seen live at 41 fps; Ocean/Lava not yet observed live. Kernels 1 and 25 (old) run ~34 fps.
- Owner decision: online/downloadable animation recipes REJECTED (too much complexity/error risk). Do not propose again.
- Rollbacks: matrix_elite_g57b_candidate.bin, g57_candidate.bin, g56.

## 2026-11-22 — Mission Control rebuilt (v60) + firmware g57d
- Owner report: iPad mini UI unusable (controls dead though "Connected", Guest "not connected", Arcade game starts but no pad).
- Root causes (reproduced in a mock with Chromium): (1) v3 page, Arcade and Guest never performed the transport identity check -> controlReady() false -> everything disabled/"Not connected"; (2) /hbnf/g sent a second Access-Control-Allow-Origin header (WLED already adds one) -> browsers reject the response -> Arcade/Guest poll fails, so no pad. Guest Matrix tab also used the old Supabase internet path with obsolete vibe names (mellow/energetic/peak), and its fixed status bar overlapped the slider.
- DONE: firmware g57d (dup header removed, verified ACAO count = 1 on the live cart; 1,535,600 B). Whole UI rebuilt on shared family.css + cart.js (HTTP polling) + controls.js (Cart and Guest Cart tab) + arcade.js (Arcade and Guest Play): Cart, Arcade, Guest (Play/Cart/Scores/Join), Messages (Text/Scores/Round; replaces classic page; Moods removed), root = new Cart page, classic.html and v2/ now redirect. Backups on the Opal: bak_pre_v60_20261122/.
- Verified: Chromium emulation of iPad mini (1133x744, 1133x680, 744x1133, 744x1010) and iPhone Pro Max (440x956, 440x780, 430x740): no scroll/overflow on any page/tab; every Cart control sends the right patch; touch-drag sliders coalesce; offline/recover states; 2-player Arcade with two devices; Messages overlays. Live cart protocol test (script mc_v3 e2e): all vibe/scene/palette/tune/UV/all-off/overlay commands PASS and state restored. NOT possible here: real Safari/WebKit and the real browser against the cart (Mac Chrome could not reach the router); owner device test needed.
- Source: hbnf-site/mc_v3 (RSEC placeholder; real copy only on the Opal + Mac _mc/).

## 2026-11-22 Mission Control v61 dashboard (DONE, deployed to Opal)
Cart main screen = single dashboard (cart controls + live glow scores + UDisc/HBNF buttons + Matrix push + Round/Text sheets + Celebrate). Chromium-emulated at iPad mini L/P and iPhone Pro Max P: no overflow/no scroll. Not yet live-tested on real devices or with a real glow round (scores need internet via hotspot; graceful offline state). Source: mc_v3/site. Backup on Opal: bak_pre_v61_20261122.

## 2026-11-22 Mission Control v62: Arcade rebuild + Stats + Player Profiles (DONE, deployed to Opal; firmware g58 flashed)
- Firmware g58: game composited dimly over the running animation with fades, per-game HUD on the matrix (score/lives/over screen), exit returns to the animation, paddle targets (t=). Live-tested snake/pong/breakout/tetris/flappy + exit on the real cart.
- Arcade client (arcade.js): swipe-only full-screen touch pad (snake swipe; pong/breakout relative slide; tetris swipe/tap/flick-down; flappy tap), nothing to read during play, hold-1.6s-to-quit corner control, results screen, name gate (Player name or guest), returning-player greeting + Continue, offline queue for scores, per-game leaderboards.
- Names: Supabase arcade_* tables/RPCs; auto-match to HBNF names; admin page /admin/ (matched/new/pending, link, rename, merge; also suggests links when a New Player later appears in HBNF data). Opal copy holds the real RSEC (placeholder in repo).
- Stats: stats/ (hbstats.js engine validated 0 mismatches vs site trophy/wins; 71 stats; every stat row has a Board button), player directory for all 77 players, Overview/Glow/Skins/Arcade profile tabs, auto-refresh every 15 s.
- UI fixes: shared sheet.js (X, tap outside, Escape) on every sheet; adaptive fixed-inset layout, viewport-fit=cover removed; live card collapses to a strip when no scores; Guest Cart tab grid bug fixed.
- Owner dropped different text fonts (cart has no extra font files; fontIndex had no visible effect).
- Pending: test rows in arcade tables (Jason test-dev-0001, "Zzyx Q") need removal (Supabase delete is gated); real-device iPhone check by owner.

- 2026-11-22 v63: iOS header clearance (+22px top padding under @supports -webkit-touch-callout) to avoid status-bar fade over header text; assets ?v=63.

- 2026-11-22 v64/v65 DONE: Arcade Practice vs Play modes (practice = time played only, not scored), 2P ready-check + both-must-tap rematch, end-of-round screen with top-5 board, matrix overlay, leaderboard button text fix; firmware g59 flashed (ready/again protocol, r bitmask); deployed to Opal. Supabase: test rows (Jason, Zzyx Q, test-dev-*) deleted and arcade_submit now allows mode 'practice' (applied via owner's Chrome SQL editor; owner gave blanket Supabase approval). Boards verified empty (0 scores; only Andrew player row).
- 2026-11-22 profiles DONE (code): stats/hbprofile.js (stats card, stat -> rounds -> hole-by-hole drill, field results, scorecard + UDisc links, share PNG with date), hbusers.js (@UDisc tag line, only 5 known so far), hbstats history extended (scores/pars/eventId/pay, skins holes). Live on Opal /stats/. HBNF site (PR, owner deploys Pages): profile/ loader makes player names tappable on index/glow/skins/tag-challenge, header "Player stats" picker, ?week= deep link to scorecard, iOS top clip fix on all site pages.
- Pending: owner deploy of site; real-device iPhone check; more UDisc usernames; verify glow/skins ?week= deep link against live data (could only be tested with mock).

- 2026-11-22 profiles LIVE on hbnightflyers.com (DONE): deployed via the Cloudflare edge worker `hbnf-edge` ONLY (hbnf worker/assets untouched, per LIVE_SYNC_WARNING). hbnf-edge now serves /profile/{hbnf-profile,hbprofile,hbstats,hbdata,hbusers}.js from an embedded gzip blob and injects the iOS-top style + loader script into /, /glow, /skins HTML. Rollback: the original edge script is saved as worker script `hbnf-edge-prev` (re-PUT its content as hbnf-edge, bindings: service HBNF -> hbnf production). Verified live: files byte-identical to repo, pages 200 with injection, names tappable, profile card shows real data + @UDisc tag, glow ?week= opens scoring page for that week, skins ?week= selects week + scorecards page. /tag-challenge is not a live route (404 before and after), so it gets no injection.
- 2026-11-22 UDisc usernames: hbusers.js now 38 entries mined from the UDisc exports on Drive (ambiguous first names brandon, doug, matt, brian rose omitted on purpose). Deployed to Opal /stats and to the live edge blob.
- Pending: owner real-device iPhone check; add more usernames as new exports arrive. When profile/*.js changes in the repo, the edge blob must be rebuilt and re-PUT (no auto sync).

- 2026-11-22 polish pass (DONE): hbnf-edge now also injects a desktop-only (>=900px) CSS fix that tidies the /skins and /glow header tools panel (was a sprawling stacked column). Backups: hbnf-edge-prev (original), hbnf-edge-prev2 (before polish). Opal family.css: landscape-phone Guest Cart tab no longer clips color buttons or overflows cards. Audit findings left as-is (pre-existing, not from profiles): live home page makes a 404 to /json/palx and a 401 to the hbnf-cart-control function (cart shell probes); t_stats.py test is stale (old tabbed profile replaced by HBProfile overlay).

- 2026-11-22 BUG FIXED on Opal: admin/index.html showed "Admin key not configured" because the deploy replaced every `__RSEC__` (including the placeholder comparison) with the real key. Fixed live (sed on the comparison literal) and in repo (comparison now `"__RS"+"EC__"` so a global replace of the placeholder is safe). Lesson: tests with the placeholder cannot catch this; verify admin pages live after deploy. Admin lists arcade players correctly now.

- 2026-11-22 pluralization FIX (DONE, live): "1 rounds/1 wins" now "1 round/1 win" in stats hub (stats/index.html), profile chips (hbprofile.js). Opal updated; hbnf-edge patched (pf() applies two string replaces to hbprofile.js after decoding the blob, so the blob itself is unchanged; the repo profile/hbprofile.js already has the fix and is byte-identical to the live /profile/hbprofile.js). If the blob is ever rebuilt from repo, remove that runtime patch. Method note: the Mac's Chrome and device_bash DO reach the Opal (192.168.77.1) and cart (192.168.77.10); use them for live QA (fetch page, load via iframe srcdoc with <base>, since Opal sends X-Frame-Options DENY).
- SECURITY: the admin RSEC key appeared in session tool output during the admin-page debug. Rotation recommended (arcade_admin_* and hbnf_oneoff_* RPCs check it server-side; owner decision).

- 2026-11-22 LINK BUG FIXED (live + repo): Opal nginx has `index gl_home.html`, so directory URLs (/mission-control-local/stats/, /admin/) return 403. All internal links to ../stats/, ./stats/, ./admin/ (cart More sheet, guest Stats tab, play nav, admin nav, arcade leaderboard links) now point to .../index.html. RULE: on the Opal never link to a directory; always link index.html. Crawl of all 24 internal link targets from the 6 main pages: all 200. Applied on the Opal by in-place sed (admin/index.html there holds the real key; never overwrite it from the repo without substituting RSEC).

- 2026-11-22 09:50 PT profile stat dropdown DONE on hbnightflyers.com (owner request): tapping a stat tile on a player profile opens an inline leaderboard under that tile, sized to fit one screen (viewer's own row pinned if outside the top rows), "See more" opens the full board, "Rounds" opens the old rounds drill; tapping the same tile again closes it and returns to the profile. Live via hbnf-edge runtime string patches in pf() (blob unchanged). Verified live in Chromium at 390x780 (11 rows fit, close works, no errors). Rollback: worker script hbnf-edge-prev3 (content before this change; re-PUT as hbnf-edge). Repo profile/hbprofile.js and mc_v3/site/stats/hbprofile.js updated. NOT DONE: Opal /stats copy (cart unreachable from Mac at 09:55 PT); copy at Mac ~/local-roots/work/hbprofile_dd_20261122.js, deploy to /www/mission-control-local/stats/hbprofile.js (backup .pre_dd_20261122 first). Not checked on a real iPhone.

- 2026-11-22 10:35 PT: Dye design page now called Dye lab (labels only; URL /dyed-and-unattached/dye-studio unchanged); admin Copy recipe button fits (LR PR 309).

- 2026-11-22 11:30 PT profile share: shared stats card (image) now carries the text "<Name> on HB Night Flyers <link>" and the link hbnightflyers.com/?player=Name opens that player profile (live via hbnf-edge runtime patch; rollback hbnf-edge-prev4). Real iPhone Messages behavior not verified (iOS can drop text when an image is attached). Opal /stats copy still old.

- 2026-11-22 12:45 PT profile polish: ties show as T2 (matches season page), phone profile sheet is full height with safe-area top padding and solid backdrop (no vignette), dropdown See more expands inline (public site has no board page), share sends card plus link only (text is just the URL; a card that is itself the link is not possible via the share sheet, it would need a per-player link-preview image). Season page now labelled Stats (LR PR 310). Rollback hbnf-edge-prev5. Opal /stats copy still old.

- 2026-11-22 13:00 PT: HBNF home tab "Season" now reads "Stats" (hbnf-edge runtime patch of hbnf-profile.js; rollback hbnf-edge-prev6).

- 2026-11-22 13:20 PT D&U gallery phone portrait layout reworked (LR PR 311): finished disc whole and centered, reference photo inset, controls under image, one screen. Not checked on a real iPhone; landscape/desktop unchanged.

- 2026-11-22 PROFILE v2 (LIVE on hbnightflyers.com; Opal deploy pending if Opal unreachable): (1) default player icon is now a generated flying-disc avatar (deterministic per name: hue, arm count, wave) instead of a letter; (2) anyone can upload a photo for any player (tap the avatar; 200px/64px JPEG, stored in Supabase table player_avatars, RLS open to anon by owner's choice, no login, "Use default icon" resets); (3) share card margins symmetric (50px each side) and uses avatar; (4) profile card gets a sticky section-jump bar (Glow league, Skins, Arcade, Rounds, Partners) plus a bottom "More stats & rounds" pill that hides after scrolling; (5) UDisc usernames added: matt+matt l.->thetek (Matthew Levinson), matt s.->mcslims, jerry->jerrymurphy888. Doug and Brandon stay unmapped (two different Dougs/Brandons in exports). Stats hub list uses avatars (HBProfile.avatar + syncAvatars).
- DEPLOY NOTE: hbnf-edge applies runtime patches to the blob in pf(). My v2 patch is the LAST block in pf(): a list of [start,end,text] edits applied only if the served hbprofile.js sha256 starts with ecd02d0fe5b4 (the previous served version). Verified live byte-identical to repo profile/hbprofile.js. If the edge blob is ever rebuilt from the repo, delete all runtime patches. Another agent had added earlier runtime patches (dropdown, share link); they run before mine.

- 2026-11-22 21:55 UTC OPAL DEPLOY DONE (Mac attached, Opal and cart reachable): av.tgz (stats/index.html, hbprofile.js, hbusers.js) extracted on the Opal; md5 matches repo (index.html ed558ae2, hbprofile.js 12c30116, hbusers.js 6e56dcc8). Verified in Chrome: stats hub shows generated disc avatars for all 77 players, v=70 scripts load. Also loaded Cart (Connected), Arcade, Guest, Admin (Arcade players) from the Opal with no layout problems; no taps on the live cart. Stale mc_v3/tests/t_stats.py removed (old tabbed profile). Still owner/real-device: iPhone checks, RSEC key rotation decision. Stencil for Jason Mintzer: traced vector (rotation-median of the photo, potrace) delivered as Cricut SVG 7.75 in, crosshair on a Pen layer; not yet cut.

- 2026-11-22 LR queue (DONE): lr-sync-hbnf v10 (Tuesday Glow template fix) was already live; hbnf events 11-03/11-10/11-17/11-24 hold the confirmed template values; last 3 daily runs healthy, 50/50 valid. Resolved the 17 stale source_field_conflict/missing items (all 2026-11-18, past Glow dates) with a note. Remaining open LR items (not touched): 1,064 event_field_verification (need authorized sources), 4 stale_event_verification, 2 integrity_staging_unhealthy (Cloudflare staging health), series_possibly_inactive La Mirada, Cowtown date evidence, source_disappearance hbnf-glow-2026-09-02. Weather 18+ filter (LR #302) and Kit Carson Park were already DONE; nothing to rebuild.

## 2026-11-22 PT C1 dye accuracy (LR PR 313 merged)
- Public dataset local-roots app/dye-studio/research/dataset/observations.json (19 sources), eval script scripts/eval_dataset.mjs, docs/dye-studio/model-and-dataset-2026-11-22.md. Before/after dE2000: films 0.37 to 0.37, anchors 6.15 to 6.15, coverage mean 3.67 to 3.75 (median 3.38 to 3.25), direction cases 13/14 to 14/14. Quantitative sets flat; online data is mostly qualitative.
- Engine: Champion default transmission = base spectrum^0.38 (fixes violet blue-on-yellow), plastic table with wiki uptake ratings, evidence flags lower the UI Accuracy label. Tests 51 pass.
- Still open: UV Blast Green daylight look and rim zone need a dyed-on-known-plastic photo; layering vs blending has no public quantitative data.
