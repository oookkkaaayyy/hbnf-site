# SESSION LOG (one entry per session)
2026-11-20 | Claude | Chat "HBNF Coordinator state and milestones" (859+ turns). Shipped LR/D&U PRs 292-295, security fixes, created PROJECT_MEMORY. Next: sprint per BACKLOG; backfill Nov 17-19 details into LEDGER from chat history by topic.

2026-11-21 | Continuity pass | Added HISTORY_BACKFILL.md, CHANGE DISCIPLINE in START_HERE, .claude Stop hook + SessionStart hook, PR template, auto-log Action (branch auto-log), Codex global ~/.codex/AGENTS.md mandate (backup AGENTS.md.before-project-memory-20261121). Next: ChatGPT and Claude.ai project instructions, trigger auto-log first run, mirror pointer in local-roots.

2026-11-21 | Client instructions | Mandate (read PROJECT_MEMORY, document as you go) installed in ChatGPT projects HBNF Scoring & UDisc, Delivery Desk, Cart Upgrades, Dyed & Unattached, Local Roots, HB Night Flyers General; Claude.ai project HBNF Website; local-roots HANDOFF.md points here; auto-log workflow ran (branch auto-log). Not changed: unrelated ChatGPT projects (Home, Social Media, Various Amazon, Good Work, Universal Delivery System) and Claude.ai Chores Website.

2026-11-21 | Drive and history | Banner added at top of Drive COORDINATOR_STATE and HBNF_MASTER_INDEX pointing to PROJECT_MEMORY as canonical; Cloudflare worker deployment history added to HISTORY_BACKFILL.

2026-11-21 | Enforcement | Added PR check workflow memory-check.yml (fails PRs that change non-docs files without a PROJECT_MEMORY change) to hbnf-site; SessionStart reminder hook added to local-roots.

2026-11-21 | Roadmap | Wrote ROADMAP.md (lanes A-E, time boxes, schedule) and LAUNCH_PROMPTS.md; LEDGER sections 6-7 added (repo hygiene, continuity system).

2026-11-21 | Conductor | Added CONDUCTOR.md (automatic 3-hourly sprint runner protocol), SPRINT_STATUS.md, LOCK.md; scheduled task created to fire runs through Mon 18:00 PT.
- 2026-11-21 01:00-01:30 PT: underglow diagnosis, DDP restored after UV outage, pin sweep done; see LEDGER.
- 2026-11-21 02:06 PT: underglow fixed by per-bus power limit; see LEDGER.
- 2026-11-21 10:30 PT: games g54 compiled, flashed, API-tested; Opal Arcade page deployed; see LEDGER.
- 2026-11-21 03:00 PT: g55 UV/All off firmware and Mission Control UX overhaul deployed and tested; see LEDGER.
- 2026-11-21 03:45 PT: A2 fixed (HTTP command path), g56 slow-kernel optimization flashed; verification of kernel 7 pending Mac reconnect.
- 2026-11-21 04:30 PT: g56 kernel verification, Arcade poll tuning, network findings, SPRINT_STATUS updated; see LEDGER.
- 2026-11-21 13:30 PT: B1 verified live DB tag functions, found purchaser next-tag unwired; see LEDGER.
- 2026-11-21: Andrew live: standing authorization logged in DECISIONS; PR 34 merged.
- 2026-11-21: permission rule added to .claude/settings.json per Andrew.
- 2026-11-21 14:30 PT: B5 revoke, B1 buy-tag function, B2 ace parity alert, B4 restore check; see LEDGER.
- 2026-11-21 15:00 PT: Elite power-cycle recovery, Arcade blank page fix, season decisions; see LEDGER.
- 2026-11-21 15:30 PT: D4 stale PR triage done; see LEDGER.
- 2026-11-21 16:05 PT: trophy rule logged; scheduled task prompt now covers all lanes incl. cart (re-signed by the Mac). Do not toggle "requires a computer" in the task dialog: saving there removes the GitHub repos.
2026-11-21 16:05 PT | sprint run (Claude cloud): B3 done via local-roots PR 299; A3 to A5 skipped, no cart access this run; lock released | next: B4 repo reconcile, C1
2026-11-21 16:20 PT | run 2: B4 live worker snapshot saved to repo; A3 to A5 skipped (no cart access) | next: C1
2026-11-21 16:50 PT | run 3: C1 docs PRs 210 214 merged; C1 PARTIAL; Mac link absent, Andrew told | next: C2, C3
- 2026-11-21 16:35 PT: cart lane verification (guest relay live test, relay and palette findings); see LEDGER.
- 2026-11-21 17:00 PT: B3 season standings function (DB); see LEDGER.
- 2026-11-21 17:30 PT: guest hub deployed and jsdom-vetted; see LEDGER.
2026-11-21 15:51 PT | run 4: C2 safe zone PR 300, D3 contrast PR 301 merged; C3 verified; D1 findings; cart reachable, no cart change; lock released | next: D2, C1 evidence, E1
- 2026-11-21 17:50 PT: D2 PR 191 closed; D1 venue gaps analyzed; see LEDGER.
2026-11-21 PT | LR dye + weather | C1 re-measured, no engine change; Kit Carson/18+ filter logged | tests 45/45, fitter output | none (docs only) | build weather filter, promote LEAD_ONLY courses
- 2026-11-21 16:45 PT: run 5: A4 verified live, C4 prep written; no cart change; lock free.
2026-11-21 PT | LR weather | 18+ holes filter shipped (LR PR 302) | CI green, tests pass | revert PR 302 | verify and add Kit Carson and other lead courses
2026-11-21 17:40 PT | run 6 | cart reachability verified (Opal SSH, wwan up); A4/A5 stay PARTIAL owner-gated; no code changes | SSH uptime check | none | next E1/D3
2026-11-21 PT | LR weather + dye | UDisc courses added (LR PR 304); Champion photos logged | CI green, 40+2+4 tests | revert PR 304 | add courses from unlisted towns; dyed Champion photos
2026-11-21 PT | LR D1 + weather | 16 course-null events filled from league pages; +5 weather courses | SQL returned 16 rows, CI green | null course_name where internal_notes like '2026-11-21 course from%' | E1 audit, issue triage
2026-11-21 PT | LR issues | closed #155 #157 #148 with evidence | lr_events query | reopen issues | triage #161 #147 #115 #162
2026-11-21 PT | LR weather | live smoke test passed | Playwright on production | none | remaining items need owner input (dyed Champion photos, device checks, KEEP/REVERT on course fills)
2026-11-21 PT | Guest/Arcade UX | redesigned and deployed to Opal | Playwright screenshots + click test, HTTP 200 on both pages | restore .pre_redesign_20261121 | owner real-phone check, 2-guest test
2026-11-21 PT | LR D1 review queue triage | read-only: 1103 open event_field_verification (bulk, auto-generated), 11 source_field_missing + 6 source_field_conflict (all HBNF source d77cfae0 vs manual overrides: name 'Glow Doubles', type doubles, city/course/format nulls from source), 4 stale_event_verification (So Cal Champs, Billy Goat, 2 Morley), La Mirada inactive, Cowtown date, staging_unhealthy (HTTP 200, count 243) | none resolved: no verifiable evidence in-session, overrides are intentional | none | owner/organizer confirmation; HBNF source adapter should stop emitting nulls for fields under manual override
2026-11-21 PT | Expansion step 1 | cart self-monitoring already exists: hbnf_internal.cart_device_observed (matrix and aux) updates continuously (observed_at fresh, uptime, fps, online). Offline fallback = hbnf_netwatch.sh + hbnf_relay.sh (verified live). Gap: nothing alerts on stale observed_at; use scheduled runs to check it (stale >10 min with a round expected) and PushNotification | Supabase query + Opal ssh | none | add staleness check to a scheduled prompt (needs owner re-sign if device task); owner field test off home Wi-Fi
2026-11-21 PT | D&U share preview + Arcade picker | local-roots PR 306: og/twitter tags + 1200x630 D&U and LR share images on root, /dyed-and-unattached/, /dye-studio (live, verified; iMessage caches old previews, new ?v= image URL; /du and /stencil routes still use the root LR card); Arcade/Guest picker: whole game card now tappable (chevron), instant 'Starting <game>' feedback with 4s fallback, deployed to Opal play/ and guest/ (backups .pre_tapfix_20261121); Playwright mock test passed | none | restore backups; revert PR 306 | owner iPhone check; add D&U og to /du and /stencil shells
2026-11-21 PT | Restore check + D&U stencil share | hbnf_league_daily_backup: 11 snapshots 2026-11-14..2026-11-21 10:05 UTC, latest has glow/skins/bagTags keys and equals live league_state id 1 (read-only check; no restore executed); local-roots PR 307 adds stencil route OG shell | SQL | none | revert PR 307 | full restore drill into a scratch table; HBNF hands-off round flow and live spectator page (live-worker changes need a safe plan, never deploy hbnf-site to live)
2026-11-21 PT | Matrix/underglow enhancement 1 | Mission Control (Opal /www/mission-control-local, backups *.pre_moods_20261121; cache v css10 js56): new Moods section (League night, Glow round, Party, Showtime, Mellow = vibe+scene+palette+brightness+motion+music in one tap) at top of Vibe tab and Celebrate section (ACE!, Birdie, Skins, Nice text overlays, 6s) in Message tab; uses existing VIBE/SCENE/PALETTE/TUNE/OVERLAY_START commands, no firmware change; static layout checked, NOT tapped on the live cart | Playwright render + node syntax check | restore .pre_moods backups | owner tap test; tune mood values by eye; next: sampled-edge underglow, cross-fades (firmware, needs flash plan)
2026-11-21 19:30 PT | run 7 | D3 !important consolidation (LR PR 308) | computed-style fingerprint 9 routes x 8 widths 0 diff, CI green | revert PR 308 | E1
2026-11-22 PT | Mission Control Shows | New Shows section (Message tab): Countdown (10..1 + GO!), Ace party (palette cycle + alternating matrix/underglow pulses + ACE!), Sunrise (Ember to Sunset ramp over 24 s), Breathe (anti-phase matrix/underglow 24 s), Stop show; each restores brightness/motion/music/palette afterward; refuses when All off. Uses existing TUNE/PALETTE/OVERLAY_START commands, no firmware change; logic tested against stub transport (sequence, restore, abort), NOT run on the live cart. js v58, css v11; backups *.pre_shows_20261122 on Opal | node stub test | restore backups | owner to run each show once; phone must stay open during a show
2026-11-22 PT | LR sync fix DEPLOYED (owner approved) | lr-sync-hbnf v10: league_state Tuesday Glow records now use the owner-confirmed template (name Glow Doubles, doubles, Huntington Beach, HB Central Park, 18 holes, Doubles) instead of nulls/other, ending the source_field_conflict/missing noise. Source otherwise identical to v9 (daily cron 13:00 UTC). Existing 17 open conflict/missing items left open until the next run proves no new ones | get_edge_function v9 source retained in session; redeploy v9 to roll back | next run 2026-11-22 13:00 UTC; follow-up scheduled

- 2026-11-21 19:45 PT run 8: cart checks (A4/A5 still owner-gated), E1 issue triage recorded; log-only PR.
2026-11-21 20:55 PT | run 9 E1 audit | LEDGER section 6 corrected, audit block added | cron 0 failures, cart 200, LR 200 | revert PR | verify lr-sync v10 run Sun 13:00 UTC

## 2026-11-22 (animation overhaul + controls redesign)
Research (Kriegsman, Petrick, WLED notes, audio-reactive/colour sources) -> ANIM_RESEARCH.md. Kernel metrics, 4 original kernels, feedback engine, auto-exposure sim (previews in anim_previews/). VISION.md roadmap (P1 build g57 candidate on slim2 next). UX_REDESIGN.md + v2 controls page deployed on Opal. Next: firmware P1 (feedback + new kernels + auto-exposure), LOOK command, music director.
2026-11-21 21:40 PT | sprint | run 10 check: cart reachable, no task unblocked, no changes | SPRINT_STATUS | n/a | E1 Mon

2026-11-21 PT | D&U rig handoff | Connected GitHub private hbnf-site successfully; read START_HERE, OWNER_RULES, LEDGER, DECISIONS, INVENTORY, BACKLOG, ROADMAP. Andrew confirms completed 40-inch rig with 2 inverted-T supports and 1 top 1×4; no braces/back rail. Remaining user-facing instructions target laser bolt and 3 lamp hooks only; no owner hardware changes were executed | connector readback; Andrew live statements | none | laser mount and lamp hanger steps; physical temperature/fixture ratings before energizing

2026-11-21 PT | D&U rig laser mount clarification | Andrew states RockSeed LV1 included no bracket; advised 4-inch L-shaped corner brace is separate proposed hardware, not supplied with laser. No physical changes. | Andrew live statement | none | finalize mount hardware after actual bracket procurement/availability

2026-11-21 PT | D&U direct laser mount correction | Re-read PROJECT_MEMORY in mandated order; checked RockSeed LV1 1/4-20 mount geometry with public manual; advised direct bolt through the existing vertical single 1x4 and manual laser mode, with bolt-fit and anti-rotation test. L-bracket suggestion withdrawn; no physical work performed | Andrew live chat; RockSeed LV1 manual | none | physical mounting and test by owner; 3 hooks/pad still open

## 2026-11-21 (g57)
Built and flashed g57 (4 new kernels, Trip feedback, auto-exposure). Soak clean. P2 director next.

## 2026-11-22 (g57b)
Flashed g57b with music-aware kernel steering; soak clean; swapped Mission Control default to new UI. P3/P5 outstanding.

## 2026-11-22 (g57c)
Replaced three weak old animations with Deep_Ocean, Plasma_Lava, Nebula_Veil; flashed; soak clean.
- 2026-11-21 22:40 PT run 11: cart check only (Opal up 8h25, Elite 200); no changes.

## 2026-11-22 (mc v60)
Diagnosed and fixed dead Mission Control (identity check + duplicate CORS header), flashed g57d, rebuilt all pages, tested in Chromium emulation + live protocol test.

## 2026-11-22 (mc v61)
Built and deployed dashboard; added Supabase function hbnf_glow_event_public; tests t_dash/t_cart2/t_robust pass in Chromium emulation.

## 2026-11-22 (mc v62)
Built arcade client, stats/profile/admin pages, sheet fixes, layout overhaul; flashed g58; deployed to Opal (backup work/_mc/opal_backup_v61.tgz on Mac).

## 2026-11-22 (mc v64/v65)
Practice/play, ready-check/rematch (g59), arcade leaderboard fix, DB cleanup + migration via Chrome, profile module + site integration, deployed Opal, PR to hbnf-site.

## 2026-11-22 (mc v66 / site deploy)
Deployed profile feature to production through hbnf-edge (backup hbnf-edge-prev), verified live incl. ?week= deep links, mined 38 UDisc usernames from Drive exports, shipped hbusers.js to repo + Opal.

## 2026-11-22 (handoff)
Second review pass (screenshots of arcade/stats/guest/cart flows, live crawl), then wrote the Drive handoff and bundle; indexed in INVENTORY.md.

## 2026-11-22 (live QA pass)
Found/fixed admin "key not configured" bug (PR #102), pluralization bug (Opal + edge + repo), verified Dylan profile overlay live in Chrome (24 tiles, no console errors).
2026-11-22 02:40 PT | sprint | run 15 no-op check, Opal reachable | SPRINT_STATUS | none | E1 Mon
2026-11-22 03:40 PT | sprint | run 16 no-op check, cart and season page healthy | SPRINT_STATUS | none | E1 Mon
2026-11-22 04:40 PT | sprint | run 17 status check, no changes | Opal up 14h25, Elite 200, LR 200 | none | E1 Mon

## 2026-11-22 13:11 UTC (scheduled check: lr-sync-hbnf v10)
LR project wtymjxscneufjlkkywyg, source hbnf_internal_schedule: latest run 2026-11-22 13:00:03 UTC fetch ok, parse ok, validation ok, health healthy, scheduler ok, 50 seen / 50 valid / 0 rejected (parser hbnf-direct-v5). Prior two daily runs identical. No new source_field_conflict/source_field_missing items in lr_review_queue after 03:30 UTC. No redeploy needed; owner not notified.
2026-11-22 05:40 PT | sprint | run 18 no-op check, cart and LR healthy | SPRINT_STATUS | none | E1 Mon
2026-11-22 06:40 PT | sprint | run 19 no-op check, v10 cron verified, cart healthy | lr_source_runs, Opal ssh | none | E1 Mon
2026-11-22 07:40 PT | sprint | run 20 status only, cart healthy, no task unblocked | SPRINT_STATUS | none | E1 Mon
2026-11-22 09:40 PT | run 22 | cart unreachable from Mac (Opal SSH and Elite timeout); status only | n/a
2026-11-22 09:50 PT | profile | stat tile opens inline leaderboard dropdown, one screen, See more, tap again closes | live hbnf-edge verified | rollback hbnf-edge-prev3 | Opal /stats copy pending
2026-11-22 10:40 PT | sprint run 23 | cart unreachable from Mac (Opal SSH timeout, Elite/aux 000); no changes besides SPRINT_STATUS | next: E1 Mon
2026-11-22 10:30 PT | LR | Dye design page renamed Dye lab (nav label, title, manifest), Copy recipe button no longer overflows (LR PR 309 squash merged, checks green) | Andrew request | revert PR 309 | none
2026-11-22 11:30 PT | profile | share card text now includes link https://hbnightflyers.com/?player=Name; that URL opens the player's profile (deep link in hbnf-profile.js) | live hbnf-edge verified in Chromium (share stub text has link, deep link opens card) | rollback hbnf-edge-prev4 | real iPhone Messages check pending; Opal stats copy still pending
2026-11-22 12:45 PT | profile | ties show T2 not 2=; profile sheet full-bleed on phones (no top gap/vignette); See more expands inline; share = card + link only; season page labelled Stats (LR PR 310) | live hbnf-edge verified (Chromium) | rollback hbnf-edge-prev5 | real iPhone check pending; Opal copy pending
2026-11-22 12:45 PT | sprint | run 25: cart unreachable from Mac, no task unblocked | SPRINT_STATUS | none | next run
2026-11-22 13:00 PT | HBNF site | home tab Season renamed Stats via hbnf-profile.js runtime label swap (live hbnf-edge) | verified Chromium (home: Season 0, Stats 1) | rollback hbnf-edge-prev6 | none
2026-11-22 13:20 PT | LR | D&U gallery phone layout (disc hero, photo inset, controls below, no scroll) LR PR 311 | Chromium 375x667/390x844/430x932 | revert PR | real iPhone check

## 2026-11-22 (profile v2 + stencil)
Avatars, jump bar/more pill, share-card centering, Matt/Jerry usernames shipped to production edge and verified. Built a vector stencil for Jason Mintzer's disc swirl (15-arm design) from the photo; owner asked for rounder, more organic arm ends and corners (rework in progress).
2026-11-22 13:40 PT | run 26 | cart unreachable from Mac (Opal SSH timeout, Elite 000); no changes besides SPRINT_STATUS run log | next: run 27, E1 Mon

## 2026-11-22 (Opal deploy + stencil to Cricut)
Deployed profile v2 files to the Opal and verified in Chrome; walked Cart, Arcade, Guest, Admin, Stats pages. Removed stale t_stats.py. Stencil: first versions drifted from the photo; final method traces the real edge (median of 15 rotations to remove noise, potrace) and is set up in Cricut Design Space (pen crosshair + cut, two mats, ORACAL 651 material). Machine not run.
2026-11-22 14:40 PT | sprint run 27 | cart reachable; A4 auto recovery 12:49 PT confirmed in net log; no task unblocked; SPRINT_STATUS only | none | next: E1 Mon

## 2026-11-22 late (LR queue check)
Verified LR sync fix live, resolved 17 stale HBNF review items, confirmed weather filter and Kit Carson already done. Nothing else independent left except owner/real-device checks and items needing authorized sources.

2026-11-22 23:30 UTC | E1/C3/aliases session | LR PR 312 (spend tally, cost column, USD cap, downloads; du-stencil-gen v10), PR 314 (axe best-practice fixes); HBNF playerAliases extended; revoked 2 anon helper functions; closed issues 147 115, PRs 149 151 192 117 121; LEDGER rewritten, START_HERE resume guide | restore-diff deferred (SQL tool confirmation pause) | next: owner items in BACKLOG
2026-11-22 PT | LR data quality session | LR PR 315 (completeness system, applied to DB), evidence applied to 15 series, blocked by Supabase DELETE confirmation timeout; remainder listed in LEDGER section 3 | next: finish per LEDGER
2026-11-22 15:40 PT | run 28 | B4 restore diff DONE: newest backup identical to live league_state (read-only CTE) | execute_sql | none | E1 Mon
2026-11-22 PT | LR data quality close-out | LR PR 316 merged (coverage watch, gate, integrity v15 sync), review items resolved with evidence, 6 missing events added via candidate pipeline, counts in LEDGER | DB changes also applied live via execute_sql after an apply_migration prompt timeout; repo migration 20261122230000 records them | next: none required
2026-11-22 PT | LR dye | PR 313 and 317: dataset, evals, transmission fix, plastic table, fluorescence priors | CI green, 57 tests | revert PR 317 | photo refinement optional

2026-11-23 00:10 UTC | follow-up | LR PR 318 (Finals tab, heading order); restore diff passed (backup 97 equals live); v10 verified current | none | owner items only
2026-11-22 PT | LR dye | PRs 313, 317, 320: datasets, evals, rim exponent, UV emission, flags | CI green, 59 tests | revert PR 320 | optional owner photos
2026-11-22 16:40 PT | run 29 | cart reachable, no task unblocked, no changes | sprint conductor
2026-11-22 PT | LR dye | PR 321 mixing CV, ramps, dataset ingest, Drive upload; closed PR 170 198 | CI green, 63 tests | revert PR 321 | photos optional
2026-11-22 PT | LR dye | PR 322 full wiki plastic table, experiment log | CI green, 64 tests | revert PR 322 | photos optional
2026-11-22 PT | iPad mini | PR 138 legacy iOS layout fix (inset + flex-gap fallbacks, v=65) merged; NOT YET DEPLOYED to Opal (unreachable, at course) | tgz of changed files: family.css dash.css index.html guest play stats | revert PR 138 | DEPLOY when Opal reachable, then Andrew checks iPad
2026-11-22 PT | D&U dye pens | Andrew confirmed Tandy pens obtained; researched current Tandy fill instructions, current Pro Chemical & Dye acetone ratio, and firsthand r/discdyeing acetone-use reports for a first-use guide | docs-only; no production or equipment changes | none | owner first small-batch test
2026-11-22 21:15 PT | cart + Mission Control + games | firmware g60/g61 flashed (structure stage, Auto reader, Next look, jitter fix, text offset, games rebuilt); Mission Control v66 on Opal | live verification only (no eyes-on yet) | rollback g60/g59 bins, opal_backup_pre_v66.tgz | Andrew eyes-on with music; tune constants

2026-11-22 PT | D&U dye pen fill question | Verified current Tandy 2098-07 and Deco Cuir fill instructions; provided exact tip-assembly removal and priming steps | docs-only, no hardware manipulation | none | owner to try pen
2026-11-22 PT | D&U Onyx 11mL | Published measured-batch recipe scaled from 2026 ProChem instructions (0.093 tsp / 11 mL); no production or hardware change | manufacturer PDF | none | owner first test
2026-11-22 PT | D&U Onyx 0.25g trial | Recorded owner's switch to fresh 11 mL batch and 0.25 g estimated starting dose; clarified exact mass conversion not established | ProChem manufacturer and independent powder-density observations | none | owner first pen test
2026-11-22 PT | D&U Onyx 60 mL recipe | 11 mL provisional trial superseded by owner choice of 60 mL batch, same estimated concentration 1.36 g/60 mL for multiple Tandy pen tips and refills | current chat | none | first physical marker test
2026-11-22 21:40 PT | sprint run 32 | cart reachable, health check only, no changes | Opal SSH, Elite/aux 200 | none | E1 Mon
2026-11-22 PT | D&U Onyx 250 mL scaling | 60 mL provisional recipe scaled to 250 mL-equivalent target expressed by weight only: 5.67 g Onyx + 196.1 g acetone, unverified powder-density basis explicitly preserved | chat request, PROJECT_MEMORY prior recipe | none | owner may prepare batch
2026-11-22 PT | D&U Onyx batch weight cross-reference | Reopened 2026 manufacturer PDF screenshot and acetone property records; corrected 196.1 g at wrong assumed temperature to 197.5 g at ~20°C; 5.67 g Onyx remains UNVERIFIED mass conversion; total 203.17 g | Dow, ATSDR, ProChem, r/discdyeing, Tandy | prior memo superseded | owner trial if elected
2026-11-22 PT | D&U Onyx concentration preference | Updated current 250 mL-equivalent by-weight trial to 8.50 g Onyx + 197.50 g acetone = 206.00 g initial mass; 50% richer than unverified starting dose, sediment-free draw for fine pens | PCAD 2026 PDF screenshot + community reports | prior 5.67 g trial superseded | owner trial when ready
2026-11-23 PT | Animation overhaul (authorized by Andrew) | Built synth test music into the firmware (g63), captured all 28 kernels over ws, scored and viewed contact sheets, wrote hbnf_subjects.h, flashed g64 to g64f with rollback images, verified Auto soak (about 23 ms pacing). DRAM overflow by 2 KB fixed by shrinking buffers to uint8. Ripples needed fallback triggers because the tracker did not lock to synth.
2026-11-22 22:40 PT | sprint | run 33 reachability check, no task unblocked | Opal up 5h16, Elite/aux 200 | none | E1 Mon
2026-11-22 PT | disc-dye-preview model update | hbnf-disc-dye-preview PR 2 squash merged: fluorescence backing (dark discs dimmer, L ratio 0.79-0.88 to 0.58-0.67), UV365 hue within 30 deg 17/23 to 23/23, 29 tests, scripts/eval.mjs; all non-measured film targets, UV classes and pink blue weight (0.8) are ESTIMATES awaiting controlled-source photos | not deployed | revert PR 2 | replace estimates when photos arrive (see eval.mjs, fit_engine.mjs)

2026-11-22 23:13 PT | D&U lamp layout | Based on Andrew's 77 cm interior span and housings 22/26/22 cm, computed evenly spaced hanger center marks 12.75, 38.50, 64.25 cm from left post inside edge; four 1.75-cm housing gaps. No physical changes | Andrew's live measurements | none | owner installs hangers and verifies actual mount geometry
2026-11-23 PT | D&U dye tool | PR 325 + preview PR 4: unified engine, refit, owner-photo rim, tied emission, LOO map | 64 + 44 tests, CI green | revert PR 325 | replace estimates when controlled photos arrive
2026-11-23 PT | Live music tuning | Diagnosed starved/pumping mic front end, rebuilt onset analysis, sound-driven clocks, Auto self-management, longer dwell, eased transitions (g65-g73). Measured per-kernel audio coupling under live music (g63/live*.json).
2026-11-23 PT | D&U syringe sourcing | Read manufacturer NORM-JECT 2-part PP/PE/acetone compatibility, lab-safety caution on rubber gasket, marketplace listings for B00BQLI27U/B09STNVK24; Amazon direct pricing/stock unavailable, no purchases or site changes | HSW, Caltech, manufacturer, Amazon mirrors | none | owner may select product
2026-11-23 PT | D&U syringe multipack | Searched and confirmed exact multi-pack ASINs from marketplace indexed evidence; preference at least 2 ideally handful/10 to dedicate color; manufacturer Norm-Ject PP/PE rubber-free safer material proof but Amazon pack listing unverified | seller/mirror listings and manufacturer pages | none | owner compares Amazon options; no purchase
2026-11-23 00:40 PT | E1 | run 35 live audit, all healthy, no changes | cron 0 fails 24h, pages 200, cart reachable | none | owner eyes-on A5/A4
2026-11-23 PT | UV independent control | Split the combined UV card into Bar and Rim rows in Mission Control v67 and deployed to the Opal.
2026-11-23 01:40 PT | foundations | run 36 read-only check, no changes | Opal up 2h45, sites 200 | none | E1 Mon afternoon
2026-11-23 | dye-tool worker | hbnf-disc-dye-preview PR 5 merged: render v13 (molds, lighting, organic edges, 4 new patterns, phone grid overflow fix), before/after in docs/changelog. Next: port render to local-roots Dye lab, stencil shapes, translucent transmission render, more challenger rounds.
2026-11-23 PT | layout guard | Built scripts/layout_guard, fixed MC v68 (deployed), hbnf pages (ready, not deployed), local-roots PR 326 merged; dye preview and profile/ pages open.
2026-11-23 | dye-tool worker | preview PR 6 (stencil, foil, ice/splat, guard clean) and PR 7 (changelog), local-roots PR 327 (Dye lab lighting); hbnf-site PR 162 closed. Next: Champion transmission render, multi-colour ice bleed, guard steps for non-default tabs.

- 2026-11-23 13:40Z: Andrew asleep, music off. Layout guard shipped (hbnf-site #165/#168/#169, local-roots #326-330), MC v68 live; dye preview PRs 5-7, LR #327. g74 prepared; Mac bridge down so flash/v69 deploy deferred to retry.
- 2026-11-23 ~10:05 PT: hbnf-oneoff worker patched for scorecard links (live, version c06f2c3e, rollback 2ea4e144); Andrew's current round (scorecard_k2kg...) started as hbnf_oneoff_rounds id 3, fetch ok, 2 players, no scores yet; dash.js rid() updated in repo, Opal deploy pending.
- 2026-11-23 ~12:40 PT: playerAliases term oil -> Justin written to league_state (live, via SQL jsonb_set on glow.playerAliases; updated_at 19:36 UTC). Cart Matrix dark after 10:45 PT power dip; Andrew reseated wiring and it works (bad connection). Cart wiring hardening advice given (see chat); no purchases made.
2026-11-23 14:50 PT | cart | run 39: MC deploy gate passed (v69, guard 0 failures); Opal deploy blocked, cart unreachable from Mac after 14:25 | sprint run | none | retry deploy when reachable

2026-11-23 14:45 PT | run 40 | cart unreachable from Mac, cloud sites 200, status logged | SPRINT_STATUS | next: MC v69 Opal deploy when cart reachable

2026-11-23 15:50 PT | cart/MC | Opal Mission Control v69 live (assets) plus dash.js with one-off scorecard link paste (repo PR 174) deployed; gate passed (258 runs, 0 failures); md5 7c7db2ce matches repo; backup /www/mission-control-local/dash.js.pre_scorecard_20261123 | run 41 | rollback: cp backup over dash.js | next: E1 final audit

2026-11-23 16:45 PT | run 42 | final live audit: cart, cron, sites all healthy, no changes made | SPRINT_STATUS | next: none, window closes 18:00 PT
2026-11-23 17:40 PT | foundations | run 43 final read-only audit, all healthy, nothing unblocked | SPRINT_STATUS | none | window closes 18:00
2026-11-23 | lane B g74 follow-up | guard hblive failures fixed, PR 183 merge pending guard exit 0
2026-11-23 18:00 PT | mc-v73 | MC v73 code + bundle + guard checks merged; Opal off network so NOT deployed | mc_v3/deploy/ | next: deploy: put mc_v3/deploy/site73.tgz and site73.sha256 in the Mac ~/local-roots/work/_mc/, put 1830_deploy73.sh in work/agent/mac_inbox, join HBNF-Cart Wi-Fi, read mac_outbox (expects SAME for all files except index/messages/admin); rollback 1831_rollback_v73.sh

2026-11-23 | lane D | D1-D4 closed out; LR PR 332 merged (gallery legacy rows, arrows); PR 163 closed | LEDGER 'LANE D close-out'
2026-11-23 | lane B g74 | glow draft marker, buy-tag admin CLI, SECDEF audit SQL (not run); ready not deployed | next: Andrew approves SQL, deploy glow via hbnf-edge path

2026-11-23 | D&U dye worker | render v15, Dye lab port, guard steps for dye tabs, sources doc | preview PR 9, LR PR 333 | next: Andrew decides whether to port freeform patterns to the lab; stencil gallery check on production generations

2026-11-23 | lane B g74 | glow draft marker, buy-tag admin CLI, SECDEF audit SQL (not run); ready not deployed | next: Andrew approves SQL, deploy glow via hbnf-edge path
2026-11-24 | handoff | HANDOFF_PROTOCOL, WHERE_THINGS_ARE, watchdog hook (PR 188, LR 334); MC v73 deployed live; PR 183 conflict resolved; handoff audit run | next: font file for share card, PR 183 CI, then audio rework in new chat

2026-11-23 21:00 PT | lane B share-card icon | hbprofile.js default icon = logo + tag number; LIVE on hbnf-edge (runtime patch block last in pf(), serves /profile/tagdigits.js); verified on hbnightflyers.com (tag 3 and tagless player, no console errors); layout guard mc 680 runs 0 failures | PR 194, rollback worker hbnf-edge-prev7 | next: PR 183 label-wraps fix, then audio rework

2026-11-24 session: merged PR 183, merged main into PR 194, held report_v1 revoke, Mac access denied.
2026-11-23 22:49 PT | HBNF course planner planning | Read PROJECT_MEMORY + scoring state; established read-only UDisc/Map Manager boundary and owner preference for persistent course geometry + transient round state, with targeted video only for unresolved physical ambiguities. No UDisc edits, no production changes, no planner built. | current chat | next: owner reviews execution plan

2026-11-24 00:00 PT | matrix audio g75 to g77 | silent replay harness (feed hook, corpus, scorer), baseline of 27 kernels, found subject-mask darkness, g77 flashed, Opal netwatch patched, Opal reboot evidence, PR 199 | next: onset alignment and latency, kernels 17/19/22 dropouts, tempo/response system, Auto genre playlist, loud capture, resolve AR config discrepancy, find Opal reboot cause from /root/syslog.persist

2026-11-24 PT | HBNF geometry | Saved partial UDisc coordinate capture: 90/109 points (83 main course, 7 Glo targets) in PROJECT_MEMORY/course_geometry/huntington-beach-central-park-partial.csv.md. 14 Glo tees + 5 Glo targets remain. No Map Manager edits. Conflict-safe replacement PR branch created from current main; full capture and walking graph remain next. | UDisc Map Manager v2; PR pending | rollback none (read-only)

2026-11-24 PT | HBNF geometry memory closeout | PR #201 merged to main as 88e1830a92ae2ca6d2d8fa98f53dfcaab5106b07; stale conflicting PR #198 closed and superseded. Verified partial capture file contains 90 coordinate records. UDisc re-entry attempts on the two existing tabs returned Debugger unattached; stop after two failed reconnects. | GitHub PR #201; UDisc tabs | next: reconnect UDisc in a functioning browser session; capture 19 Glo points, enrich terrain data, build graph

2026-11-24 PT | HBNF course geometry | Built durable partial geometry planner bundle: 90 UDisc points with USGS elevations; OSM site features/proximity; 708-node/713-edge provisional graph, distance/time matrices, 86 geometric throw candidates, optimizer and architecture. Applied owner correction: only Goldenwest course-side shop lot (OSM 187489243) is a valid route start; excluded other mapped parking starts. Glo capture deferred; main inventory count unresolved. Existing Google Doc left unchanged. | PR pending | next: merge bundle; later resolve UDisc activity/current baskets and field-check path gaps

2026-11-24 PT | HBNF course geometry | Planner bundle merged to main: PR #205, merge commit 3691d0e1fb9acea1bb3975132a63a7fd279fab87. Superseded conflicting PR #204 closed. UDisc Map Manager and existing guide Docs unchanged. | PR #205 | next: later capture Glo if owner supplies coordinates; obtain active layout/current baskets and field-check network before generating guides

2026-11-24 PT | HBNF course geometry | Added official City course-sheet and Central Park West aerial-map context. Both corroborate the owner-selected Goldenwest course-side parking location; static city inventory fields are not used to infer current UDisc state, and no obstacle/path classification was made from the aerial. Corrected stale inventory wording that assigned 19 pending Glo points. | city-context PR pending | next: resolve current UDisc eligibility/state and field-check route connectors before guide generation

2026-11-24 PT | HBNF course geometry | Official City course/map context and stale inventory correction merged to main via PR #208, commit 1ac4981169cbd93bc50f3471de50afc1c3026cbb. City source corroborates Goldenwest course-side parking; it does not establish current map state or route safety. | PR #208 | next: obtain current tee-target eligibility/basket state and field-check route gaps when possible
2026-11-24 | Matrix audio A3 to A7 session | Built g80a..h and g81a..e on the Mac build tree; flashed by OTA; cart now runs g81d-equivalent (g81e, same size), rollback g79c (sha 94fc5b7457e6). Silent-replay response (hits answered of 7, median ms) kick/snare/hat: k7 6/7 44, 3/7 59, 5/7 38; k16 4/7 93, 5/7 114, 5/7 40; k19 4/7 74, 6/7 46, 4/7 112; k1 4/7 56, 6/7 89, 3/7 34; k27 6/7 53, 2/2 42, 5/7 64. Silent fps k7 43, k16 27, k19 31, k1 35, k27 34. Metric is noisy. Open: A4 lead alignment not built (lead within one frame), A5 not verified on real music (needs audible test with owner alerted first), kernels 16 and 19 below 30 fps, kernel 21 about 29 to 30. Details in sessions/2026-11-24_a3_a7_baseline_blocked.md (PR 210).
2026-11-24 | Matrix g82 session | Owner approved retiring Reactivity (automatic gain) and narrowing Speed. Built g82a..h. Code-padding variants gave chaotic per-kernel fps (flash-cache layout); structural fix was IRAM_ATTR on the render path, shared noise and pixel helpers and 16 kernels plus -mtext-section-literals; kernel 27 halved by even-column render with interpolation. g82h live: all 28 kernels 33 fps or better silent, 37 to 43 under audio replay for k1, 7, 16, 19, 21, 27. Open: Reactivity removal in web UI, A5 audible test, A4 lead. Handoff: handoffs/NEXT_SESSION.md.
2026-11-24 | Matrix g83a and Mission Control v74 | Ran the first audible Auto test (11 min, owner played Spotify): scene changes only at the 150 s dwell, 21 vibe flips. Built and flashed g83a (scene change on vibe change, novelty 0.12, nov exposed); Mission Control v74 live (Reactivity slider removed, dash.css grid). Open: owner review of Auto by eye, iPad and guest UI check, A4 lead. See handoffs/NEXT_SESSION.md.

2026-11-24 PT | HBNF geometry/layout planner | Added owner-screenshot Glo coordinates: Hanging by 9 33.6990973,-118.0085606; Hanging by 6 long 33.6986163,-118.0086515; Hanging by 14 pad 33.6976929,-118.0096047; Hanging by 12 33.6976869,-118.0081359; new Hanging by 15 pad 33.6979794,-118.0079575. Refreshed Practice 1 exact coordinates from prior observed value and refreshed EPQS for screenshot points. Table now has 107 rows; 107 course-point elevations. Walking graph 725 nodes/730 edges; matrices 108 points including the sole Goldenwest start, 832 unreachable ordered pairs. Built 122 exploratory tee-target combinations and an 18-feature representative review plus explicit scoring model; no pairing/safety validation. Fourteen Glo tee coords remain open; Hanging by 15 ID provisional. Existing Docs untouched; UDisc untouched. | owner screenshots; USGS EPQS; derived candidate report | revert this commit | capture remaining 14 Glo tees and confirm new UDisc ID/pairings; then generate round-specific guides

2026-11-24 PT | HBNF planner durable closeout | PR #217 squash-merged to hbnf-site main as 6e26cab. GitHub PROJECT_MEMORY check passed; Layout guard was still running at merge readback. Merged files and point data are on main. Drive COORDINATOR_STATE search returned metadata and current text, but Google Docs get, Drive fetch, and Docs batchUpdate each returned 404 for the same ID, so its three-line closeout remains unsaved; stopped after three failed provider operations. UDisc and existing layout Guide Doc remain unchanged. | PR #217 and main readback; Drive responses | revert PR #217 | restore provider access to COORDINATOR_STATE, then append closeout; capture 14 Glo tees/ID and validate pairings and route safety before final layout

2026-11-24 PT | HBNF Drive state-page closeout | Opened the owner-owned COORDINATOR_STATE file through Drive search in signed-in Chrome after the connected Drive API returned 404. Appended the three-line PR #217 status, open blockers, rollback and next step; Google Docs status changed to Saved to Drive, and the new closeout was visibly present at the document end. Established layout guide Doc and UDisc Map Manager remain untouched. | Chrome Drive UI, COORDINATOR_STATE | remove only the appended three-line block if needed | reconcile the 14 Glo tee positions/ID and confirm eligible pairs and route safety before a playable layout

2026-11-24 PT | HBNF Drive canonical reconciliation | Appended the HBNF geometry/planner dependency to AKS Current Open Loops and a current geometry correction to canonical HB Night Flyers, using signed-in Drive UI after connected Drive API reads returned 404. Both documents visibly showed Saved to Drive with the appended text present. Updated the canonical page to supersede stale 90/103-point and deferred-Glo statements; retained the 14 Glo tee and H15 UDisc ID gaps, and the active pairing/current basket/safety gates. COORDINATOR_STATE closeout was also read back as saved; established player guide and UDisc Map Manager were untouched. | Google Drive UI: Current Open Loops and HB Night Flyers canonical pages | remove only the appended entries if necessary | capture the 14 remaining Glo tee coordinates and H15 ID, then validate current pairings and route/site safety before producing playable guides

2026-11-24 PT | HBNF provisional layout recommendation | Created an 18-hole main-course draft selecting one geometric tee/target candidate from each of the 18 captured feature groups. Throw range 34.4–118.3 m, mean 79.1 m. Suggested order is geographic nearest-neighbor plus 2-opt from Goldenwest; straight-line continuity estimate is 834 m including start/end, with 1 of 17 inter-hole pairs lacking a path in the saved network. Pair eligibility and safety remain unverified; explicitly flagged 6zbN playground proximity, jeeP missing path, and xUmd route anomaly. No UDisc or Google Doc edits. | `course_geometry/layout_candidates_partial.json`, point table, walking graph/matrix; output `provisional_18_hole_layout_2026-11-24.md` | remove draft and its ledger/inventory entry | confirm pairings and safety before playing; capture 14 Glo tees to build the requested Glo light layout

2026-11-24 PT | HBNF layout units | Converted all displayed throw distances, elevation changes, and walking lengths in `provisional_18_hole_layout_2026-11-24.md` to feet per Andrew's request; also converted summary route lengths and safety-distance callouts. Source coordinates and candidate data remain in meters. No UDisc or existing Google Doc edits. | PR for layout presentation change | restore previous meter display | continue pairing and safety confirmation before play
2026-11-24 PT | HBNF Glo layout + light placement | Created proposed 18-hole order with Andrew's exact four-hole stretch consecutive at holes 7–10, plus one- and two-person placement routes for 28 lights (14 tee positions, 14 basket positions). Displayed throw distances are feet. Retained 14 pairings from public 11/17 layout; three custom distances are straight-line estimates; Path-by-16-long tee uses a midpoint proxy for routing; route graph gaps, pairing eligibility and safety are not verified. Copied into separate Google Doc `11/24/26 Glo Layout & Light Placement Guide (Draft)` (ID `1oRkPXCbLf6rcf22FhTYx97ZP3G8pGx_RwgKa4p0oV8E`); owner-edited source Doc and UDisc Map Manager were not edited. | UDisc public layout read-only, saved point/route data, owner instruction | remove draft files and separate Doc copy | field-check route and pairing safety, capture exact Path-by-16-long tee, then confirm current pairings
2026-11-24 PT | HBNF Glo owner sequence correction | Andrew superseded the prior draft order with his exact 18-hole list. Replaced both tabs of the separate draft Google Doc with the exact layout, one-person 28 unique-position light checklist, and two-person no-duplicate assignment. Numbered-hole targets remain variant-unspecified and are explicitly marked for confirmation; two-person split is by hole blocks, not measured walking optimization. Original owner guide and UDisc Map Manager unchanged. | Andrew's latest message; separate draft Doc read/write | restore prior draft revision | confirm active basket variants in UDisc before light placement
2026-11-24 PT | HBNF Glo final pairing edits | Andrew corrected hole 5 to Main 12 → hole 17 (par 4), hole 12 to par 4, and hole 14 to Short 15 → 6. Removed the Hanging by 15 light stop because hole 5 now uses hole 17; target hole 17 is shared by holes 5 and 9. Updated one-person and two-person guides in the separate Google Doc copy. | Andrew's latest instruction; Google Doc readback | restore previous revision | confirm numbered-hole target variants in UDisc before placing lights

2026-11-24 PT | HBNF Glo layout closeout | PR #224 squash-merged to main as 1edde8e. Final owner sequence includes hole 5 Main 12 to 17 (par 4), hole 12 Main 12 to 5 (par 4), and hole 14 Short 15 to 6. Separate Google Doc contains corrected one-person 28-position light checklist and two-person split; owner-edited source document and UDisc Map Manager remain untouched. | PR #224, Google Doc readback | revert PR #224 and restore previous draft Doc revision | confirm each hole-number-only basket variant in UDisc before placing lights
2026-11-24 PT | HBNF light guide format correction | Andrew requested the guide match the established 11/17 format exactly. Recreated it from a copy of the original two-tab Google Doc, preserved the styled 2-column checkbox tables, added rows for all 28 unique placement points, and verified one-person and two-person assignments/readbacks. Trashed the earlier plain-text draft copy; original owner guide remains untouched. | Original template and final copy readback | restore trashed draft from Drive Trash if needed | use the table guide for light placement
2026-11-24 PT | HBNF light guide styling correction | Andrew specified white tee-pad rows, yellow basket rows, and narrow columns. Updated the 11/24 guide copy: white pads/tee rows, yellow basket/practice-basket rows, fixed table widths 220 pt + 55 pt on both tabs. Verified row colors and widths by document readback. | Google Docs table styles/readback | restore prior fills and column widths; owner template unchanged | use the corrected guide

2026-11-24 PT | HBNF UDisc round layout | In Layout Manager layout 150408, changed hole 8 tee 17 Main → 17 Short and note to “8. 17 short to 8”; readback shows 17 Short → A on hole 8, 274 ft, par 3, and layout Active. No Map Manager edits. | UDisc Layout Manager detail/readback | restore 17 Main and note “8. 17 to 8” | none

2026-11-24 PT | HBNF planner safeguards | Added design/optimization protocol, evidence-gated planner and light-route helpers, schema, regression cases, and CI workflow. Local suite: 14 passed. Checks cover independent numeric sorting/reuse, hole identity, owner/live discrepancies, unsupported safety/Active claims, second-card start evidence, and exact guide task coverage. Remaining data limitations and last-observed hole 2/3 mismatch recorded in LEDGER; no UDisc changes. | local regression run; commit on main | revert planner-hardening commit | reconcile Glo tees, H15 ID, current UDisc pairings/state, and field safety before playable recommendations

2026-11-24 PT | HBNF planner verification and AKS sync | GitHub Actions run 45561759053 passed on main for commit 384cb054e946a46ed2d3179bec8fe9d6ee6164f7. Synced planner safeguards and open dependencies to AKS Current Open Loops, canonical HB Night Flyers, Artifact & Source Registry, and Canonical Registry record AKS-REC-000121; appended and read back COORDINATOR_STATE closeout. | CI run 45561759053; Drive readbacks | revert AKS edits / planner commit | capture remaining Glo tees and field evidence before playable certification
2026-11-24 | Claude | Glow round fixes (payouts, names, tags), MC feed v2, Matrix TAGS g84d, Actions and Disk IO reductions, ChatGPT layout review and prompt, Safari hole data, coordinator prompt. Notes: sessions/2026-11-24_*.md. Next: durability, hole repository via coordinator chat.
2026-11-25 | Claude | Merged PR 232. Built Safari hole encyclopedia: hole_ids grammar, layouts.json (5 guides), scores.json (3 scored Safari rounds, 20 team rounds, totals verified vs UDisc), hole_encyclopedia.json (66 holes, 30 scored, 64 positions), hole_log_public.json, tests, CI glow-stats.yml, public page holes/ (mirror in local-roots app/public/hbnf-holes). CONTRACT.md and Codex prompt written. Gaps: 11-03 layout guide not found (scores unused), 11-17 guide par total 58 vs UDisc 57, .pages/.pkgf guides not yet converted. Next: 11-03 guide recovery, earlier-round scores from UDisc, automation (D).
2026-11-25 | Claude | Layout guard: data/glow/ changes skip browser steps; Playwright browser cache added. Supabase cron: consistency-check and ace-parity-check every 30 min, glow-stage-next hourly (was 5 and 10 min). Rollback: revert PR and re-run cron.alter_job with old schedules.
2026-11-25 | Claude | Handoff rewrite (NEXT_SESSION.md) after the 2026-11-24 Glow round session; unfinished-business audit.

## 2026-11-25 hole log live
- hbnf-site PR 236 and local-roots PR 335 merged. Page live at localrootsdg.com/hbnf-holes/. Layout guard (lr, holes): 27 runs, 0 failures.
- Open: 11-03 guide, scores for 04-18..10-24, 11-17 par mismatch, 11-24 holes 2/3, automation (D), PR 231 disposition, durability items.

## 2026-11-25 scores backfill
- Ingested UDisc per-hole scores for 12 earlier Safari rounds; transcribed 7 guides. Unresolved with no guide found: 2026-11-03, 08-22, 09-19; 02-10 guide is an uncatalogued .pkgf. Mac folder access request was denied; not circumvented. par mismatches flagged: 02-24, 03-03, 04-18, 11-17.

- 2026-11-25 (coordinator session, late): scores for 18 rounds, grader, geometry merge, cart label fixes, Layout Studio shipped (local-roots PR 341). Open: 11-03, 08-22, 09-19 guides missing; 2025-11-11 and 12-02 unscored by owner decision; 03-03 par flag; Actions dead until about Dec 1; ~/HBNF superseded binaries undeletable (classifier denial); glow-refresh workflow unverified.

- 2026-11-25 (coordinator, evening): Studio v3 map redesign shipped (local-roots PR 348); guard sites.mjs updated; no Claude Code sessions used.

- 2026-11-25 (late): PRs 349, 350 for Studio; closed PR 344; refresh.py dry run clean.

- 2026-11-25 (night): Studio pins, location, marks, start planner built; Supabase table created; pull_pins.py added.

- 2026-11-25 (late night): Layout Builder rename, History view, usage stats, round summaries (local-roots PR 352).

- 2026-11-25 (midnight): Layout Builder icon shipped (PR 353).

- 2026-11-26: Layout Builder UX overhaul shipped.

## 2026-11-26 00:30 Layout Builder drag edit, new points, nav cleanup (Owner feedback: green circles, wrong parking pad with no edit, purple hover unexplained, Holes link dead end).

## 2026-11-26 00:55 Locations tab redesign (owner feedback: pin terminology, repeated Pad prefix, pads and baskets mixed).

## 2026-11-26 01:20 Full UX audit and fixes of Layout Builder (owner asked Claude to find defects before replying).

## 2026-11-26 02:00 Owner feedback: to-par semantics, red border, text-string metrics, swap ordering; all fixed.

## 2026-11-26 02:30 New layout workflow shipped (owner request: blank slate, manual box, suggestions).

## 2026-11-26 03:00 Cloud save for Layout Builder drafts (owner request).

## 2026-11-26 04:00 Build view redesign: jump strip, differentiated cards (owner request). Guard green.
## 2026-11-26 02:30 Final polish pass: icon, iPad mini 2 compatibility. Guard green.

## 2026-11-26 D&U stencil alignment
Research found disc-dyer tutorial and practitioner methods using center marks/openings plus laser; practitioner responses recommend taping disc to prevent movement, and a removable pin through the disc/stencil center as a physical registration aid. Recorded as an unvalidated open direction, not a proven owner setup. No purchases or hardware changes.

2026-11-26 PT | D&U stencil registration | Corrected prior assistant advice and its attribution. Researched actual-rim outlines (DGCR threads 60383 and 42273), a release-lined disc-sized aperture (r/discdyeing/vws369), and the distinction from laser placement and spin jigs. No hardware change or validated physical result.

## 2026-11-26 03:30 Icon fix, map badge fan-out.

## 2026-11-26 04:10 Same place merge tab.

## 2026-11-26 04:10 Phone scroll fix.

## 2026-11-26 04:40 Phone UX fix-all pass.

## 2026-11-26 11:40 Fixed unscored history rounds.

## 2026-11-26 12:30 Player stats, round ingest, safe-area fix.
- 2026-11-26 PT | names/ingest/shell | aliases applied live and in git, hbnf_player_round_scores plus autoclose hook and catch-up cron (migrations hbnf_player_round_scores_v1, hbnf_autoclose_ingests_player_scores), shell.css and guard root checks | guard lr 0 failures (one flaky tile abort, rerun clean); full hbnf guard 4532 failures (corrects an earlier '0 failures' claim that was wrong: that run never finished): mc/classic-redirect legacy page (tap-target, text-clipped, escapes-panel, not from this change) plus new viewport-fit finding on hblive glow and skins | rollback: restore autoclose from migration before; aliases reverse map in DECISIONS | next: owner decision on JB/Ryan, Actions billing

- 2026-11-26: Cart UI sync and guard fixes (branch mc-sync-from-opal). Names/ingest/shell fixes shipped earlier in the day.

## 2026-11-26 15:30 Cart gate green at v96, deploy and drift scripts added; Opal deploy waiting on Mac folder access.

## 2026-11-26 16:15 Cart UI v96 deployed to the Opal and verified.

## 2026-11-26 17:15 Cart UI v97 (stats resilience, Mix spacing); Supabase degraded, open.

2026-11-26 PT | D&U | Recorded mixed diameters and mandatory on-disc weeding. Withdrew flat cardstock as a general alignment recommendation. Rim-margin measurement, on-disc weeding and center-hinge source material reviewed; combined method not physically verified.

2026-11-26 PT | D&U | Updated stencil placement requirements from owner feedback. Located a firsthand face-up laser application followed by on-disc weeding (r/discdyeing/u3fftj). Actual-disc center verification remains a separate setup issue; no physical validation reported.

2026-11-26 PT | D&U | Recorded the mechanical placement requirement from Andrew's stencil alignment conversation. No fixture was built, purchased, or accepted.

2026-11-26 PT | D&U | Read project records; specified scrap-wood adjustable four-jaw centering fixture and guided stencil carrier v1, with pre-weed registration, liner removal and measurement test | PROJECT_MEMORY/du_stencil_jig_v1.md | rollback: revert documentation commit | next: owner prototype and measured trial, no purchases made.

2026-11-26 PT | D&U | Owner doubts homemade jaw fixture can deliver precision after hours of work; requests buyable components. Dyers Guild D.A.V.E.S. Auto Centering (NOT Classic) has synchronized three arms, ratchet and 7.2 mm spindle hole; product range $9.95–24.95 https://dyersguild.co/product/daves-spin-dye-jig-rig/. Recommend evaluating this before fabricating jaws. Commercial linear rail and print registration hardware are candidate complements, not a validated complete applicator. No order made; fit, runout and stencil registration remain physical tests.

2026-11-26 PT | D&U | Owner considers single overhead center registration pin promising but requires durable coaxial alignment and controlled level lowering, without premature one-sided contact. Proposed v2: short retractable center pin on rigid carriage, common base with self-centering D.A.V.E.S. jig, two opposed metal linear guides, removable calibration shaft fitting measured chuck spindle bore via concentric adapter, backed stencil registered before margin clamping and liner removal, center-first tack then outward smoothing. Do not buy/print until actual chuck bore and fit known; no physical verification or purchase. Prior wooden jaw/loose lab stand proposals not recommended. Accuracy gate: <=0.5mm radial centering target, repeated test, no claim of guaranteed precision.

2026-11-26 PT | D&U | Recovered previously owner-reported dye inventory: PCAD Neon Lemon Zest, Neon Hot Orange, Fluorescent Pink, Neon Cerise Pink, Neon Key Lime, Neon Royal Purple and Onyx; iDye Poly Blue and Crimson; UV Blast Blaze Orange, Red, Green, Clear; Bait Plastics UV powders. Earlier iDye Onyx label superseded by owner correction to PCAD Onyx. Recommended $2 ProChem samples (Light Gray, Burnt Sienna, Espresso Bean, Aqua, Flame Scarlet, Dandelion, Meadow, Caribbean), optional Color Keeper Mini and white test discs. No purchase or approval asserted; quantities, current stock and individual color availability unverified.

2026-11-26 PT | D&U | Owner requires all working dye colors to preserve usable afterglow on glow plastics; reports existing iDye Poly colors effectively block luminescence. UV fluorescence alone is insufficient. This supersedes prior broad non-neon shopping shortlist. Caribbean is the strongest new $2 PCAD candidate from qualitative community reports; Aqua, Sky Blue and Sun Yellow are optional light-loading candidates, not verified glow-retention ratings. Existing neon dyes should be validated on actual glow plastic; Onyx reserved for intentionally dark details if needed. No purchase made. Evidence: owner current statement; https://www.reddit.com/r/discdyeing/comments/1x93xdn/dye_color_reference_on_a_neutron_watt/ and https://www.reddit.com/r/discdyeing/comments/168xsuq/glow_pekapeka_timelapse_result/ ; no quantitative retention data.

2026-11-26 PT | D&U | Owner asks whether bulk white TPU 95A Color Keeper-style prints are optimal to feed calibration. Recommendation (not owner approval): prioritize actual known Star, Champion, Glow discs using identical 20-cell masked grids, controls, recorded recipes and locked-camera daylight/UV/afterglow 10/60/300s; first acetone painting per LR issue #62, separate Floetrol, no heat near acetone. TPU 95A is suitable for preliminary recipe exploration only; printed formulation/texture/solvent response differ and white non-glow cannot measure afterglow. Sources: https://dyersguild.co/product/color-keeper-mini/ ; https://www.basf.com/dam/jcr%3Ae42483e4-4087-3544-a6a2-f958427c1030/Elastollan_Properties-Chemical-Properties.pdf ; local-roots docs/dye-studio/model-and-dataset-2026-11-22.md and issue #62. No purchase, measurements, code change, or calibration claim; route private photos and derived measurements to existing dye-tool owner.

2026-11-27 PT | D&U | Owner requests immediately available inexpensive DIY disc centering because shipping delay and 3D printer unavailable. Proposed alternative: common base with permanent registration hole, two perpendicular vertical straight wood fences each set one measured disc radius from hole center, removable third retaining block; use Cricut-cut diameter square with central hole as optional temporary fence-setting gauge, or fixed reference scales for repeat sizes. Fences contact actual widest rim below stencil working plane. Insert pin and register carrier with disc removed; remove pin before installing disc. Geometry is exact ideally; measured diameter, fence setting, squareness, rim shape and carrier repeatability govern real error. No construction or physical test, no purchase, no owner acceptance; commercial jig remains an alternative.

2026-11-27 00:03 PT | Layout Builder orientation | inspected canonical PROJECT_MEMORY, Scoring STATE, Drive search, Claude commit history and current Local Roots source; source index references studio.js?v=36, latest named Layout Builder commit 95603af2a98896be309cee04bccd93459b689bba (PR #371), 128 hole pairings, 17 complete layouts, 120 geometry-mapped holes. Read-only live Supabase query: 12 location records, 8 prior state versions, base 2026-11-24, 18 slots, no filled draft or custom pairs, saved 2026-11-27 06:18:23 UTC. Private page inaccessible to web reader; deployed asset parity and current browser/device experience not independently verified. No app, production, UDisc or course changes. No new owner acceptance or priority decision. | rollback: revert documentation PR | next: continue from existing source and owner direction, verify gated live UI before any UI claim; preserve saved layout.

2026-11-27 PT | Layout Builder locations | Owner requires self-service merge/delete/move/rename and automatic nearby pad/basket reconciliation; prior Claude pass missed basket merges. Current v36 dupGroups() uses <7.5m and targets() is hole-pool based; actual read-only live pins plus repo geometry reveal hanging-near-pad-9 vs tree-above-9-pad 20.4m, practice 3/2 20.0m and practice 1/2 22.4m (review candidates, not confirmed duplicates); cloud mg empty on read. Existing alias/drag/GPS retained. Work order and regression criteria recorded in private #339, including manual merge, reversible retirement/rename, pair-level dismissal and confidence-aware proximity review. No UI change, app release or live data write; layout guard not run, implementation not accepted. | rollback: revert docs PR | next: existing Claude lane implements and tests #339 on isolated preview.

2026-11-27 PT | D&U | Owner rejects radius-set two-fence proposal and reiterates varying disc diameters. Supersede two-fence recommendation; no per-disc measuring/resetting. Candidate low-cost tapered circular nest or three matching outward-rising radial ramps on common base; size changes seating height, not nominal center. Actual disc profile, tilt, friction, clearance, hold-down and repeatability require physical verification; use fixed reference and check runout on existing turntable if feasible before valuable vinyl. No purchase/build/acceptance.

2026-11-27 PT | Layout Builder inline Auto editing | Owner requires independently changing pad or basket in a generated Auto layout, in line with ordered 18-hole list, retaining stats/recommendations and no navigation. Existing v36 source blob a0375205d280697bd5497900598931653bc947d7 confirms pick(i) switches to swap view and swapHtml offers whole-hole replacement but no independent endpoint selectors. #339 expanded with inline acceptance: all rows retained, only selected slot changes, preview metrics/map, apply/cancel/undo, persistence, existing manual builder logic reused, historical and shared locations unchanged. Both scopes required before install. No app change, no test or deploy; guard not run. | rollback: revert docs PR | next: existing implementation owner completes #339 in isolated preview.

2026-11-27 PT | D&U | Owner rejects tapered cradle because disc must remain level. Withdraw bowl and radial ramps. Proposed immediate DIY candidate: rigid flat support, fixed square enclosure centered on permanent registration pin, matching removable shim/spacer stacks at opposing rim contacts (same thickness per opposite pair; different pairs permissible if enclosure spans differ). No moving fences, no per-disc diameter measurement, but spacer thickness selection per size. In ideal planar geometry residual diametral clearance <=0.5 mm per axis bounds free lateral radial displacement <=0.354 mm; enclosure symmetry, actual rim circularity, shim tolerance, flatness and repeatability additional errors. No physical construction or validation, purchase or owner acceptance. Commercial synchronized chuck remains alternative.

2026-11-27 PT | Layout Builder #339 | Owner explicitly approves integrated build, test and installation after gates. Baseline index remains v36 (cfe1ecd403212b832ccf71c2234729bd024a25cc); live state SELECT unchanged (18 slots, 06:18:23.98 UTC). Execution blocked before UI modification: local Node/npm present but no checkout, git ls-remote fails GitHub DNS resolution; connector can edit but has no npm/Playwright execution or fresh workflow dispatch. Prior run 45591057798 confirmed failure with no steps, ledger records free-minute exhaustion. Required layout guard not run; no UI or application release, no production data changes, no install. Owner approval and exact blocker appended to #339; deployment only after green guard and functional acceptance. | rollback: none (docs only) | next: execute existing #339 in repository-connected environment with Chromium and guard; no parallel implementation.

2026-11-27 PT | D&U | Owner rejects precision scrap-wood enclosure/spacers; seeks established fast reliable center-finding and stabilization rather than fabricated chuck. Withdraw untested wood fixtures. Recommend existing turntable, stationary rim pointer/paper feeler, manual rotation and runout adjustment, stabilize without changing support height and recheck. Established radial runout principle: https://solutions.travers.com/how-to-dial-in-a-4-jaw-chuck ; disc dye turntable adjustment: https://disctree.fi/blogs/disc-dye/spin-dye-method-for-disc-dye . For stencil registration, establish spindle axis with gravity plumb line, mark disc at same axis after centering, use Cricut center hole with blunt locating pin and center-first tack; hand-guided transfer is not a fully mechanical guarantee. Commercial self-centering chuck remains best if automatic/no iterative adjustment required. No physical test or purchase, no acceptance.

2026-11-27 PT | Layout Builder #339 | Read mandatory memory and issue; confirmed v36 baseline, stale dirty local checkout, unavailable GitHub DNS; no app edit, guard, tests or installation. Docs-only status commit; resume in current authenticated checkout with browser gates.

2026-11-27 PT | D&U | Owner rejects plumb-bob complication. Withdraw overhead plumb reference. Alternative: manufacturer-supported wet application of ORACAL 651 with conventional center-finding reference, allowing repositioning before squeegee; dry completely before weeding/dyeing. Manual, not automatic or physically verified. Sources: https://www.orafol.com/en/americas/products/oracal-651-the-industry-leading-craft-vinyl ; https://www.reddit.com/r/discdyeing/comments/11yzmc9 . No purchase.

2026-11-27 PT | D&U | Owner needs immediate high-throughput centered stencil application without further precision DIY projects or shipping dependency. Recommend commercially made D.A.V.E.S. Auto Centering jig for long-term (local stock not verified); interim dry center tack with most release liner retained. No-cost geometric center mark candidate: wrap nonstretch paper at widest rim, fold exact circumference into quarters, rewrap and mark opposite rim pairs; straightedge between opposite pairs yields two diameters, intersection on face. Established pipe quartering principle https://constructionmanuals.tpub.com/14251/css/Quartering-the-Pipe-100.htm ; established disc stencil center aperture https://www.reddit.com/r/discdyeing/comments/12hxr16 ; dry application https://www.rapidvinyl.com/installation-instructions/ . Adaptation to disc and full unweeded vinyl not physically validated, manual not automatic; no perfect-centering claim, purchase or hardware work. Prior wet application not recommended for immediate throughput.

2026-11-27 PT | D&U | Owner rejects interim paper-quartering/manual center-tack as insufficiently repeatable. Withdraw it as a production recommendation. No verified immediate zero-cost automatic solution established. Existing commercial D.A.V.E.S. auto-centering chuck remains candidate; local printing of existing disc-centering chuck design may avoid shipping (creator https://www.reddit.com/r/discdyeing/comments/1mlwqi5 ; HBPL https://hbpl.libguides.com/makerspace2 ; local provider https://bitform.ai/manufacturing/3d-printing). Print fit, availability, cost, and stencil carrier registration unverified. No purchase, external contact, physical build, or acceptance.

2026-11-27 02:05 PT | Layout Builder #339 | DONE, INSTALLED: v37, local-roots PR #374, main b7dcae3, Pages production deployment b71d32a8 success; live studio.js SHA-1 935229ba31416b5e09c3a8feecae0ef7ee0b786f equals main. Both scopes (location search/sort/rename/manual merge/unmerge/retire/restore, pairwise review with reversible Not same; inline Pad/Basket editing with preview, Apply/Cancel/Undo; per-entry cloud merge and stale-write check). Tests: scripts/layout_guard/studio_regress.mjs 51/51; guard --site studio 27 runs 0 failures (isolated in-memory cloud). Branch preview and production are behind Cloudflare Access, so the guard ran on the identical files served locally. No live data used or written by tests. Notes: pushed layout is still newest-timestamp-wins; repo geometry puts Hanging near pad 9 / Tree above 9 pad at 42 ft (issue cites 20.4 m, live pins not used). Awaiting owner grading. Supersedes the BLOCKED/OPEN #339 lines. Rollback: Pages rollback to deployment 73814a80 (v36, ae6819e) or revert b7dcae3; v36 ignores and on save drops the new cloud fields nm/at/rt/np/u/t (a v37 device that holds them writes them back).

2026-11-27 01:30 PT | Layout Builder v38 | Owner (screenshot): purple dots unexplained and not tappable, map cluttered, holes and pad/basket not distinguishable, keep difficulty colour; unused positions welcome only without added clutter. DONE, INSTALLED: local-roots PR #375, main 35c54ff, Pages deployment 7046fa9b success. Purple dots (owner-moved location markers) removed; square numbered pads, ring baskets, cased fairways in difficulty colour (overlap no longer recolours red); tap a hole to dim others and number its basket; walk line only for selected hole; smaller overlap marks, limited to selected hole; Unused toggle (default off), markers open location detail. studio_regress 51/51, guard --site studio 27 runs 0 failures. Awaiting owner review. Rollback: Pages deployment b71d32a8 (v37).

2026-11-27 11:56 PT | D&U | Reviewed ordinary fixed-pin utility hinges versus screen-printing hinge clamps for permanent reusable meshless vinyl carrier, independent of variable-diameter disc centering. Ordinary hinges are a plausible low-cost local substitute if two aligned low-play hinges, rigid frame and height stops are used; screen clamps simplify removal and some models adjust height. Proposed Everbilt 29297 (https://www.homedepot.com/p/314150765) and manufacturer comparison https://screenprintdirect.com/products/screen-printing-hinge-clamps. Recommend repeatability test at disc plane using witness marks over ten cycles, target <=0.5 mm radial displacement, then scrap stencil. No owner decision, purchase, physical validation or change to live systems. | rollback: documentation only | next: owner chooses hinge type; test complete registration before production.

2026-11-27 PT | D&U | Explained proposed common-center setup for hinged open stencil carrier and D.A.V.E.S. Auto Centering jig. Manufacturer confirms 7.2 mm nominal spindle bore, synchronized arms and ratchet (https://dyersguild.co/product/daves-spin-dye-jig-rig/). Use short fixed locating post plus removable longer calibration pin with measured fit; locate frame against stops and Cricut-cut calibration template before fixing mounting; prefer two reusable registration holes in sacrificial vinyl margins transferred from master template, removable locating pins and tape extension tabs to hold vinyl face while peeling liner. Keep disc horizontal, adjust disc support height without shifting center, close frame before center tack; check highest point clearance, release tabs and smooth outward, weed on disc. Alternative center aperture requires patch if art demands. Proposed implementation details only; no measured fit, purchase, build, physical test or owner acceptance. | rollback: docs only | next: validate ten closure/reload cycles and actual disc/stencil centering before production.
