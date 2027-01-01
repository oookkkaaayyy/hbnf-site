D&U Edge Functions: good-work-daily-digest (v1), job-search-ingest-public (v1). D&U cron: job 14 good-work-daily-digest (*/5). D&U vault: good_work_digest_cron_secret. Resend: sender domain mail.goodworkgreatjob.com; keys Good Work SMTP and Good Work D&U. Site: goodworkgreatjob.com Site v53 (ChatGPT project), config VITE_SUPABASE_CONFIG points at D&U. HBNF: schema job_search_retired_20261128 (rollback data).
Opal backups /root/hbnf_{relay.sh,agent.lua,telemetry.lua,cartbridge.lua}.bak_20261128 (patched copies in Mac ~/local-roots/work/opal_patch/usage_20261128/). Cloudflare redirect rule "cart page to control" in zone hbnightflyers.com ruleset default. Layout Builder studio.js v40 (local-roots main 44fde46).


- Good Work existing Sites project appgprj_6b089e02a9f48191b46d5b0c4a314d4d. Production v52, commit a486fd84bcfab29d1ecb1ae8d7e686bd7511888f; canonical https://goodworkgreatjob.com, platform https://goodworkbecca.andrewzarnich.chatgpt.site. Supabase backend is D&U wtymjxscneufjlkkywyg; job-search-ingest-public v2 adds authenticated verify_posting (6.5-second VeritaHire timeout). Frontend Supabase config name: VITE_SUPABASE_CONFIG. Daily digest function and Auth/cron settings unchanged. Old Resend digest secrets remain on HBNF under explicit no-change boundary.
- 2026-12-14 responsive UI release records: Local Roots PR #502 merge `af13aed6b9d6642855f7c2b684bd06d4d107c9f4` and PR #503 merge `6a0557674ea9305a2eecbe57cac61c88d60b70e4`; source paths `app/src/styles.css`, `app/src/dye-studio.css`, and `app/src/audit-fixes.css`. Rollback/readback asset before propagation: `index-iV106hrC.css`.
# INVENTORY (where everything lives). No secrets here, only names and locations.
- 2026-12-14: `mc_v3/site/me.js` Quick Round tray map preview (`qrMapDraw`), factual course labels, and active-reference selector behavior; source commit `9f7b97a`; deployment/readback pending.
- 2026-12-14: `mc_v3/site/me.js` Quick Round alternate-tee selector query and active-only basket/map filtering; source commit `de94774`; hbnf-arcade Version `6b0e4435-0b0a-4fce-a82e-5d219cef312d`.
- 2026-12-14: `mc_v3/site/me.js` Quick Round tee labels matching Layout Builder (`Main N`, `Short N`); source commit `513a629`; hbnf-arcade Version `b505c1ad-b996-44f0-a80f-56cba37c8704`.
- 2026-12-14: `mc_v3/site/me.js` Quick Round complete ordered tee/active-basket selector lists; source commit `18d495c`; hbnf-arcade Version `b42e8f69-a8de-4667-ae22-4faa62e1bcbe`.
- 2026-12-14: `mc_v3/site/me.js` Quick Round Layout Builder custom-reference merge and mobile no-wrap pair layout; source commit `514568f`; hbnf-arcade Version `b96418c8-1889-4dde-b089-079b21fd75aa`.
- 2026-12-14: `PROJECT_MEMORY/handoffs/QUICK_ROUND_CLAUDE_HANDOFF_20261214.md` — authoritative Claude continuation document for the rejected duplicate/custom-reference and mobile-layout release; includes exact commits, version IDs, root-cause hypotheses, acceptance test, and rollback/release boundaries.

## Repos (GitHub owner oookkkaaayyy)
- local-roots (PUBLIC): LR, D&U, weather. App in /app. Prod localrootsdg.com on Cloudflare Pages project local-roots; branch previews https://<branch>.local-roots.pages.dev. Build: cd app && npm run build (runs tests). Dye Studio source app/dye-studio/src/ui.src.js built by node dye-studio/scripts/build.mjs into app/public/dyed-and-unattached/dye-studio/ui.js (commit the generated file). Public CSS app/src/skin.css. iOS 12 rules (no :is(), clamp(), aspect-ratio, flex gap, inset, WebP/AVIF) enforced by test; skin.css must not contain "serif:", Georgia, Palatino.
- PR flow (main protected; gh pr create fails): branch from fresh origin/main; gh api repos/oookkkaaayyy/local-roots/pulls -f title -f head -f base=main -f body; wait for checks (Cloudflare Pages, Domain tests and web build, Release evidence validator; Pages can fail transiently, retrigger with an empty commit); squash merge via gh api -X PUT .../pulls/N/merge -f merge_method=squash. GraphQL is blocked: use REST. Commits and PR bodies end with the attribution lines from the session.
- hbnf-site (PRIVATE): HBNF worker source snapshots, edge worker, this PROJECT_MEMORY folder. NEVER deploy it to the live worker (not in sync; deploy workflow is manual-only; see LIVE_SYNC_WARNING.md). worker/live/index.js is a STORED copy, not live truth. Live backup workflow writes branch live-backup daily.

## Cloudflare (account e3bc6b78f1104fa0c2a01245084594cf)
- Workers: hbnf (origin, official UDisc sync, cron every minute), hbnf-edge (front worker on hbnightflyers.com; EDITS and CSS injections), hbnf-oneoff, hbnf-round (remote one-off round page). Pages: local-roots.
## Supabase
- LR/D&U project wtymjxscneufjlkkywyg: tables lr_events, lr_sources (30), lr_review_queue, lr_recurring_series, gallery_items, du_* (recipes, generation, calibration, notify, push). Edge functions: du-stencil-gen (v8), du-notify, du-admin, du-dye-admin, du-health, lr-sync-hbnf, lr-integrity-watch, lr-launch-readiness, lr-submit-event, submit-intake and others. Events need provenance rows before publish.
- HBNF project phcpbvuqibyarpfrftgx: league_state id 1 (glow, skins, bagTags), tag tables, hbnf_oneoff_*, hbnf_udisc_glow_event_bindings, hbnf_league_daily_backup, cart schemas hbnf_internal and hbnf_cart_shadow. Cron: consistency (5 min), glow autoclose (5 min), stage-next (10 min), matrix-live-cycle (2 min, acts only in event mode with auto_live), daily backup, log cleanup. Edge functions include hbnf-cart-control, hbnf-cart-visual-status, hbnf-matrix-sync3, hbnf-matrix-control. Project is at its edge-function limit; live-function edits need Andrew's approval classification.
## Hardware and network
- Opal GL-SFT1200 192.168.77.1 (Wi-Fi HBNF-Cart; uplink prefers home Wi-Fi then HBNFHotspot); Mission Control http://192.168.77.1/mission-control-local/index.html; Elite 4D-EXMU Matrix 192.168.77.10 (WLED 16.0.1, custom firmware g28-g30, rollback g26/g28); SP803E UV and underglow 192.168.77.11. Wiring record in Drive (HBNF_CART_WIRING_RECORD_2026-11-15).
- Mac (Andrew): ~/local-roots/work (agent inbox/outbox, elite_618wl_prep/src_g27 firmware source and binaries, opal_patch). Mac agent started by double-clicking work/start_mac_agent.command.
## Drive (folder 16Q4tghInjYsWIveQruPzR0bTU_6KYZLu unless noted)
- COORDINATOR_STATE 11fjsP0MXXreQsiq5kgaXIX5cKjrbCyl4hlhg-DsnmwM; CLAUDE_HANDOFF_2026-11-15 131IvaDlonJah1oL0uJ26KEByd0gZ5PonR-gR4tZxuh8; HBNF_MASTER_INDEX 1FirOI2h69s23IQTPEYylCn_t8965ywpBVglnPYp9AOk; prompts file 18d5U1vevdkVEZbCGG1gMdV3EyIhOukwd; LR_DU_HBNF_BACKUP_2026-11-20 folder 1mwpVLEwUgku4aUdEMkxAJOQDZj_wmNeo (handoff doc 1PcnA02w0rFTsgAsjbEV_fzLVFi04pO9ERDPVZ_-aIzo); LR Public UI System v3 1v3xku-RxzQdXesvzcnbCjgCdGkGd8LgHbjO2jckG7c4.
## Gotchas
- Preview origins hit CORS on the stencil function; only production tests generation.
- Browser caches gallery images 4 h: use version query.
- iPad Safari rejects JSON content type cross-origin to devices; Mission Control sends text/plain.
- After flashing the Elite it may return in its own AP mode; re-enter HBNF-Cart Wi-Fi and static address.
- Do not fetch UDisc scorecard or CardCast pages; use event export only.
- Long chained shell commands get interrupted by Andrew; keep calls short.

## Enforcement artifacts (2026-11-21)
- hbnf-site/.claude/settings.json and stop-check.sh (Claude Code hooks); .github/pull_request_template.md; .github/workflows/auto-log.yml (writes AUTO_LOG.md to branch auto-log; trigger by pushing branch run-auto-log or workflow_dispatch).
- Mac ~/.codex/AGENTS.md (global Codex mandate); backup ~/.codex/AGENTS.md.before-project-memory-20261121.
- PROJECT_MEMORY/HISTORY_BACKFILL.md.

- Client instruction locations carrying the mandate: ChatGPT project settings (6 projects above), Claude.ai project HBNF Website, Mac ~/.codex/AGENTS.md, repo AGENTS.md/CLAUDE.md in hbnf-site and local-roots, Claude memory preferences.
- Cart config backups 2026-11-21 on Mac ~/local-roots/work: elite_cfg_live_before_ddp_restore_20261121.json, aux_cfg_live_20261121.json
- Matrix games g54: firmware elite_618wl_prep/src_g27/matrix_elite_g54_games_slim.bin; Opal page /mission-control-local/play/; sources ~/local-roots/work/matrix_tuning/games.
- 2026-11-21 cart firmware: running g56 (matrix_elite_g56_anim_slim.bin), rollbacks g55, g54, g53 in elite_618wl_prep/src_g27. Opal: Mission Control ux55 + lt55 + Arcade play/ deployed; backups in opal_patch/backup_*_20261121.
- Supabase HBNF: hbnf_buy_tag_v1, hbnf_ace_parity_check_v1 (cron hbnf-ace-parity-check).
- 2026-11-21 HBNF season page: local-roots app/public/hbnf-season/ (index.html, season.js, page.js), tests/hbnf-season.test.mjs, live https://localrootsdg.com/hbnf-season/.
- 2026-11-21 live hbnf worker snapshot: hbnf-site worker/hbnf-live-20261121/index.js.
- Supabase HBNF: hbnf_season_standings_v1(year).
- Opal: /www/mission-control-local/guest/index.html (guest hub), play/ (Arcade).

- mc_v3/site/{index.html,dash.js,dash.css,controls.js,cart.js,family.css,messages.html,arcade.*,play/,guest/}: Mission Control v61 (Opal /www/mission-control-local/); mc_v3/tests/: Playwright tests.
- mc_v3/site/{arcade.js,sheet.js,stats/,admin/}, mc_v3/firmware_g58/, mc_v3/sql/arcade_v62.sql: Mission Control v62 (Opal /www/mission-control-local/).
- (edge worker hbnf-edge embeds these; backup script hbnf-edge-prev)
- profile/{hbnf-profile.js,hbprofile.js,hbstats.js,hbdata.js,hbusers.js}: public-site player profile loader (tap names, picker, ?week= deep link). mc_v3/site/stats/hbprofile.js,hbusers.js: same module for Mission Control. mc_v3/firmware_g59/, mc_v3/sql/practice_migration.sql.

## Session handoff 2026-11-22 (Drive folder 16Q4tghInjYsWIveQruPzR0bTU_6KYZLu)
- SESSION_HANDOFF_2026-11-22_ARCADE_PROFILES_SITE.md (canonical, file id 1jDb44WxnPvqC_Y_f86B9ehE3rXRWS5bf): full map, runbooks (Opal deploy, hbnf-edge deploy/rollback, Supabase via Chrome, repo flow), decisions, known issues, pending.
- hbnf_session_2026-11-22_bundle.tgz (file id 1GGEp8JkvoSGQbE4vG0HBq4FZOtvr_aWX): mc_v3 (site, tests, firmware g58/g59, sql), profile/, PROJECT_MEMORY snapshot, tools/ (audit + username pipeline), screenshots/. Placeholder RSEC only.
- Older Doc copy (id 1KzU24kBNyMBO_zfNSnelQy4E5eUY4S7wERCRX_8hnkk) lacks the Secrets section; use the .md.
- Cloudflare worker backups: hbnf-edge-prev (original), hbnf-edge-prev2 (before desktop CSS polish).

## E1 audit additions (2026-11-22)
- du-stencil-gen v10 source: local-roots supabase/functions/du-stencil-gen/index.ts (previously live-only). Table du_stencil_gen_log has cost_usd. Admin Spend tab: app/src/components/DuSpendPanel.tsx; tests/du-spend-regressions.test.ts. Visitor spend cap constant MONTH_USD_CAP=10 in the function.
- HBNF name aliases live in league_state.state_json.glow.playerAliases (DB), not in profile/ files; edit with a single jsonb_set update and verify with hbnf_season_standings_v1.
- HBNF migration revoke_anon_arcade_internal_helpers (2026-11-22). Anon-callable SECURITY DEFINER list and counts: LEDGER section 0.
- Axe audit pattern: Playwright (python, chromium) + axe-core 4.10.2 injected, tags wcag2a wcag2aa wcag21a wcag21aa wcag22aa best-practice, run against production routes; not stored in repo.
- Cloudflare worker inventory (19); rollback copy hbnf-edge-prev9 (older prev copies deleted 2026-12-04).

- LR edge function lr-coverage-watch (verify_jwt false, vault secret local_roots_coverage_sync_secret, cron coverage-watch daily 11:41 UTC); table lr_coverage_watch; RPC lr_public_event_completeness; trigger lr_event_publish_completeness_gate_trg; cron completeness-gap-watch and duplicate-watch; lr-integrity-watch v15 (rollback v14).

- Dye preview render changelog: hbnf-disc-dye-preview docs/changelog (before/after PNGs)
- Dye datasets: local-roots app/dye-studio/research/dataset/ (derived numbers only); eval script app/dye-studio/scripts/eval_dataset.mjs
- D&U physical supplies (owner-confirmed 2026-11-22): Tandy refillable dye pens on hand; precise models/quantity not stated. Relevant manufacturer pages: SKU 2098-04 fine-tip set and SKU 2098-07 0.7 mm five-pack.

- mc_v3/firmware_g60/: hbnf_structure.h (beat tracker, BeatStage, MusicReader), usermod_g60.cpp (g61 usermod), hbnf_games.h (games rebuilt), patch_g60.py and games_patch.py (how they derive from g59/g58). Mac build: ~/g28_build/W, env hbnf_elite_slim2, scripts agent/mac_done/105x. Native Mac runner: write .sh to work/agent/mac_inbox, read mac_outbox. Mac joins the cart Wi-Fi with networksetup -setairportnetwork en0 HBNF-Cart (reports an error but joins). Also hbnf_subjects.h (g64 subject engine).

## Layout guard (2026-11-23)
- scripts/layout_guard/{guard.mjs,checks.js,server.mjs,sites.mjs,viewports.mjs,apply_defenses.mjs,hbnf_defenses.css,mocks/,fixtures/,README.md}; mc_v3/deploy_gate.sh; .github/workflows/layout-guard.yml; Mac scripts work/agent/mac_inbox/1800-1802; backups work/_mc/opal_backup_pre_v68*.tgz. MC v73: mc_v3/deploy/{site73.tgz,site73.sha256,1830_deploy73.sh,1831_rollback_v73.sh}; mc_v3/site/fit.js (label fit).
- Agent context and records (2026-12-15): scripts/ctx.mjs (lane packs: show, build, find, verify, measure), PROJECT_MEMORY/context/lanes.json (lane section choices and required owner text), PROJECT_MEMORY/continue/ (one continuation record per lane), scripts/pm.mjs (SESSION_LOG line, record status), scripts/preflight.mjs (`npm run preflight`), .github/workflows/context-packs.yml (publishes packs to branch `context-packs`). `node scripts/ctx.mjs check` (freshness only: exit 0 current, 1 behind origin/main, 3 not verifiable).
- Zero-AI shipping (2026-12-21): scripts/ship.mjs (one-command gate, push, PR, wait, squash merge for any repo); `automerge` job in .github/workflows/memory-check.yml (PR description line `Automerge: yes`); scripts/ctx.mjs clips an over-budget pack itself.
- hbnf-arcade deploy (2026-12-15): scripts/deploy/arcade.sh (prerequisites, syntax, bundle, scoped layout guard, wrangler dry run; `--production` adds rollback capture, deploy, readback, receipt), mc_v3/games/wrangler.arcade.jsonc (dedicated config; root wrangler.jsonc is hbnf-repo-staging). Logs and receipts in gitignored `.deploy/`.
- hbnf-oneoff worker source notes: worker/hbnf-oneoff/README.md (scorecard support, rollback version).

## Matrix audio replay harness (2026-11-24)
- ~/local-roots/work/matrix_tuning/g75/: run_cap.py (feed .fbin at real hop over UDP 21400, pin kernels, capture websocket), score.py (lag, rho, onset F1, black, stillness, lum, pace), lib/ (ar.py, gen.py corpus generator), corpus/ (house, hiphop, rock, edm, ambient, vocal at 0 dB plus house level variants), runs/ (base2*, g76*, g77*), quiet/ (quiet-room captures), source snapshots usermod_hbnf_foundation_v1.g75a/g75b/g76/g77 and build logs.
- Firmware binaries ~/local-roots/work/elite_618wl_prep/src_g27/matrix_elite_g75a/g75b/g76/g76b/g77_candidate.bin (g75a sha ad016f1a..., g75b sha 305e62fe..., g76 sha ee3c86d5...). Build: ~/g28_build/W, env hbnf_elite_slim2, usermod hbnf_foundation_v1 (g77 patch backups *.pre_g76).
- Watchdog ~/local-roots/work/watchdog/watchdog.py with watchdog_YYYYMMDD.csv and watchdog_incidents.log.
- Opal patch files ~/local-roots/work/opal_patch/ (netwatch_orig_20261124.sh, netwatch_g78.sh, keys/opal_id).

- HBNF geometry capture (2026-11-24): PROJECT_MEMORY/course_geometry/points_partial.csv and adjacent README/CSV summary. 103 UDisc Advanced coordinate records (96 main-hole-list entries and 7 Glo targets); EPQS elevations and graph/matrices refreshed for the 103 records plus Goldenwest start. Practice 2 (tall) now has exact coordinate precision and refreshed EPQS elevation. Remaining Glo coordinates are being captured read-only; UDisc overview totals remain unreconciled.

- HBNF geometry capture memory closeout (2026-11-24): historical 90-record snapshot and PR #201 closeout; later main-hole completion, route refresh, and Andrew's renewed authorization to capture Glo supersede the former deferral.


## HBNF course geometry planner (2026-11-24)
- `PROJECT_MEMORY/course_geometry/points_partial.csv` and `huntington-beach-central-park-partial.csv.md`: 90 partial UDisc point records with source coordinates and EPQS elevation.
- `walking_graph.json`, `walking_distance_matrix.json`, `walking_time_matrix.json`: dated provisional OSM network; only allowed start is Goldenwest course-side shop lot OSM 187489243.
- `site_features.json`, `site_proximity.json`: OSM feature snapshot and point proximity diagnostics; not field verified.
- `throw_candidates.json`: same-feature geometric pairs, not playable-eligibility assertions.
- `route_optimizer.py`, `planner_architecture.md`, `README.md`: deterministic heuristic route tool and planner design/caveats.
- Reference format only: current 11/17/26 light guide Doc `1bVD5G_XKRNZmFWJL3R1StvDIH-O6bT31bQCykyhmH9o`; inspected read-only, unchanged.

- HBNF geometry planner merged 2026-11-24 via PR #205 (merge 3691d0e1fb9acea1bb3975132a63a7fd279fab87); rollback is revert PR #205. Superseded conflicting PR #204 closed.

- `PROJECT_MEMORY/course_geometry/city_reference_notes.md`: dated interpretation and limitations of two official City of Huntington Beach course/aerial map references.

- Official City context and PROJECT_MEMORY wording correction merged 2026-11-24 via PR #208 (merge 1ac4981169cbd93bc50f3471de50afc1c3026cbb); rollback is revert PR #208.
- Matrix firmware builds (Mac, ~/local-roots/work/elite_618wl_prep/src_g27): matrix_elite_g79c (rollback, sha 94fc5b7457e6), g80a..h, g81a..e candidates; live is g81e (same size as g81d). Source and patches: ~/local-roots/work/matrix_tuning/g75/g80_src (usermod_hbnf_foundation_v1.cpp, hbnf_structure.h, ANIMartRIX.h, patch1..6.py). Latency scripts: matrix_tuning/g75/lat3.py, lat4.py. Build tree: build VM $HOME/b/W2 (not durable).


## HBNF course geometry additions (2026-11-24)
- `hbnf-site/PROJECT_MEMORY/course_geometry/points_partial.csv`: 103 UDisc point records (96 main entries, 7 previously saved Glo targets); all 103 have EPQS elevation and are in refreshed route graph/matrices. Practice 2 (tall) was refined to exact Advanced coordinate precision in this Glo capture pass. Andrew-provided 14Tall coordinate is present. Remaining Glo items are authorized for direct read-only capture.


## HBNF geometry refresh (2026-11-24)
- `hbnf-site/PROJECT_MEMORY/course_geometry/points_partial.csv`: 103 point records; 13 newly captured main-hole entries now include USGS EPQS elevations.
- `hbnf-site/PROJECT_MEMORY/course_geometry/walking_graph.json`, `walking_distance_matrix.json`, and `walking_time_matrix.json`: refreshed for all 103 points plus Goldenwest start; newly added point connectors are provisional. See course_geometry/README.md.

## HBNF provisional layout (2026-11-24)
- `PROJECT_MEMORY/course_geometry/provisional_18_hole_layout_2026-11-24.md`: provisional main-course 18-hole geometric recommendation and geographic order, displayed in feet; source candidates retain meters. Pair eligibility, obstacles, and actual walking continuity remain unverified.

## HBNF Glo layout and light guide (2026-11-24)
- `PROJECT_MEMORY/course_geometry/optimized_glo_layout_2026-11-24.md`: Andrew's exact 18-hole Glo order, superseding the previous proposed order; target variants/distances not named in his request are flagged for UDisc confirmation.
- `PROJECT_MEMORY/course_geometry/optimized_glo_light_guide_2026-11-24.md`: one-person 28-position checkbox list and two-person no-duplicate split; routing is organized by hole sequence, not a measured shortest-walk route.
- Google Doc `11/24/26 Glo Light Placement Guide`, ID `17WZTszIwtapUpR9METI9y2Mv7lGoShgEFpDFbuPmNrE`; copy of owner-edited `11.17.26 Glow Light Placement Guide (1 Person)`, ID `1bVD5G_XKRNZmFWJL3R1StvDIH-O6bT31bQCykyhmH9o`. Preserves the two-tab table template; original remains unchanged. Earlier plain-text draft copy was trashed.

- HBNF social media protocol: `PROJECT_MEMORY/social_media/HBNF_SOCIAL_POST_FRAMEWORK.md` (reference-first gates, concise copy, used-reference starter index; created on branch social-media-framework-20261124).
- `PROJECT_MEMORY/course_geometry/points_partial.csv`: Practice 4 (memorial) refined from UDisc Advanced to 33.6982482, -118.0066195; EPQS elevation refreshed to 12.448874474 m. Graph point p86 updated; remaining Glo coordinate capture is open due to intermittent stale/blank UDisc panels.

- Glo screenshot coordinates (2026-11-24; PR #217 merged as 6e26cab): course_geometry/points_partial.csv now has 107 point rows, including four new target rows, refined Hanging by 9, and new Hanging by 15 with a provisional UDisc ID. EPQS elevations and walking graph/matrices are refreshed. Exploratory candidate review/scoring are in layout_candidate_review.md, layout_candidates_partial.json, and layout_scoring_model.md. Fourteen Glo tees remain outstanding.
- `PROJECT_MEMORY/course_geometry/layout_candidate_review.md`: 18-hole feature-group exploratory representative shortlist; each pairing explicitly unverified.
- `PROJECT_MEMORY/course_geometry/layout_candidates_partial.json`: 122 tee-target geometric candidates from captured point coordinates plus transition metrics.
- `PROJECT_MEMORY/course_geometry/layout_scoring_model.md`: provisional ranking criteria with UDisc pairing and safety hard gates.
- Updated geometry assets: points_partial.csv (107 points), walking_graph.json (725 nodes/730 edges), walking_distance_matrix.json and walking_time_matrix.json (108 points including Goldenwest start).

- UDisc Layout Manager layout ID 150408: HB Glow Dubs 11.24.26 Events, Nov 24–25; current round-specific state and owner layout details recorded in LEDGER and SESSION_LOG. Rollback: restore hole 8 tee to 17 Main and note to “8. 17 to 8”.


## HBNF planner safeguards (2026-11-24)
- `PROJECT_MEMORY/course_geometry/LAYOUT_PLANNING_PROTOCOL.md`: design mission, evidence layers, optimization workflow, acceptance rules, and known limits.
- `layout_planner.py`, `light_guide_optimizer.py`, `layout_record.schema.json`: evidence-gated whole-round suggestions, audits, light-task derivation, and one/two-person route helpers.
- `test_layout_planner.py`, `layout_regressions.json`: repeatable regression suite and named known failure classes; 14 local cases passed.
- `.github/workflows/course-layout-regressions.yml`: runs those checks on relevant PRs and pushes. Rollback is revert of the planner-hardening commit.

- AKS Canonical Registry record `AKS-REC-000121` documents HBNF layout design and light-guide safeguards; GitHub Actions verification run `45561759053` passed for commit `384cb054e946a46ed2d3179bec8fe9d6ee6164f7`.

## Glow data (2026-11-24)
- data/glow/stats/hole_log.json, data/glow/stats/layout_guides_ingested.json (Claude). data/glow/geometry (ChatGPT, pending).
- Matrix firmware source: Mac work/matrix_tuning/g75/g80_src/usermod_hbnf_foundation_v1.cpp (g84d); bins in work/elite_618wl_prep/src_g27. MC dash v75: work/_mc/v75.
- Supabase: hbnf_matrix_feed_v2 (TAGS block), hbnf_cart_upsert_observed (40 s throttle).


## Safari Hole Repository (2026-11-25)
- data/glow/CONTRACT.md; data/glow/stats/{layouts,scores,hole_encyclopedia,hole_log_public}.json; scripts/glow/{hole_ids,build_hole_stats}.py; tests/test_hole_stats.py; .github/workflows/glow-stats.yml; holes/ (page source). Live mirror: local-roots app/public/hbnf-holes/. Codex prompt: PROJECT_MEMORY/handoffs/CODEX_geometry_ingestion_prompt.md.

- scripts/glow/refresh.py, .github/workflows/glow-refresh.yml: regenerate and mirror hole outputs from stored scores (no Supabase).

- scripts/glow/layout_grade.py, data/glow/stats/layout_grades.json: layout grader (Layout Studio core).

- Layout Studio: local-roots app/public/hbnf-holes/studio/ (index.html, studio.js), URL /hbnf-holes/studio/. Reads hole_encyclopedia.json.

- studio geometry: scripts/glow/build_studio_geo.py, data/glow/stats/studio_geo.json (mirror local-roots studio/geo.json, behind Access).
- Supabase table public.hbnf_studio_pins (id, kind, lat, lon, note, updated_at): Studio pins and marks. Pull with scripts/glow/pull_pins.py.
- Supabase tables public.hbnf_studio_state (id layout-builder: layout, draft, custom pad/basket combos) and hbnf_studio_state_log (prior versions kept by trigger). Written by the Layout Builder client.
- 2026-11-26 Supabase: table hbnf_player_round_scores; functions hbnf_ingest_round_v1(text), hbnf_ingest_pending_rounds_v1(); cron hbnf-ingest-rounds-catchup (0 5,6 * * 3). Repo: data/glow/player_aliases.json, scripts/glow/apply_names.py. local-roots: app/public/hbnf-holes/shell.css.

- mc_v3/site now mirrors Opal /mission-control-local/ (excluding admin/index.html) as of 2026-11-26.
- 2026-11-26: mc_v3/deploy/deploy.sh <ver> (Mac to Opal; marker /root/mc_repo_sha on Opal; backups ~/local-roots/work/_mc/opal_backup_pre_v<ver>.tgz); scripts/mc/drift_check.sh [ref].
- 2026-11-26: only ~/local-roots needs connecting for Opal deploys; the device shell reaches the Opal over SSH (copy the key to /tmp, chmod 600). Without an hbnf-site checkout there, ship mc_v3 via ~/local-roots/work/_mc/mc_v96_deploy.tgz style bundle.

- D&U proposed mechanical stencil applicator v1: `PROJECT_MEMORY/du_stencil_jig_v1.md` (dimensions, loading process, acceptance test; unbuilt).

- D&U physical inventory recovered from owner history 2026-11-26 (not a fresh stock count): six PCAD neon colors and Onyx; iDye Poly Blue/Crimson; UV Blast Blaze Orange/Red/Green/Clear; Bait Plastics UV powder; Cricut Explore 4, Oracal 651, stencil vinyl, transfer tape, mats, Tandy refillable pens, glass mixing jars, pipettes, record player, three-disc heating frame/lamps, RockSeed laser, acetone, Floetrol, silicone oil, shaving cream, pie tins, toothpicks, Magic Erasers. Owner reports existing 3D-printed spin dye jig, believed Dyer's Guild Classic (not confirmed model), 2026-11-27; newer D.A.V.E.S. Auto Centering purchase not confirmed; owner confirms Amazon screen-printing hinge clamps ordered 2026-11-27, exact model and delivery not reported.
- Layout Builder location reconciliation work order: private hbnf-site issue #339 (https://github.com/oookkkaaayyy/hbnf-site/issues/339); source baseline v36, no new runtime files.
- 2026-11-27: Layout Builder v37 live (local-roots b7dcae3). Tests: scripts/layout_guard/studio_regress.mjs and `guard.mjs --site studio` (mocks/studio.mjs, local-roots checkout beside hbnf-site, STUDIO_ROOT override). localrootsdg.com, local-roots.pages.dev and branch previews require Cloudflare Access.
- hbnf-edge Worker: /glowmap.js now returns the Leaflet map loader (old gzipped SVG glowmap retained in code as fallback path, unreachable); /profile/hbstats.js patched for timeout and cache.

- 2026-11-29 Good Work D&U cutover package: Site source repo `https://git.chatgpt-team.site/0b3205bf-4c01-4223-9c8c-3d8aa1140c69/appgprj_6b089e02a9f48191b46d5b0c4a314d4d.git`, branch main, prepared commit f3f65a43a350d7fbb2d5695416cb00242d2450d4; local checkout `/Users/andrew/.codex/.chatgpt-projects/g-p-6aa4656e6420819185a9a4110f030be6/becca-site`; config name `VITE_SUPABASE_CONFIG`; function `supabase/functions/good-work-daily-digest/index.ts`; release/Auth/deployment handoff `docs/good-work-supabase-cutover.md`. Drive folder 1kEsNo7YYOWNVab2lnauHoY6XtYfmIqaL; archive 1kO4dM65fqvXw0FC5oIUE3n4_-hcyzUNM; handoff 18axro4rtupnK4yi8JOBD2iaNo97gJywD; function 1Pxp-4-IF_pSG28WEZ8e62SJCekFEng2S. No secret values stored.
- 2026-11-29 Good Work release: Site v53 deployment appgdep_6b0b9e07d054819198605299d2d6d951; saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_f8526b7288108191a4f5e9e168c1fad7; source commit 1c5ae49a929778e5e68f14f7f3c6edbbef03cc7e. Build config is VITE_SUPABASE_CONFIG. Artifact was temporary at /tmp/goodwork-release-v53.tar.gz. No new secret names or backend objects.


- 2026-11-28 Good Work current release: Site v59 at https://goodworkgreatjob.com; source commit ee209f891e5d5012fd33f364f8c31085fdc65b8e; saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_147e8b885b54819190f0f406cd1b20d5; deployment appgdep_6b0bb812c6888191b2a388d226d972c4; rollback saved version v57 appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_b30fc448f29c81918b14290c60fcba9c. Build guard: becca-site/scripts/check-supabase-build-config.mjs. Private product STATE: Drive doc STATE_Good_Work, ID 1VZ5R9sNVUtRZ5jWvj2w6LHvdhe54nKeQUXPU4TvtdP0 in AKS_OPERATING_MODEL. No secret values recorded.

2026-11-28 22:09 PT | Good Work release artifacts | Site v60 saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_64124d3f7938819199959f59cb0c681d; deployment appgdep_6b0bc0dc0c2481919dea12a5dd58ccb2; source 1298ac58bf3bbca8066646eeb641fa85e3ad69cc. Frontend files: becca-site/posting-verifier.js and posting-verifier.test.js; updated becca-site/src.jsx and style.css. Config key name VITE_SUPABASE_CONFIG unchanged; no credential or secret values recorded. Rollback target v59 saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_147e8b885b54819190f0f406cd1b20d5.


2026-11-28 PT | Good Work Site v62 | production `https://goodworkgreatjob.com`; source commit `e441cec38c46849c86f44b58f585363675829145`; saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_7defc30429d08191a6dd0d4e7458c5fd`; deployment `appgdep_6b0bcbce89088191bcc2f9eb5be0df37`; rollback saved version v61 `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_c54c157487b88191813209d2804ce92e`. Modified `becca-site/src.jsx`; new shared frontend helper `useDialogKeys` for dialog focus, keyboard boundaries, and Escape. Updated location lookup disclosure and lookup errors. No schema, RPC, Edge Function, key, or secret added. Build configuration remains the single `VITE_SUPABASE_CONFIG` value pointing to D&U; do not record its publishable key.

- Good Work Site v64 at https://goodworkgreatjob.com: saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_2015701ccf9081919967123bb4076775`, deployment `appgdep_6b0bd464850c81919c4097f5f0abe9db`, UI source `30c44efa81ebb83ac43190eedc406ec1a8597c54`; rollback v62 saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_7defc30429d08191a6dd0d4e7458c5fd`.
- Good Work mobile navigation and selector corrections: `becca-site/style.css`; 390px phone and 1440px desktop rendered review.
- D&U `good-work-daily-digest` Edge Function v6, verify_jwt false; source `becca-site/supabase/functions/good-work-daily-digest/index.ts` and `search-budget.js`; shared free-provider search budget helper tested by `becca-site/daily-search-budget.test.js`. Prior v5 source remains available at Site source commit `30c44ef`.
- D&U migration `good_work_revoke_unused_email_readiness_rpc` revokes authenticated execute on unused `public.good_work_daily_email_delivery_ready()`; source `becca-site/supabase/migrations/20261128123000_good_work_revoke_unused_email_readiness_rpc.sql`. Rollback: grant execute to authenticated. No secret value changed or recorded.

- Good Work Site v67, source b767a2aaf61a4f29d4ff76b1e592439c52ef070f, deployment appgdep_6b0be6e1ed5c8191a002b40e1a2ff70e; rollback v66. Source `/becca-site`; backend project wtymjxscneufjlkkywyg. Migration `becca-site/supabase/migrations/20261129090039_good_work_reuse_staged_profile_invite.sql`, applied to D&U, source commit b8b0905c12ca9e28fa239a32d984c372497524e0. No secret values recorded.

- Good Work Site v67, source b767a2aaf61a4f29d4ff76b1e592439c52ef070f, deployment appgdep_6b0be6e1ed5c8191a002b40e1a2ff70e; rollback v66. Source checkout `/becca-site`; backend D&U project wtymjxscneufjlkkywyg. Migration `becca-site/supabase/migrations/20261129090039_good_work_reuse_staged_profile_invite.sql`, D&U applied, source commit b8b0905c12ca9e28fa239a32d984c372497524e0. No secret values.

- Good Work corrective D&U migration `good_work_fix_invite_email_regex`: `becca-site/supabase/migrations/20261129091818_good_work_fix_invite_email_regex.sql`, source commit `8418ced6d9ad58c58641b01ad3045275cef22f51`. No secret values.

- Good Work invite validator regression test `becca-site/invite-migration.test.js`, pushed in commit `d109c4cc99bebffb7639cf489d3b830820bec5db`.

- Good Work migration source filenames now match D&U applied versions `20261129090039` and `20261129091818`; invite email validator test path updated. Source commit `45a1bdd4a4bf789ea31f134910c195de52042679`.
- Good Work current release (2026-11-29): Site v70 at https://goodworkgreatjob.com, source commit 5ae759ea29687348e25d7ec941a9685d4521d622, deployment appgdep_6b0c93e793f48191ae55482c1a410411; rollback v68 appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_37299ba130cc8191aa8a88a15acde214. Supabase D&U wtymjxscneufjlkkywyg Edge Function job-search-ingest-public ACTIVE v4, verify_jwt=true. Site build config remains VITE_SUPABASE_CONFIG. Owner dashboard mobile/desktop interaction review still unverified; no Good Work profile data or email changed.

Good Work Site v76 (2026-11-29): https://goodworkgreatjob.com; commit 1426d6a697a8325c70bd8083a7c61a757307f03d; deployment appgdep_6b0cb9b1b9a481919b5903ebbf561720. Frontend files: profile-normalization.js, resume-text.js, resume-import.js, content-engine.js, src.jsx; tests: profile-normalization.test.js, resume-import.test.js. D&U remains wtymjxscneufjlkkywyg. No secrets recorded.
- Good Work Site v81 (2026-11-29): https://goodworkgreatjob.com, source commit 1dc3d2e6927773257982037f42ce835b403acf71, deployment appgdep_6b0ccd71b1d88191b2c08f64e55ab6c4; rollback v79 appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_e0f7f67858208191b3fa053442c0dbd0. D&U project wtymjxscneufjlkkywyg only. New/updated source: scripts/check-supabase-build-config.mjs, content-engine.js, content-engine.test.js, profile-normalization.js, profile-normalization.test.js, src.jsx; migration supabase/migrations/20261130005015_gw_skip_self_service_for_invited_profiles.sql applied to D&U; rollback source supabase/rollback/20261130005015_good_work_attach_self_service_profile_before.sql. Build input name remains VITE_SUPABASE_CONFIG; no publishable key value stored here. No emails or user data changes.

- 2026-11-29 Local Roots deploy and D&U CSS facts: merging to local-roots main auto-deploys through Cloudflare Pages (check "Cloudflare Pages" on the PR); no separate gate. Dye Studio branches use prefix dye-studio/ (triggers the candidate archive check). Dye Studio page CSS: app/src/dye-studio.css and app/src/skin.css (phone rules at max-width 700px). app/dye-studio/src/ui.css is NOT part of the build (dead). Verify live by fetching the /assets/index-*.css named in the page HTML. Mobile check: Playwright chromium viewport 430x790, is_mobile, bounding box of button[data-act=discphoto].

- 2026-11-29 PT | D&U stencil station | Record player with rear wood block, installed screen-print hinges, clamped particle-board carrier with approximate spindle access hole. Owner report in alignment conversation.

- Good Work Site icons: `becca-site/public/favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` (180x180), `icon-192.png`, `icon-512.png`, and `icon-maskable-512.png`; install metadata in `becca-site/index.html` and `becca-site/public/site.webmanifest`. Site v82 source commit `03164d18e8d0d883937459e09c8c8ca22dc40268`.

- Good Work first-use experience: `becca-site/src.jsx` handles onboarding for provisional profiles and the Home résumé-upload next step. Production Site v83 source `7c3430c0417baddb388c0e98206305e1d5f89fea`.

- Good Work Site v84 job-search UX is in `becca-site/src.jsx` and `becca-site/style.css`: shared exclusion notice removed; Home search routes to results with search progress/completion feedback. Source commit `d1bfb0f4b169e8f8ca2fd4a394dd66400dff29e4`.
- 2026-11-29 Cloudflare worker hbnf-positions (workers.dev subdomain azworker), KV hbnf-positions id 1ad6af672f824a6ebc0c2408924bb279, cron */15, endpoints / /log POST /run; seed from localrootsdg.com/hbnf-holes/studio/positions.json

- 2026-11-30 Matrix g122: mc_v3/firmware_g122/ (layer analysis, model, stage, usermod, AR patch, platformio_override, tools fl.sh/sw.sh/swm.sh/oplay.lua/replay.py, Opal guard copy). Mac work/g102_s57 fw_g122..g122g.bin; work/layers (rec, tmp, tools, src_g122*.tgz). Opal /root/hbnf_matrix_guard.sh (503 restart, backup .pre_g122), /tmp/fl.sh, /tmp/sw.sh, /tmp/swm.sh (tmp is lost on Opal reboot; copies in repo). Cart test switches: HBNF lay (stage), ldbg (1 skip FFT, 2 skip analysis), rfake, pin; state HBNF.audio.lay.pu = analysis microseconds per second.

- Mac work/layers: src_g123/124/125.tgz, fw_g123/124/125.bin (live g125); tools/fl.sh needs /tmp/ar.json (squelch 5) on Opal.

## 2026-11-30 Matrix firmware g132 to g159 (Mac ~/local-roots/work/layers; verified by md5sum 2026-11-30 20:40 PT)
- Live: g159. Rollback: g158. g152 has no binary; extra bins fw_g150b.bin, fw_g156c.bin.
- Sources: src_g132..g151, g153..g155.tgz (g132-g147 are full trees, g148+ are changed files); g157.cpp, g157_layers.h, g158_layers.h, g159.cpp, g159_layers.h; repo mc_v3/firmware_g159/ (build recipe in README).
- g132-g146 layer intensity and governor work; g147 rejected; g148-g155 aspects design and frame read-out (frm); g156-g157 taps tw/tq; g158 overlay gain clamp; g159 frame-rate fix. Details: notes/MATRIX_LAYERS_G13*, LEDGER, SESSION_LOG.
- Flash: Mac runner job (work/agent/mac_inbox) copies layers/tools to Opal /tmp and runs fl.sh; ssh key work/opal_patch/keys/opal_id copied to /tmp/oid. Capture and analysis: layers/g158chk/ (cap.jsonl, an.py).
- Mac Spotify desktop app is scriptable (osascript play, set player position, pause); output device Multi-Output.

| fw | md5 | bytes |
|---|---|---|
| g132 | f2c2171a08d29c06bd5d4906b7df4f03 | 1430384 |
| g133 | ce274218824c47166ae08c976356b73e | 1430320 |
| g134 | 4d359d6c9ced756b8d41d49b64ec75b4 | 1431904 |
| g135 | a33ad1dcc4eccdaf3d63ccd15f107262 | 1432560 |
| g136 | 67945f4fbb2c8b0f75ec98cb4135f595 | 1432496 |
| g137 | 451efb24403bbfb6339baef58af1919d | 1435168 |
| g138 | 9f1b38413a8cdaa54283a281e991aff5 | 1435104 |
| g139 | 123c2963a364d2a0eef5c61e4f7d6bb9 | 1435392 |
| g140 | 1677a2797da94521612c1ca2c1ce7326 | 1435472 |
| g141 | ba90044d1e58a6e4e5e867c6e49347e2 | 1435968 |
| g142 | 0674a9e55741f871e33ca04fa18f11d7 | 1436208 |
| g143 | 5540c0f1e4d2e75a04eb7b9563c3cfa7 | 1436224 |
| g144 | 689f889b395df9638f4d58ea640362c7 | 1437232 |
| g145 | b9487f2947612cb20288b16648e76697 | 1437552 |
| g146 | a62be77f4904dd667e48884bb3850fb9 | 1437648 |
| g147 | 7c9745f4a71379aad6e784fb9073cb1b | 1438432 |
| g148 | db64a616aebd9698fd9cb7183ea7b41a | 1437264 |
| g149 | 8aff33542b4a47cee70b4963dc7bec39 | 1437472 |
| g150 | f02bef8bd045c93a9b879226fb11a876 | 1437600 |
| g151 | 20520e8f72a89e2ab2ff1243fbfacda7 | 1437632 |
| g153 | 77b08ad0bde703de14f3b0a834d54992 | 1437680 |
| g154 | afa0bb9f36308b1027a6b922c255576c | 1438096 |
| g155 | 6477e546cfeba6d293b8b6aabbfc561d | 1438320 |
| g156 | 259854075c7302d6bc062b4f82b7bd19 | 1438512 |
| g157 | 30f98e2b086e5a6befba47b72cabd6ba | 1438560 |
| g158 | ec579fc47c3a8b38d2fd6befaf33cda4 | 1438624 |
| g159 | 7b61e4995f6e5066f76a0d4c54c856c4 | 1439152 |
- 2026-11-30: mc_v3/publish.sh replaces mc_v3/deploy/deploy.sh and remote/relay_sync.sh (run on Mac via agent/mac_inbox; Opal backups ~/local-roots/work/_mc/opal_backup_pre_<sha>_*.tgz). hbnf-edge live c812a651, rollback 4efa8d0c.


## Stencil application fixture recommendation (2026-11-30)
- Drive authority: AKS — CANONICAL — Disc Dyeing Methods, Calibration & Prep Rig (1gA2kH7naxqfQ87bO3bQDwacxnEGRJQVtjFWfNG_EmOI); D&U STATE closeout at 1DNogsQ2Jliaa_r5Bixlfr-3HQAvpRIY5kn3Jw0Pfqmw.
- Recommendation: existing screen hinges, stiffened open carrier with 11-in clear opening, three closed-height pads plus two lateral locators and one end stop; two 1/8-in dowel pins 11.5 in apart parallel to hinge axis, 1/8-in protrusion, registered through reinforced transfer-tape tabs. Carrier center calibrated to spindle with disc removed. Designed for 24.1 cm / 9.49-in Innova Condor diameter, leaving about 0.75 in radial opening clearance.
- Status: recommendation only; no parts installed and no physical validation. Oracal microbubbles/edge lift remain an independent open risk. No purchases authorized.

- 2026-12-01: mc_v3/opal/hbnf_stats_snapshot.lua (Opal /root/, cron */15 after next publish), output /www/mission-control-local/stats/snap; mc_v3/site/stats/snap.js.
- 2026-12-01: Cloudflare worker hbnf-arcade (phone arcade, route hbnightflyers.com/arcade*); source hbnf-site mc_v3/games, mc_v3/site/phone, mc_v3/site/me.js; Supabase table arcade_device_info, column arcade_scores.source.
- 2026-12-01: custom domain arcade.hbnightflyers.com on worker hbnf-arcade (replaces hbnightflyers.com/arcade as the page address).
- 2026-12-01: Layout Builder v74 live. Pop-up container #pop/#popb in studio index.html; guard steps and studio_regress cover it.
- 2026-12-01: hbnf-edge 0720db82-ac17-4a87-8534-fd4212b70bb1 (chain: a35858b4, b51957ff map, 5c4a858e small phones, a2189ddc redirects+hbmore, f5e6cc47 and 0720db82 label sizes). Rollback the Stats merge: 5c4a858e. Edge patches recorded in mc_v3/edge/. Tests: scripts/test-live-map.mjs, scripts/test-avatar-tags.mjs (both in deploy_gate.sh); guard --site hbstats.
- 2026-12-01: mc_v3/site/stats/hbseason.js (season standings single source; served /profile/hbseason.js and round.hbnightflyers.com/stats/hbseason.js); hbnf-edge /_sb/ proxy (EDGE_PATCH_db_proxy_20261201.js, DB_OUTAGE_RUNBOOK.md); local-roots app/public/hbnf-season (reads via /_sb, uses HBSeason); Supabase migration season_standings_min_40pct; hbnf-edge etags 27da203a (proxy), a3458b81 (HBSeason).
- Good Work Site v85: source checkout `becca-site`; production https://goodworkgreatjob.com; commit c1579b4a50ddafc35a70f9ac1abd494e8fea5639; saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_f4d3eb75fc448191bff62b71120cdf44; deployment appgdep_6b0f5f287e548191bb22d2afc100bc61; rollback v84 appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_c95751b516a481919d7d767556d5fe8d. Added public/apple-touch-icon-v85.png (180x180), icon-192-v85.png, icon-512-v85.png, icon-maskable-512-v85.png; index.html uses unique Apple icon links and versioned manifest URL. No key or secret recorded.
- Good Work Site v87: commit 314fcc7078fe59f947749c33609b4b0f84b875c8; deployment appgdep_6b0f68bb4a388191902c45c7f6fefaba; saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_259002c7df1c8191a629bad1452cdaca; rollback v86 appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_f9c7c8def7e08191a3faa97ad0a9d38a. Added public/apple-touch-icon-{180,167,152,120}-v87.png and public/site-v87.webmanifest; index.html links exact Apple icon sizes. No secrets recorded.

- Good Work Site v88: source de85df2cedab4f60981e06fc9f66ac6067b1640f; saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_5f93d6287be48191b6cd627fc1e1c869; deployment appgdep_6b0f6c85656c8191bdb4f3db2d3f46ab; rollback v87 saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_259002c7df1c8191a629bad1452cdaca. Source files: becca-site/index.html, job-discovery.js, job-discovery.test.js. Apple touch icon is embedded as data URI in head from public/apple-touch-icon-180-v87.png; no icon secret/config required.

- Good Work Site v89: source commit bc2d6dcf8c134976317eb009f8039f46948ca65f; saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_89b4cf959cf08191bcab3288f4794b73; deployment appgdep_6b0f7854e5ec8191a6e7923041dff8c6; rollback v88 saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_5f93d6287be48191b6cd627fc1e1c869. Search and profile files: becca-site/profile-normalization.js, profile-normalization.test.js, job-discovery.js, job-discovery.test.js, src.jsx, style.css. D&U only; no database or Edge Function changes. Discovery sources remain VeritaHire and configured employer career boards; no secrets or user document content recorded.

2026-12-01 | hbnf-edge b7ed170d (snippet mc_v3/edge/EDGE_PATCH_menu_sites_20261201.js) | hbnf-arcade 66253431 | relay+Opal ad23f85 (backup opal_backup_pre_ad23f85_20261201200522.tgz) | local-roots studio v89
- 2026-12-01 22:25 PT: hbnf-cart-remote e252ccb0 (see mc_v3/remote/PATCH_20261201.md; deployed script is truth). hbnf-arcade 0d77a0e1 (rollback Mac work/hbnf-arcade/worker_prev_46111d9.js; before the drawer: worker_prev_c5a5036.js). Relay+Opal 2874c1b. Drawer code: mc_v3/site/me.js cartTab().
- 2026-12-01 23:06 PT: hbnf-arcade ab92d142; relay+Opal ae65658. Home design: mc_v3/site/me.js home(); tray: me.js cartTab(), framed styles in mc_v3/site/index.html <!--tray--> block. Opal framing rule: /etc/nginx/gl-conf.d/hbnf-frame.conf.
- 2026-12-02 00:05 PT: hbnf-site main 61839fb; hbnf-arcade b195ed42-04f0-46d7-8ac4-cd82d8a19d8e; relay and Opal 61839fb (Opal backup opal_backup_pre_61839fb_20261202000319.tgz).
- Good Work sign-in recovery (D&U wtymjxscneufjlkkywyg): migration source `becca-site/supabase/migrations/20261203011200_good_work_recover_unassigned_signin.sql`; rollback `becca-site/supabase/rollback/20261203011200_good_work_recover_unassigned_signin.sql`; RPC `public.good_work_create_self_service_profile()` (authenticated only). Site v102 source commit `ec73e88aae4033ce51de1508c1d3792efde660ae`, deployment `appgdep_6b10c5ee127881918e846096930d4a14`; rollback v101 saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_f073fda8c3988191845bd138ea808da0`. No secrets recorded.
- Good Work account activity (D&U wtymjxscneufjlkkywyg): migration `becca-site/supabase/migrations/20261203173500_good_work_owner_account_activity.sql`; rollback `becca-site/supabase/rollback/20261203173500_good_work_owner_account_activity.sql`; RPC `public.good_work_owner_account_activity()` uses `job_search.good_work_becca_assert_owner()`, anon execute revoked, authenticated execute granted. Site v103 source `c345cdaf2adb6af2b0d21a8f34b0b94ab408a973`, deployment `appgdep_6b10dbee66708191945254956dba42ec`, rollback v102 saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_0488b4471e8c8191a1f37fa24de3aa63`.
- Good Work v104: source commit 54b97b41b9858be8fe5656eb48f042625af268cd; frontend transient RPC retry module `/tmp/goodwork-signin-profile/reliable-rpc.js` with `reliable-rpc.test.js`; production deployment appgdep_6b10debcdd648191b405646cd66d29fa; rollback v103 saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_34efed94af548191ab919b9f1b43e6d0.
- Good Work v105: source checkout `/tmp/goodwork-signin-profile`; dashboard files `account-dashboard.js`, `account-dashboard.test.js`, `src.jsx`, `style.css`; source commit 22df103e28b8ebfc676104a1d96303e0c1f13ecf; production deployment appgdep_6b10e36e61b881918b3ea6bc7f830ba8; rollback v104 saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_2f07d14f837c819186052c620cecb299.
## 2026-12-02 20:20 PT
- Matrix firmware g160: source mc_v3/firmware_g160 (+ games mc_v3/games/src/hbnf_games.h). Mac ~/local-roots/work/layers: fw_g160.bin, g160.cpp, g160_games.h, g160_ANIMartRIX.h (patched vendor header), build_g160.sh. Flash script agent/mac_done/c160_flash.sh.
- hbnf-arcade 67a3b2a; hbnf-cart-remote a3043a30; Opal backup opal_backup_pre_67a3b2a_20261202200549.tgz.

- Good Work v106: source checkout /tmp/goodwork-signin-profile; source commit e5f0303706808b7d7044ece6086154feb606cc1e; deployment appgdep_6b10f2445c988191b35aa23b97021215; rollback Site v105 saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_f59060979d1c8191a6acbc305f8576f5.
- Good Work user-posted job flow: frontend src.jsx, style.css; D&U Edge job-search-ingest-public v5, verify_jwt=true, operation prepare_user_job, source becca-site/supabase/functions/job-search-ingest-public/index.ts and job-posting.js; D&U migration 20261203041653_good_work_save_user_link_job.sql, source becca-site/supabase/migrations/20261203190000_good_work_save_user_link_job.sql, RPC public.good_work_save_user_link_job executable only by service_role. 86 tests include job-posting.test.js. No secret values recorded.

- D&U heating equipment historical identification (2026-12-02): HANJION 75W no-light ceramic infrared emitters, 90–120V, H/TCD/75W-B-2P-FJ, Amazon ASIN B08R3MG45H, two approx. 8.5-in reflector fixtures; separate LUCKY HERP 250W red bulb ASIN B0FH4B9PDR. Fixture model/rating not established.
- Good Work v107 account management: source commit 9c935a2cb6003e3c8e533ca0b502e2aaca6d2733; Site project appgprj_6b089e02a9f48191b46d5b0c4a314d4d; rollback Site v106 saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_854e4accacbc8191b63647303efb1f38. D&U migration/rollback: supabase/migrations/20261203201000_good_work_account_management_and_setup_progress.sql and supabase/rollback/20261203201000_good_work_account_management_and_setup_progress.sql. Frontend setup status helpers: account-dashboard.js; tests: account-dashboard.test.js. Owner RPCs: good_work_owner_account_activity, good_work_owner_set_account_access, good_work_owner_remove_account. Shared Auth identities are retained on Good Work removal.
Good Work URL preparation (2026-12-02): source commit 1fdd962b90a98fbaff8fa237ca36913c6a2e8f57; Site v108, rollback v107. D&U Edge Function job-search-ingest-public v6, verify_jwt=true, rollback v5. New file: supabase/functions/job-search-ingest-public/safe-public-fetch.ts. No new secrets or database schema changes.
Good Work final privacy copy: Site v109, source f306894631e594616e2e1388a0aba56145c122a5, deployment appgdep_6b1104ce10688191aca8b0f3ccedef35. D&U job-search-ingest-public remains v6, verify_jwt=true. Rollback target remains Site v107 and function v5.
- Arcade challenges and push (2026-12-02): site/arcade.js, site/phone/sw.js, games/worker.py (/sw.js, /manifest.webmanifest, /push/kick). Supabase phcpbvuqibyarpfrftgx tables arcade_challenges (to_player), arcade_push, arcade_push_events, arcade_private; RPCs arcade_ch_*, arcade_push_set/peek/take; SQL and rollback in mc_v3/sql/arcade_h2h_push_20261203.sql. Worker secrets PUSH_SECRET, VAPID_JWK on hbnf-arcade (copy: Mac work/hbnf-arcade/.push_secrets.json, mode 600). hbnf-cart-remote does not proxy /hbnf/g; cart games run on cart LAN only, away play is arcade.hbnightflyers.com.
- Cart firmware g161: source mc_v3/firmware_g161; adds maze, moto, racer game ids.
- 2026-12-03 00:37 PT: hbnf-site 9920589; hbnf-arcade 4526a1a4-6fb4-4b47-80ca-7e15bf65f9c7; relay and Opal 9920589. New: mc_v3/games/art.mjs generates mc_v3/site/arcade_art.js (rerun after any engine rebuild).

Good Work release 2026-12-03: Site v113 source 3ce1b3fe38d0d4b03f0bd7c1cd2394fbe9ea2fa3; deployment appgdep_6b112a1bf43c8191b66e2e3b81c30865; rollback saved version v112 appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_60fddec7472c8191a704634a11423254. D&U Edge Function job-search-ingest-public v10 active, verify_jwt=true, rollback v9. Listing reader and structure code: becca-site/src.jsx, style.css, listing-content.js, listing-content.test.js, supabase/functions/job-search-ingest-public/job-posting.js. No new secret or schema objects.

- Good Work Site v114 live at https://goodworkgreatjob.com. Source commit d422062b5ae8df767725138636bd3d0d8af02891; deployment appgdep_6b11328ca998819182bc1247900e8660. Frontend workflow update in becca-site/src.jsx and style.css. Rollback Site v113 saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_c4a8014d104881919487a8fc4a8af62c. No backend changes.

- Good Work Site v115 live at https://goodworkgreatjob.com. Source commit 4732fcb17f950c2832f1690605fc2d73562ec767; deployment appgdep_6b1134cac9788191bf350f674e62011e. Job discovery and saved-work UI changes are in becca-site/src.jsx; styles in becca-site/style.css. Rollback Site v114 saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_e3b813133cb081918f152c1b65de2c01. No backend changes.
- 2026-12-03: scripts/layout_guard/selftest.mjs (seeded defects); .layout-guard-cache.json (local, ignored); scripts/cleanup/run_cleanup.py, Mac copy work/run_cleanup.py, log work/cleanup.log.
- Good Work Site v116 live at https://goodworkgreatjob.com. Source commit b1a28e156603c6edecf5884439e88696dd24b6c4; deployment appgdep_6b113e60676c8191ba2855d46e68fbc6. UX updates in becca-site/src.jsx and becca-site/style.css. Rollback Site v115 saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_e3b813133cb081918f152c1b65de2c01. Build passed. Layout guard: 27 runs, 0 failures; one unique iOS 12 CSS compatibility warning repeated across runs. No backend changes.
- scripts/firmware/rebuild_cart_fw.sh (Mac copy work/rebuild_cart_fw.sh): rebuild cart g161 from saved copies, build only (2026-12-03).

- Good Work v117: source checkout `/private/tmp/goodwork-signin-profile`; source c209abfc87041fa5d0ac1e570baff032708fd1e1; Site v117 deployment appgdep_6b114786f5908191b0728d4c320ca47c; rollback v116 saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_e3b813133cb081918f152c1b65de2c01. D&U Edge `job-search-ingest-public` v11, verify_jwt=true. Updated `src.jsx`, `job-discovery.js`, `job-discovery.test.js`, `listing-content.js`, `listing-content.test.js`, Edge `index.ts`. Build/test passed; live posting reader failure remains open. No secrets recorded.

Good Work additions 2026-12-03: source commit d6d48f81476da98505db67d6fa2ac1901ed60119 (`supabase/functions/job-search-ingest-public/index.ts`, `job-posting.js`, `job-posting.test.js`); D&U `job-search-ingest-public` v12 ACTIVE, verify_jwt=true; Ashby public board API and Lever public posting API readers. Site remains v119 deployment appgdep_6b114ba4122481919fb359389369802a; rollback target v116 saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_e3b813133cb081918f152c1b65de2c01. No secret values recorded.

- Good Work Site v120 source `/private/tmp/goodwork-signin-profile`; commit `0f3c6ded8de77e0e5d0279bd969fa9cce09ef1a6`; deployment `appgdep_6b11cd398658819192b68f53f9a2f417`; saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_a4c8039d2e048191924ee7a522430f61`; rollback v119 `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_4c2ed021d50881919900044804c40aab`. Structured document UI/format helpers in `src.jsx`, `style.css`, `content-engine.js`; tests in `content-engine.test.js`. No backend or secrets added.

- Arcade games (2026-12-03): 12 phone cabinets incl. Connect Four, Dino Run, Tron. Source mc_v3/games/src/hbnf_games.h, cart usermod mc_v3/firmware_g162. Mac: work/layers/fw_g162.bin, g162.cpp, g162_games.h, work/cart_update_g162.sh, work/_mc/mc_src_7a16598.tgz.

- Arcade games (2026-12-03 15:05): 15 phone cabinets; cart source mc_v3/firmware_g163. Mac: work/layers/fw_g163.bin, work/cart_update_g163.sh, work/rebuild_cart_fw.sh (g163).

- Good Work Site v122 (2026-12-03): checkout `/Users/andrew/.codex/.chatgpt-projects/g-p-6aa4656e6420819185a9a4110f030be6/becca-site`; source commit `e7c2040b765d78677bba989a66aa51f4bf295154`; deployment `appgdep_6b11f0ef4e38819199b9be99274e9453`; saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_1bee643d1880819185af290972727d46`; rollback v121 saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_9444cd6f3a88819193cff732e224689c`. Frontend files: `src.jsx`, `style.css`, `content-engine.js`, `content-engine.test.js`. No secrets or new backend objects.

- Good Work Site v123 (2026-12-03): source checkout `/Users/andrew/.codex/.chatgpt-projects/g-p-6aa4656e6420819185a9a4110f030be6/becca-site`; source commit `456e0ba4b5bdabb5ef09065c5e49c374eef60dea`; deployment `appgdep_6b11fbfce3e88191b7d044e6aa2ecbd7`; saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_9ea0c065347c81919362557ce6d78e8a`; rollback v122 saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_1bee643d1880819185af290972727d46`. Frontend files `becca-site/src.jsx` and `becca-site/style.css`; no backend functions or secrets added.


- Good Work sign-in recovery, Site v124 (2026-12-03): `becca-site/auth-flow.js` and `becca-site/auth-flow.test.js`; login updates in `becca-site/src.jsx`. Production https://goodworkgreatjob.com; source commit `fa3613ebcdcfe3f06aacf67a5cfd80019ebeaafc`; saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_8075e113c3a48191a314bf91e9bc716c`; deployment `appgdep_6b1208b0dfe081919690c4f283691850`; rollback v123 saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_9ea0c065347c81919362557ce6d78e8a`. No backend functions, schema, secrets, or user records changed.

### Good Work v125 session restoration
Frontend source commit `f0155251493dbdd5063f4d9e141be1dac66c88a3`; Site v125 saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_db93a668ab608191a3978e294697f7fa`; production deployment `appgdep_6b120c55a5588191a4d090dae2a09adb`; live URL `https://goodworkgreatjob.com`. Keeps the D&U browser storage key `sb-wtymjxscneufjlkkywyg-auth-token` fixed. Rollback is Site v124 saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_8075e113c3a48191a314bf91e9bc716c`. No new secret or backend object.
2026-12-03 17:20 PT | DONE LIVE: one-off scoring starts from 'Start on cart' by database trigger; no idle polling (see ONEOFF_WAKE_20261203.md). hbnf main worker NOT changed (latest uploaded version is the regressed one; unsafe). Glow schedule unchanged since 17:05.
Good Work resume-format release (2026-12-03): `becca-site/content-engine.js` adds `splitRunOnExperienceBullet` and `splitDatedEducationEntries`; tests in `becca-site/content-engine.test.js`; rendering/editor changes in `becca-site/src.jsx`; layout and print changes in `becca-site/style.css`. Site v129, source `1d061aa0dcfebbbcc543149d48406126fca12996`, deployment `appgdep_6b1219462f7c8191988451eaa73e375b`, saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_d7e19edfbdb8819189eb3f53a7d3c13c`; rollback v128 saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_afdff37f82408191bba3c375a44add32`. D&U backend unchanged.

- 2026-12-03 19:34 PT: hbnf v441 (5d2dc545) deployed by Andrew and verified live. Rollback 1fedce2a (v438). Source worker/hbnf-v441/.

2026-12-03 20:10 PT | Arcade game guides, starred opponents, Challenge beside Play | DONE, LIVE on phone arcade after Andrew's "merge and deploy 614" (PR 614, c17a0e3; hbnf-arcade 72bd968f-7349-4e50-a7af-c9b58cfe7d10; rollback Mac work/hbnf-arcade/worker_prev_c17a0e3.js). Supersedes the 20:00 not-merged line. Verified live: Putting popup. Cart copy: asset v128 on this PR, deploy gate passed (984 runs, 0 failures), NOT merged; cart_update_g163.sh still publishes b14a7ec. Not tried on a physical phone.

2026-12-03 20:12 PT | Cart copy of arcade guides | PR 615 MERGED (21563ab) on Andrew's approval; Mac work/cart_update_g163.sh now publishes Mission Control 21563ab (source work/_mc/mc_src_21563ab.tgz, sha256 dc472ac5474ded6305aa6b522cd0be99d1189e2d3a2889cbdb3b141898c27e89). Script edited, NOT run; relay and Opal untouched. Supersedes the 20:10 'cart copy waits' text. HOLD: a parallel chat is repairing Opal connectivity; do not run cart_update_g163.sh or cart_router_usage.sh until it is done. If it changes mc_v3 or Opal files, re-point the script first.

- 2026-12-03 20:20 PT: Opal switch_interval 45; router usage cuts and cart g163 + Mission Control 21563ab installed and verified. Opal short internet drops still open. See ONEOFF_WAKE_20261203.md.

- 2026-12-03 Owner dashboard: local-roots app/src/components/OwnerDashboard.tsx + owner-dashboard.css; supabase/functions/owner-dashboard (verify_jwt true, lr_admin_users role admin). D&U tables owner_dash_cache, owner_dash_notes (keys cf_account, supabase_recorded: update by SQL when the usage page changes), vault owner_dash_hbnf_key; HBNF RPC hbnf_owner_dash_v1. Optional secret CF_ANALYTICS_TOKEN (read-only: Account Analytics, Workers Scripts, Cloudflare Pages, Zone, Zone Analytics). Guard: --site owner (needs ../local-roots/app/dist; mocks/owner.mjs).
- 2026-12-03 21:10 PT: Opal drops fixed (duplicate IP; new uplink MAC, address .87). Admin dashboard requested for a new chat. See ONEOFF_WAKE_20261203.md.

2026-12-03 | PROJECT_MEMORY/artifacts/HBNF_21_3inch_Mylar_Markers_v1.svg | SVG v1, 21 markers; verified SHA-256 67451f7d9ae4a76544fd55c906c6550a71e30684a17bab21e8333d2142aa0598; physical acceptance pending.

2026-12-03 | PROJECT_MEMORY/artifacts/HBNF_21_3inch_Mylar_Markers_v2.svg | SVG v2, 21 markers, wider spacing; SHA-256 7c33a6d8a6421109f1dfcd28cf1e60ddce988e68b70e5d513749a4c817690251; physical acceptance pending.
- 2026-12-04 00:10 PT: hbnf-arcade 59089dbe (main 3a98441); rollback worker_prev_3a98441.js. Guide code: mc_v3/site/arcade.js GUIDE, dm(), guide(); styles .gob .gctl .gtab .gr .g2p in arcade.css.
- 2026-12-04 Scheduled jobs: HBNF cron = hbnf-glow-autoclose */5, hbnf-hourly-checks :07, hbnf-league-daily-backup, hbnf-cron-log-cleanup, hbnf-ingest-rounds-catchup, hbnf-matrix-live-cycle (only in event mode). D&U cron du-notify and good-work-daily-digest gated by du_notify_due() and good_work_digest_due().

2026-12-03 | PROJECT_MEMORY/artifacts/HBNF_21_Glow_Vinyl_2p9in_v1.svg | 21 solid glow vinyl overlays; SHA-256 627485a05e8f0a0678cb46d09b022165ad42eac871be5f1dc42eb7999c7d929d; physical acceptance pending.

## Database recorder and Disk IO (2026-12-04)
- scripts/db_recorder/db_recorder.sh: Mac copy ~/local-roots/work/_mc/db_recorder.sh; key in ~/.hbnf-private/metrics_key (name only); output _mc/db_metrics/YYYYMMDD.prom (UTC). Start: bash ~/local-roots/work/_mc/db_recorder.sh (no paste needed while the key file exists). Stops if the Mac reboots.
- scripts/db_recorder/analyze.py (Mac copy ~/local-roots/work/_mc/db_analyze.py): MB/s, IOPS, swap and fault rates for a window. Nano disk baseline 5 MB/s.
- PROJECT_MEMORY/DISK_IO_20261204.md: Disk IO cause and options.
- 2026-12-04 hbnf-edge idle guard (IDLE_JS in index.js inject()); spec patches/EDGE_PATCH_idle_guard_20261204.md.

- Good Work v131 (2026-12-04): checkout `/Users/andrew/.codex/.chatgpt-projects/g-p-6aa4656e6420819185a9a4110f030be6/becca-site`; internal standards `becca-site/docs/document-generation-standards.md`; changed `becca-site/content-engine.js`, `becca-site/content-engine.test.js`, `becca-site/document-export.test.js`, `becca-site/src.jsx`, `becca-site/style.css`. Source 6b78b25b67642a27b5732cbeb01a2df6d3f9df2c; Site saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_d3b09e808f7c8191a957e899846cc7b6; deployment appgdep_6b129491e53c81919713dfa72691b4cc; rollback v130 saved appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_080eb3e0c79c819183f85d9519d8351a. No new secret, backend function, or data table.
- Good Work final document presentation v132: `becca-site/src.jsx`, `becca-site/docs/document-generation-standards.md`; source b5efc5e0b27f61c2a0d966f3ac15b49409ff04cc; saved Site version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_fde9f0cb58b4819184c67c91bc8b29df; deployment appgdep_6b1295911a2c8191a1e41d669ac98581; rollback v131 saved appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_d3b09e808f7c8191a957e899846cc7b6. No new secret or backend object.
- 2026-12-04 Owner analytics exclusion: local-roots app/src/owner-analytics.ts (imported first in main.tsx) and mc_v3/site/me.js; marker cookie hbo=1 plus localStorage hbme_own; set with ?me=owner, cleared with ?me=everyone.


2026-12-04 PT | Good Work document-quality pass | New source record: becca-site/docs/document-quality-audit-2026-12-04.md. Relevant source files: content-engine.js, content-engine.test.js, job-document-source.js, supabase/functions/job-search-ingest-public/index.ts, supabase/functions/job-search-ingest-public/job-posting.js, style.css. Live artifacts: Site v135 saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_46a4476e29008191bed9f0c0a30a5053; deployment appgdep_6b1341a96b708191862e3906f2b3e78a; source commit 8f9835ad592d72773159d1e5fbb1dc4458497887; D&U Edge Function job-search-ingest-public version 15. No secret values recorded.
2026-12-04 15:16 PT | Good Work Site v137 | Site appgprj_6b089e02a9f48191b46d5b0c4a314d4d; source commit 67fe7365c892968a528d2c724d4cf3edc9692bf2; saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_5f4221d60ed081918a08ad106da1b01a; deployment appgdep_6b13498101d081918c185ef84e099727; rollback v136 saved appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_593fec126a688191b150afe2cad2200f. Checkout: /Users/andrew/.codex/.chatgpt-projects/g-p-6aa4656e6420819185a9a4110f030be6/becca-site.
2026-12-04 15:24 PT | Good Work D&U activity | job_search.good_work_activity; public.good_work_record_activity(text,text); public.good_work_owner_engagement(); source becca-site/supabase/migrations/20261204232600_good_work_activity_overview.sql; rollback becca-site/supabase/rollback/20261204232600_good_work_activity_overview.sql.
2026-12-04 15:33 PT | Good Work v138 | Source checkout /Users/andrew/.codex/.chatgpt-projects/g-p-6aa4656e6420819185a9a4110f030be6/becca-site; source aa7f7bc6332f6efb8756de48e3d5f49712b48bc1; changed src.jsx, style.css, content-engine.js, content-engine.test.js, job-discovery.js, job-discovery.test.js; Site version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_8d25f5ccad448191bb9b12529ae7f4c3; deployment appgdep_6b134da5a3dc819191d2493962b86ca7; rollback Site v137.
2026-12-04 15:37 PT | Good Work D&U Edge | job-search-ingest-public v16, source becca-site/supabase/functions/job-search-ingest-public/index.ts, official public Workable fallback https://www.workable.com/api/accounts/{account}?details=true; rollback D&U function v15. No new secret names.
2026-12-04 15:51 PT | Good Work home work | public.good_work_home_work(text) in D&U; source becca-site/supabase/migrations/20261204235000_good_work_home_work.sql; rollback becca-site/supabase/rollback/20261204235000_good_work_home_work.sql. No new secrets.
2026-12-04 15:42 PT | Good Work v139 | Source 388ca64ea66a7cad4246837eab26d990a00ce442; Site version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_0abcd255671c819193a6abed9d042d7f; deployment appgdep_6b134fb50c8081919227630e09397c47; changed becca-site/src.jsx, style.css, content-engine.js, content-engine.test.js, supabase/functions/job-search-ingest-public/index.ts, migrations/20261204235000_good_work_home_work.sql and rollback/20261204235000_good_work_home_work.sql; rollback Site v138.
2026-12-04 15:42 PT | Good Work rollback | Site v138 restored by deployment appgdep_6b134fe1f634819187b7bc25433f7e63. Site v139 saved version remains appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_0abcd255671c819193a6abed9d042d7f; not accepted.
2026-12-04 20:43 PT | Good Work v140 saved appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_e45a61d511848191bac2fd5f66ca8e9f; deployment appgdep_6b13885b9c588191a34ea55d33cb73c0; source 4d8bde7490bfde9df9e3d64a791e5d39dbb0ccd8.

- Good Work Site v143 saved version: `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_20a17df50e94819180a95e646291dbc8`; deployment `appgdep_6b138bccf61c81919432cdb5ca93b95e`; source `fd52c967cc615525d04c49b9357de196cca08d97`; rollback v142 saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_cf22bfffbe588191833800af6a553b3b`.
- Good Work `becca-site/content-engine.js`: question-matched interview evidence helper `interviewProfileEvidence`; regression tests in `content-engine.test.js`.

- Good Work v143 QA supplement: 390px Chrome live views verified for Home, Jobs, Preferences, résumé editor, and owner People dashboard; no horizontal overflow. Read-only owner metrics include activity, search, document activity, daily email, setup, and access.

- Good Work quality follow-up (local, unreleased): `becca-site/content-engine.js` `tailoredSummary` rejects cross-industry supplied summaries without target-domain support; `buildCoverLetter` opening names supported recorded roles and removes an unsupported direct-fit assertion. Regressions in `content-engine.test.js`. Local commit `c932c1112c317371c4592276594170a277f8e23e`; production is still v144; no new deployment identifier. No secrets or data objects added.

- Good Work Site v145: source `c932c1112c317371c4592276594170a277f8e23e`; saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_6d3bf94ec908819192f2595f099c66c2`; production deployment `appgdep_6b13a7c446748191a92980114b58f67e`; rollback v144 `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_968834412aac8191a37e6ac4574e9991`. Source paths `becca-site/content-engine.js`, `content-engine.test.js`; no new secret name or backend object.

- Good Work v146: source commit `ae8fdf235313633f8098d38811f10088a0516238`; saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_903f97354e5081918166fe98c3e76759`; deployment `appgdep_6b13ab36b0488191b2f454661b9baa3e`; rollback v145. Modified `becca-site/content-engine.js` (`tailoredSummary`, `resumeCapabilities`, `buildResume`, résumé Word bullet export), `content-engine.test.js`. Actual owner PDF check: `/Users/andrew/Downloads/Regional-Director-of-Operations-résumé.pdf`. No new secret or backend object.

- Good Work Site v147: source `fc591d39e1fdb265a6086b32c5b23cd456316404`; saved version `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_3f95008c8dcc81918d2b808112bc5747`; deployment `appgdep_6b13ac6d8c64819192082273f9df69df`; rollback v146 `appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_903f97354e5081918166fe98c3e76759`. Modified `becca-site/src.jsx` `openJob`. No new secret or backend object.
- 2026-12-04: Bluetooth controllers: code in mc_v3/site/arcade.js (PAD module, sendAs/ID2, ltReady/ltOver), styles .pads/.pd/.gpad in arcade.css; test scripts/arcade/pad_test.py (fake gamepads, headless Chromium); guard pages arcade/controllers and mc/arcade-controllers. Deploy method: Cloudflare API patch of the live hbnf-arcade bundle (hash-checked ops, keep_bindings secret_text).

- Hardware 2026-12-04: GameBridge = ELEGOO ESP-WROOM-32 USB-C dev board (3-pack, Amazon 2026-09-25), not yet installed; controllers = MOVONE Switch-style 2-pack (Amazon B0GWH7TCB1, delivered 2026-12-04); Stadia pair also owned (older). Box power reference: Drive HBNF_CART_WIRING_RECORD_2026-11-15 (1_wF0swgJKbo9Ux-JdFRExzygGVdjNsVSPKlrhHLvyEA): Elite fed from a USB pigtail; TOBSUN EA50-5V buck feeds the fused 5 V UV lever.

## GameBridge (2026-12-04)
- Source, build, tests: hbnf-site mc_v3/gamebridge (README.md). Board: ELEGOO ESP-WROOM-32, static 192.168.77.30, hostname hbnf-gamebridge. Cart client ids 770301, 770302.
- Endpoints on the board: GET /s (status JSON, CORS), GET /swap, POST /update (basic auth gb:<key>), POST /forget (header X-K).
- Secrets (names only): GameBridge update key at Mac ~/local-roots/work/gamebridge/.otakey (mode 600) and in board NVS; cart Wi-Fi password provisioned into board NVS namespace gb at flash time.
- Mac kit: ~/local-roots/work/gamebridge (gamebridge_merged.bin gb2, gamebridge.ino.bin, flash_gamebridge.sh, esptool_vendor, provision.py, gb_watch.sh, publish_mc.sh, watch.log, .flashed_<mac> markers). Flasher Python: ~/pio_venv (PlatformIO env). Board NVS namespace gb also holds key "seats" (P1/P2 Bluetooth addresses).
- Mission Control: mc_v3/site/arcade.js GB/cbPlay/paintGb; layout guard page mc 'arcade-gamebridge'; mock host 192.168.77.30 in scripts/layout_guard/mocks/mc.mjs.
- 2026-12-05 arcade feel: FX module (sound, haptics) and GMK gesture-mark SVGs in mc_v3/site/arcade.js; flags GP3/GPL/PW (phone engine rules vs cart g163); test scripts/arcade/fx_test.py (records Web Audio notes and vibrate calls); guard pages arcade pause-sheet, pad-breakout-serve; guard overlay rule layer() in scripts/layout_guard/checks.js.
- 2026-12-05 GameBridge gb3: gamebridge/gb_rumble.h (vibration decisions), test/rumble_test.cpp; endpoints GET /buzz?p=1|2, /s field rb. Status struct now carries p1, p2, w.

## One-off round end (2026-12-05)
- Worker hbnf-oneoff source now in repo: worker/hbnf-oneoff/worker.js (live 10535705-f1fe-480b-bf9d-fdf0b66fb9f3; rollback f0c44554). Deploy: Cloudflare API PUT script with keep_bindings secret_text, plain_text, kv_namespace (cron and KV keep).
- Supabase HBNF: columns hbnf_oneoff_rounds.end_reason, error_since; functions _hbnf_oneoff_end_reason, hbnf_oneoff_close_stale (job 8 hbnf-glow-autoclose runs it first), hbnf_oneoff_finish(secret,id,reason). SQL mc_v3/sql/oneoff_round_end_20261205.sql. Pre-change function copies: hbnf_internal.fn_backup_20261205; round 22 backup hbnf_internal.oneoff_rounds_backup_20261205.
- Checks: scripts/oneoff/end_paths_check.sql (read-only), scripts/oneoff/test_scorecard_state.mjs.

- Good Work mirror `oookkkaaayyy/good-work` main 4488d112 (src e16e6c6, posting-status 25c2c87, tests 4488d112); prior main 89ffb79. Review ZIP Drive id 1KO2CTpA4aCgrnNmJr9bzPtSi0TXCGzc4, folder 1ow2qrG-C7JrIaahjAYtSNfV2cu8G2XI0, index 1n_1OoUl5bms20fVPiW-WJ0Buros0f4qp.
- 2026-12-06 Cart Job 4: `mc_v3/opal/hbnf-arcade-host.conf` versions the Opal arcade vhost (`/etc/nginx/conf.d/hbnf-arcade-host.conf`), reuses existing Elite proxy, maps shared arcade assets and read-only AUX info. PR #713 candidate; install only after validation, retain original config as rollback.

- 2026-12-06 Job 4 PR #713: `mc_v3/tests/cart_job4_smoke.mjs` (mocked exact hostname and read-only installed browser checks); `mc_v3/release_job4.sh` (one Mac run; exact-head merge and standard publisher, backup/rollback); `mc_v3/deploy_gate.sh --job4` (strict baseline path allowlist, only affected help surfaces; default full gate unchanged). Mac receipts/rollback: `~/local-roots/work/_mc/job4_<timestamp>/` (no secrets committed). Candidate not published.

- Good Work v152: Sites source b200a1256b5e7fe983441ce9f3c089a1ba6cbbf2; saved version appgprj_6b089e02a9f48191b46d5b0c4a314d4d~appgver_3c6f665182dc819191d24611dcef908b; deployment appgdep_6b15efc4475881918b9df7b4041e03e6; rollback v151 appgver_3080a4f705c8819193c94993ea8cae23. Backend migration/functions and listing rows unchanged.
- 2026-12-06 controller recovery branch cart/gamebridge-paired-navigation-20261206: `gb_menu.h`, `test/menu_test.cpp`, `mac/paired_readback.sh`; `gamebridge.ino` logs Wi-Fi reason, removes forced 8s disconnects, OTA valid only after 15s stable Wi-Fi/cart health. Candidate `gb5-menu-wifi` SHA256 `ba0b550829f4a911fc08dbd051cead190a2a2f12cf61fd989bb2c50f6518c9d1` at `~/local-roots/work/gamebridge/gamebridge_gb5_wifi.ino.bin`; app1 0x1f0000 flashed+verified, OTA seq8 VALID at 0xf000; NVS untouched, app0 gb4 rollback intact.

- 2026-12-06 PR #718: `mc_v3/gamebridge/mac/paired_readback.sh` (read-only live board/proxy and Opal station/neighbor check); `mc_v3/gamebridge/test/menu_test.cpp` (menu event/lease/seat-isolation unit test). Candidate firmware build outputs ignored under `mc_v3/gamebridge/build/`; no binary committed.
- 2026-12-06 PR #718 controller menu poll gate: `mc_v3/site/arcade.js` `gbMenuVisible()` follows rendered `view` (games/leaderboards) instead of transient render `mode`; tests use `mc_v3/tests/cart_job4_smoke.mjs --bridge-menu` with mocked transport. Physical Arcade remains at https://arcade.hbnightflyers.com/.

- 2026-12-06 PR #718 deployed 240967e9: Opal rollback bundle `/Users/andrew/local-roots/work/_mc/opal_backup_pre_240967e_20261206202520.tgz`; actual local Arcade is `http://192.168.77.1/mission-control-local/play/index.html` (v141). Current physical readback and acceptance status in LEDGER.

- 2026-12-06 GameBridge OTA recovery: installed candidate source `mc_v3/gamebridge/gamebridge/gamebridge.ino` version `gb5-menu`; local OTA build `/tmp/gb5-candidate/gamebridge.ino.bin` SHA256 `dbcd3e4ea049381f19d8ed49080e8f23020f845227fd45ee2b9f28a78424e987`, merged image SHA256 `20dd20747c472071451f6409554f8ff0dcd887bff7266860c055c9e56fb36889`. Rollback image `~/local-roots/work/gamebridge/gamebridge_gb4.ino.bin` SHA256 `301473d736ffd64720cc20b8df1c6247790adab1c0e14d6bddeedfc76d6e5d46`. OTA accepted; post-reboot HTTP readback failed (direct timeout, proxy 504). Existing update-key name/location unchanged.
- 2026-12-06 18:13 PT paired readback: `mc_v3/gamebridge/mac/paired_readback.sh`; observed direct timeout, proxy 504, neighbor INCOMPLETE, GameBridge MAC absent from station list, repeated inactivity deauths. No settings or firmware changed.
- 2026-12-06 19:22 PT GameBridge serial recovery: Mac port `/dev/cu.usbserial-0001`; boot reports gb4 and credentials-present flag only. No diagnostic firmware built/flashed; source write blocked by Mac storage exhaustion. Existing rollback image retained at `~/local-roots/work/gamebridge/gamebridge_gb4.ino.bin`.

- 2026-12-06 local Arcade polling correction: `mc_v3/site/arcade.js`, regression `mc_v3/tests/cart_job4_smoke.mjs --bridge-menu`; installed only at `/www/mission-control-local/arcade.js`, candidate SHA256 911fb22ecd2b695e16e22afd4d1fd71e22ea473a8f1dd4bc5303322c7f0b4a13, prior SHA256 dc3f03ecba7157aaa123d3c3851657fcac7da416738b5b735e89111c86655b1e. Backup and diagnostic OTA artifacts in `/Users/andrew/local-roots/work/_mc/cart_menu_fix_20261206205819/`; diagnostic OTA SHA256 e30a6ddd5a264f376e15fcdc6535781b3e968a0e9a6f392ff72f30bca9a413b7 auto-rolled back; current running gb5 and known-good gb4 image retained.
- 2026-12-06 GameBridge recovery release source `mc_v3/gamebridge/gamebridge/{gamebridge.ino,gb_map.h}` and `mc_v3/site/arcade.js`: persistent `Controller::isConnected()` state; controller Putt starting power 12/63. Mac OTA image `~/local-roots/work/_mc/cart_menu_fix_20261206205819/input_diag_retry/gamebridge-gb6.ino.bin` SHA256 175363e72f73e77266a3c6ea96f7c9cbfe6c0ac4708efe6c4781494726ccc232. Version `gb6-input-stable`; rollback app1 `~/local-roots/work/_mc/cart_menu_fix_20261206205819/rollback-current-gb5.ino.bin` SHA256 ba0b550829f4a911fc08dbd051cead190a2a2f12cf61fd989bb2c50f6518c9d1; known-good gb4 SHA256 301473d736ffd64720cc20b8df1c6247790adab1c0e14d6bddeedfc76d6e5d46. OTA accepts after 15s stable Wi-Fi; requires cart link too once a pad reconnects. Paired readback: `mc_v3/gamebridge/mac/paired_readback.sh`.

- 2026-12-06 Cart Putt hold control: `mc_v3/gamebridge/test/putt_hold_test.cjs`; GameBridge `gb_map.h` / browser `arcade.js`. Firmware `gb7-putt-hold`; OTA SHA256 faccba6414c04119c9d126e0a1b245aab2f3dae59568c6521c07981cc4ce4807; merged image SHA256 7fe000b6c49654f236ef69ca120a59ac723cdd7b846c0e9d80b6e6a77b6397a7. Rollback is current pre-update gb6 app1 SHA256 175363e72f73e77266a3c6ea96f7c9cbfe6c0ac4708efe6c4781494726ccc232. Opal served Arcade asset SHA256 9fc024c4b786fe2f50263b64513eeb6f33342df9e82d0b2b9a15868eb57c2f89; prior asset retained as `/www/mission-control-local/arcade.js.pre_gb7_putt_hold_20261206`.

- PR #720 preview repair merged as `b99f9f7f2cf6725019380f4b5317a86bb6ae23b3`; source `mc_v3/site/arcade.css`, `mc_v3/site/play/index.html`, `mc_v3/tests/arcade_preview_visibility.mjs`. Deployment not performed: required `mc_v3/deploy_gate.sh` failed 77 runs/246 findings; report `layout-guard-report/report.md` in task checkout.

- PR #722 merged as c5886515; live gb7-putt-hold controls; physical hold-A shot acceptance remains open with both pads currently off.
- 2026-12-06 Arcade legacy preview candidate: `mc_v3/site/arcade.css` ios12-preview-layout block; `mc_v3/site/play/index.html` CSS v142 only; `mc_v3/tests/arcade_preview_visibility.mjs` checks composited previews and geometry using existing mocks. No firmware/production data changes.

- 2026-12-06 PR #720 publish rollback: `/Users/andrew/local-roots/work/_mc/opal_backup_pre_b99f9f7_20261206233647.tgz`; prior Opal `/arcade.js` manifest expected dc3f03ec..., live file matched repository SHA 9fc024c4... .

- PR #726 public Arcade route: `mc_v3/publish.sh` serves same-domain `/play/index.html` and publishes `/arcade.css`, `/arcade.js`, `/arcade_art.js`; deployment rollback `/Users/andrew/local-roots/work/_mc/opal_backup_pre_6c719d4_20261206235427.tgz`.

- Cart LAN host entry/fix: `mc_v3/site/index.html`, `mc_v3/site/me.js`, `mc_v3/publish.sh` route Arcade to `http://arcade.hbnightflyers.com/`, served by `mc_v3/opal/hbnf-arcade-host.conf`; avoids HTTPS on Opal’s router-IP certificate.
- 2026-12-07 Cart controller continuity checkpoint: `PROJECT_MEMORY/CART_CONTROLLER_HANDOFF_20261207.md`; upstream Bluepad32 PR #231 patch `mc_v3/gamebridge/bluepad32/upstream-pr231.patch` SHA256 `e4ce57b463d532e3c1f1d81e8722ac7662334ca62a0abeee490690460be61ff3`; source tag/commit, installed archive hash, rollback firmware hash, failed apply and exact next action are in handoff.
- Cart controller implementation checkpoint: `mc_v3/gamebridge/bluepad32/v3.7.0-controller-init.patch`; patch SHA and exact object hashes/evidence in `PROJECT_MEMORY/CART_CONTROLLER_HANDOFF_20261207.md`; source tag `release_v3.7.0`, commit `ba8c3d77b1430d8f30f2d32928aff0f1f44db330`.
- Bluepad32 v3.7 source patch: `mc_v3/gamebridge/bluepad32/v3.7.0-controller-init.patch`; candidate build script `mc_v3/gamebridge/bluepad32/build_candidate.sh`; deterministic scenario model `mc_v3/gamebridge/bluepad32/tests/switch_setup_model.py`.
- Firmware checkpoint artifacts: `mc_v3/gamebridge/bluepad32/artifacts/gb8-bp32-seq-20261207/{gamebridge.ino.bin,gamebridge_merged.bin,rollback-gb6.ino.bin,SHA256SUMS}`. Hashes, core/object hashes, test evidence, installed baseline and exact OTA command in `PROJECT_MEMORY/CART_CONTROLLER_HANDOFF_20261207.md`.

- 2026-12-07 GameBridge install evidence and exact next physical acceptance procedure: `PROJECT_MEMORY/CART_CONTROLLER_HANDOFF_20261207.md`; candidate `gb8-bp32-seq` app SHA256 `ad6123bb3c9a46cc9978361a2b410c34f0b3c2cb08ac725579154c53ae73db57`; install timestamp 01:22 PT, rollback via retained ESP OTA app slot; explicit gb6 artifact hash is listed in handoff.

- Overnight OTA rollback-gated GameBridge candidate and full install fallback: `mc_v3/gamebridge/bluepad32/artifacts/gb8-bp32-rbguard-20261207/`; hashes, strong linker symbol evidence, build command, test results, idle behavior and exact install action in `PROJECT_MEMORY/CART_CONTROLLER_HANDOFF_20261207.md`.

- Installed overnight GameBridge image `gb8-bp32-rbguard` (2026-12-07 01:35 PT), SHA256 `b62358e776f9b7606cfb584be01ef807b46a263c37d4aba8645056c7eb0eb965`; rollback previous app `gb8-bp32-seq` SHA256 `ad6123bb3c9a46cc9978361a2b410c34f0b3c2cb08ac725579154c53ae73db57`. Pending/idle readback evidence and physical acceptance procedure in `PROJECT_MEMORY/CART_CONTROLLER_HANDOFF_20261207.md`; PR #734 / main `ba1ff19`.

- Physical acceptance for pending `gb8-bp32-rbguard`: keep powered, connect each MOVONE once, wait 15s for both controllers plus cart link and `ota:valid`, then verify controls/gameplay; exact instructions and rollback fallback are in `PROJECT_MEMORY/CART_CONTROLLER_HANDOFF_20261207.md`.

- PR #734 parser-review correction: actual C test `mc_v3/gamebridge/bluepad32/tests/switch_reply_parser_test.c`; production helper embedded in `mc_v3/gamebridge/bluepad32/v3.7.0-controller-init.patch`; build script runs sanitizer test. Candidate app/merged/fallback binaries at `mc_v3/gamebridge/bluepad32/artifacts/gb8-bp32-rbguard-r2-20261207/`; hashes and safe rollback-to-stable install sequence in controller handoff.

- 2026-12-07 02:05 PT rollback baseline readback: GameBridge `gb8-bp32-seq`, OTA stable, IDs `[770301,770302]`, direct/proxy HTTP200. Corrected r2 remains available under `mc_v3/gamebridge/bluepad32/artifacts/gb8-bp32-rbguard-r2-20261207/`; handoff records exact OTA command.

- Installed parser-corrected GameBridge r2 2026-12-07 02:07 PT: `gb8-bp32-rbguard-r2`, app SHA256 `3bb8163446dec97e0fdb937b24aabd6011a528f933ddc5182cd4be296fbf443b`; 20s idle readback stays pending with pair IDs retained. Stable fallback gb8 app SHA `ad6123bb3c9a46cc9978361a2b410c34f0b3c2cb08ac725579154c53ae73db57`. Full report/test and single physical test in controller handoff.

- 2026-12-07 11:47 PT readback addendum: owner acceptance evidence (r2 long rumble/indicators extinguished; iPad mini Wi-Fi drops); OpenWrt read-only station/log snapshot (b4:18:d1:af:12:0c inactivity disconnect); WLED info/state (active 32×16, bri255, error null, 25,056 heap, 857mW); Opal SSH timeout. No new source, binary, secret, or device configuration written.

- 2026-12-07 12:09 PT: owner-confirmed Matrix data-wire reseat restored visible Matrix output. Live paired_readback at `mc_v3/gamebridge/mac/paired_readback.sh`: firmware `gb8-bp32-rbguard-r2`, pending, IDs 770301/770302 retained, c1/c2=[1,0], cart proxy1, sent291/fail51/drop0, boot nonce unchanged. No new artifacts/config or secret.

- 2026-12-07 12:10 PT acceptance receipt: Controller2 one-Home connect ~3s; both controller seats and cart proxy remained connected 24s; OTA `valid`, IDs retained, rollback counter0, drop0. Matrix visible after owner data-wire reseat. No new binary/config.

- 2026-12-07 13:08 PST: `mc_v3/tests/arcade_polling_test.mjs` executes extracted production poll functions against slow/single-flight/failing/success responses; passes in Node. Arcade `play/index.html` source now requests `arcade.js?v=142`. Scoped fix not yet installed; previous source v141 remains rollback target. Router diagnostics must target Opal `192.168.77.1` (not `.2`).

- 2026-12-07 13:12 PST: deployed Arcade assets on Opal `192.168.77.1`: `/www/mission-control-local/arcade.js` SHA256 `4d7284dd73b98394cc6e7dce2464f3d6e17f17b0178c0560b7d45d962ab013e2`; `/www/mission-control-local/play/index.html` SHA256 `0f0003a39251bcec5c21ec659ac7ad64f2f5bfabb1e4f67edcac2d98d32f7a68`; cache token v142. Rollback copies and hashes: `/root/cart-arcade-rollback-20261207-eaed3d7/`. Relay `control.hbnightflyers.com` was not changed.
- 2026-12-07 Cart throw analysis offline v0.1: branch `cart/throw-analysis-core-20261207`, `mc_v3/throw_analysis/core.mjs`, `mc_v3/throw_analysis/test.mjs`, `mc_v3/throw_analysis/evidence.json`, `mc_v3/throw_analysis/README.md` (work order, source/interface, tests, provenance and Claude next steps). No runtime installation. Music PR #721 unchanged.
- Cart throw analysis v0.2 PR #742: `mc_v3/throw_analysis/calibration.mjs`, `mc_v3/throw_analysis/pose_candidates.mjs`, `mc_v3/throw_analysis/test_geometry.mjs`, `mc_v3/throw_analysis/geometry_evidence.json` (synthetic-only geometry and pose candidates).
- Cart cross-client handoff: throw-analysis source now on main `72eeba0347113af45d718d1165a3f68d3adfe585` (#742), `mc_v3/throw_analysis/README.md`, all source/test evidence beside it; music separately `cart/iphone-live-preview-20261206` #721 at `a28899c1faecbe4b956015f259e5f6a2f5d1979d`, `mc_v3/iphone_live_preview/README.md`. Do not recover throw files from ChatGPT attachments. Keep lanes separate.
- Cart throw-analysis v0.3 offline branch `cart/throw-analysis-tracker-20261207`: `mc_v3/throw_analysis/tracking.mjs`, `mc_v3/throw_analysis/test_tracking.mjs`, `mc_v3/throw_analysis/tracking_evidence.json` (seeded tracker/crop; synthetic only), continuation in README.
- Throw analysis v0.3 #744 merged main `fdd8663b6b68db89e8bdf4053c4a01cd66e0f719`; canonical tracker, test and evidence in `mc_v3/throw_analysis/`; music #721 untouched.

- 2026-12-07 Opal uplink recovery: source configuration `/root/wireless.working_5g_20261206`, `/root/repeater.working_5g_20261206`; current pre-change rollback `/root/opal_network_rollback_20261207_144911/` containing `wireless.current`, `repeater.current`, both saved 5GHz backups, `SHA256SUMS`. Live restored Frontier 5 GHz sta1, BSSID d8:47:32:27:87:ff/channel 44; HBNF-Cart 2.4 GHz wlan0/channel 4 remains enabled. Verified 20/20 upstream pings and 20/20 Elite API requests.
- Cart throw v0.4: `mc_v3/throw_analysis/video_review.mjs`, `mc_v3/throw_analysis/test_video_review.mjs`, `mc_v3/throw_analysis/video_review_evidence.json`, `mc_v3/throw_analysis/example_disc_review.json`, `mc_v3/throw_analysis/example_form_review.json`, `mc_v3/throw_analysis/native/PoseClipReader.swift`, `mc_v3/throw_analysis/native/PoseExtractCLI.swift`, `mc_v3/throw_analysis/native/ThrowCapture.swift`; exact hashes/commands in README. Music #721 head `2e704b97006f52681ed873c449a691892a905a41`: `mc_v3/iphone_live_preview/native/Sources/PhoneLiveCore/CohesiveScenes.swift`, `mc_v3/iphone_live_preview/native/Tests/PhoneLiveCoreTests/SceneTests.swift`, `mc_v3/iphone_live_preview/native/iOS/PhoneLiveApp.swift`, `mc_v3/iphone_live_preview/native/tools/scene_samples.swift`, `mc_v3/iphone_live_preview/native/tools/contact_sheet.py`; branch README authority. Offline only. Temporary Library transfer files duplicate once exact Git verification passed; first transfer trashed.
- `PROJECT_MEMORY/LEDGER_ARCHIVE_20261207_1506.md`: exact full main ledger 0314c85b851f7ae895dcea0866f7d9e166f1757d before cap compaction; preserves concurrent Opal recovery and complete prior GameBridge snapshot.
- Cart both-lane latest handoff: throw v0.4 #746 merged main `0987b6de28f4158364a569029ebdf1606456814b`, `mc_v3/throw_analysis/README.md`; music #721 head `fd5a5a9038284f37e382465ff894166c96a090fa`, `mc_v3/iphone_live_preview/README.md` on `cart/iphone-live-preview-20261206`. Xcode direct-source mitigation files `native/iOS/PhoneLiveApp.swift`, `native/iOS/PhoneLive.xcodeproj/project.pbxproj`, `native/tools/build_apple_preview.sh` (under iphone_live_preview). Exact local hashes verified, all unique source in Git. Reproducible actual RGB samples via native/tools/scene_samples.swift and contact_sheet.py. No hardware/live modification.

- 2026-12-07 C2 menu-navigation correction: `mc_v3/gamebridge/gamebridge/gb_menu.h` per-seat menu edge detection and `mc_v3/gamebridge/test/menu_test.cpp` two-seat coverage; targeted test passes, build pending.

- 2026-12-07 both-seat menu firmware candidate: `mc_v3/gamebridge/bluepad32/artifacts/gb8-menu-both-seats-20261207/` stores OTA/merged candidate, SHA256SUMS, build instructions, stable gb8 rollback and installed-r2 rollback. OTA SHA256 `a01f433aeeddc7c181dddb172f0aa578667637142305c691de5586f34bb8e303`; source `3d1a98f`.

- 2026-12-07 installed both-seat GameBridge menu candidate: OTA upload HTTP 200, post-OTA `ota:stable`, boot nonce 3604963876, pairing IDs retained. Physical acceptance and controller reconnection pending; rollback binaries are in `gb8-menu-both-seats-20261207/`.

- 2026-12-07 physical follow-up for both-seat firmware: C1 reconnects after one Home press in ~8s following C2 connection; both navigated menu; C2 played Putting; game exited unexpectedly once and Matrix returned to idle. HTTP paths healthy during checks; hold-A power comparison and cause of earlier game exit remain unverified.

- 2026-12-07 installed GameBridge r3: PR #748/main `9cdc44b`; source `mc_v3/gamebridge/gamebridge/gb_logic.h`, identity `gb8-bp32-rbguard-r3`, focused test `mc_v3/gamebridge/test/logic_test.cpp`; OTA artifact SHA256 `80ec69820562d96d26915327465111195b3ed1db4df03976aac18b6ec144d57c`, files/build instructions and rollback r2 + stable-seq in `mc_v3/gamebridge/bluepad32/artifacts/gb8-bp32-rbguard-r3-solo-anyseat-20261207/`. Direct/proxy readbacks show ota stable and IDs `[770301,770302]`. Auth secret path `/Users/andrew/local-roots/work/gamebridge/.otakey` (value not stored).

- `PROJECT_MEMORY/LEDGER_ARCHIVE_20261208.md`: superseded duplicated GameBridge candidate and stale handoff notes moved to keep canonical LEDGER under 20,000 characters; current truth is in LEDGER.md and current session checkpoint.

## 2026-12-07 Cart pause candidate and Claude handoff
| What | Where / identity / retrieval |
|---|---|
| Claude Cart handoff | `PROJECT_MEMORY/CLAUDE_HANDOFF_CART_20261207.md`; installed vs candidate status, exact next actions, rollbacks, physical acceptance, 10-question retrieval audit. |
| 4-day main change index | `PROJECT_MEMORY/handoffs/MAIN_CHANGE_INDEX_20261204_07.md`; 214 `origin/main` commits and their first-parent changed paths, Pacific dates. |
| Current continuation prompt | `PROJECT_MEMORY/handoffs/NEXT_SESSION.md`; authoritative ordered next steps, complete prompt. |
| Elite pause source | `mc_v3/firmware_g165_pause/source/g165.cpp` SHA256 `9da751c2a87bfbed0990931c1d21a3611b6a40a4b4fd34b1de41b8c7be492de9`; games header `g164_games.h` SHA256 `433f166b46e591dd55717ef5125c5589c7d859d384189b8f3e5e1fe306411baf`; pause helper `hbnf_game_pause.h` SHA256 `bb2f81fb4ebfa12e99bec816d103026be8c891a7133b984f4b92a5f7aca961ec`. |
| Elite rollback source image | `mc_v3/firmware_g165_pause/source/rollback-fw_g164.bin`; SHA256 `aab448b6a4c3f3f3357785862f86b41ac4e65125378669cc495384f27a7237ea`; exact artifact copy from local `/Users/andrew/local-roots/work/layers/fw_g164.bin`. |
| Elite build/test instructions | `mc_v3/firmware_g165_pause/BUILD.md`, `build_candidate.sh`; copy-only, no flashing; current base link failure and exact measured IRAM overflows recorded. |
| Pause test evidence | `mc_v3/firmware_g165_pause/test/pause_state_test.cpp` 7/7; `source_contract_test.py` 6/6; GameBridge `test/logic_test.cpp` PASS for C2 Start on solo route. |
| GameBridge r4 OTA candidate | `mc_v3/firmware_g165_pause/artifacts/gamebridge-r4-pause-20261207/gamebridge-r4.ino.bin`, SHA256 `47a95f1c82f29d8d74a9ba23176b160128122a5480ca3a4b543d9f6d5b08d024`; merged image SHA256 `533bd4805a245bce7530bab870335c9bc343cf9ab250a5596146b4881f93645e`; not installed. Artifact `SHA256SUMS` includes r3/r2/stable-seq rollback binaries. |
| Related UI changes in current PR | `mc_v3/site/arcade.js` pause UI; `mc_v3/site/play/index.html` cache token v144, not deployed; `mc_v3/gamebridge/gamebridge/gb_logic.h`, identity r4 and logic test. |
| Previous 3–4 days | `PROJECT_MEMORY/LEDGER_ARCHIVE_20261207_PRE_PAUSE.md`, `CART_CONTROLLER_HANDOFF_20261207.md`, and `handoffs/MAIN_CHANGE_INDEX_20261204_07.md` preserve current/previous ledger state, detailed controller timeline, and changed-path map for all 214 main commits. |

| PR #750 merged receipt | Main commit `6022c7683b5b100df1fd68b8fe3206863528d016`; PROJECT_MEMORY check run 868 PASS; Layout guard run 659 PASS. Complete candidate and handoff files are present at paths listed above. No deploy/install. |

| PR #751 final closeout | Main merge `3c68fd404644adf4a2af4207ff437fc5a3c13bdd`; PROJECT_MEMORY check 869 PASS; Layout guard 660 PASS; Drive Cart STATE append verified. |

| iPad Cart tray route regression | `mc_v3/tests/cart_tray_route.mjs`; evaluates the production CARTURL expression for local Arcade, direct LAN, public HTTPS Arcade, HBNF home and Cart control host. | Source candidate only; not deployed.

- Opal reliability handoff 2026-12-07: `PROJECT_MEMORY/OPAL_NETWORK_ACCEPTANCE_HANDOFF_20261207.md`; live state, sanitized config hashes, exact hotspot-scan evidence, known safety limitation, existing rollback path and Claude continuation command. No runtime change.
- 2026-12-06 iPhone Live offline candidate: `mc_v3/iphone_live_preview/` (README.md controlling handoff; index.html byte SHA-256 171bf5a0e22be451eb17b04b83812a8ba3a0a93eef016794b0e30bbd2c5fcd14; test.mjs, browser_smoke.py; native/ Swift package, source, XCTest, iOS/PhoneLive.xcodeproj). Source commit 9ccb40f894cac0a497713c5f5a99da9606b928cf on cart/iphone-live-preview-20261206. All original source hashes read back; no native app signing, firmware, hardware, Opal/relay or public site changes. README next steps and blockers; not accepted or installed.
2026-12-06 iPhone Live native candidate exact path index:
- `mc_v3/iphone_live_preview/native/.gitignore`
- `mc_v3/iphone_live_preview/native/Package.swift`
- `mc_v3/iphone_live_preview/native/Sources/PhoneLiveCore/PhoneLiveCore.swift`
- `mc_v3/iphone_live_preview/native/Sources/PhoneLiveCore/TransportReference.swift`
- `mc_v3/iphone_live_preview/native/Tests/PhoneLiveCoreTests/CoreTests.swift`
- `mc_v3/iphone_live_preview/native/iOS/Info.plist`
- `mc_v3/iphone_live_preview/native/iOS/PhoneLive.xcodeproj/project.pbxproj`
- `mc_v3/iphone_live_preview/native/iOS/PhoneLive.xcodeproj/xcshareddata/xcschemes/PhoneLive.xcscheme`
- `mc_v3/iphone_live_preview/native/iOS/PhoneLiveApp.swift`
- Cart music PR721 v0.2: `mc_v3/iphone_live_preview/native/Sources/PhoneLiveCore/CohesiveScenes.swift`, `mc_v3/iphone_live_preview/native/Tests/PhoneLiveCoreTests/SceneTests.swift`, revised `mc_v3/iphone_live_preview/native/iOS/PhoneLiveApp.swift`, `mc_v3/iphone_live_preview/native/tools/scene_samples.swift`, `mc_v3/iphone_live_preview/native/tools/contact_sheet.py`; tested hashes and reproduction in README. Offline only.
- Music #721 v0.2 Xcode mitigation: revised `mc_v3/iphone_live_preview/native/iOS/PhoneLiveApp.swift`, `mc_v3/iphone_live_preview/native/iOS/PhoneLive.xcodeproj/project.pbxproj`, `mc_v3/iphone_live_preview/native/tools/build_apple_preview.sh`; exact hashes and checks in branch README. Package tests retained.
- `PROJECT_MEMORY/handoffs/CART_NEW_LANES_20261207.md`: regular Claude launch scope, starting refs, independent execution and cross-lane coordination; no new runtime.
- Music v0.2 #721 merged main `76c563882462eeba8da7db2e417cea23a7fbf786`; both `mc_v3/iphone_live_preview/` and `mc_v3/throw_analysis/` canonical main, handoff `PROJECT_MEMORY/handoffs/CART_NEW_LANES_20261207.md`.
- 2026-12-07 Throw analysis capture app: `mc_v3/throw_analysis/native/ios_app/` (ThrowCaptureApp.swift, Info.plist, build_throw_capture.sh) and `mc_v3/throw_analysis/native/ios_app/ThrowCapture.xcodeproj/` (project.pbxproj, `mc_v3/throw_analysis/native/ios_app/ThrowCapture.xcodeproj/xcshareddata/xcschemes/ThrowCapture.xcscheme`). Bundle id com.hbnightflyers.throwcapture. Not installed to any device; hand-written, unverified compile.
- Music v0.3 #756 original `65076739082168f66b05ae80aea7c456be8a645b`: `mc_v3/iphone_live_preview/README.md`, `mc_v3/iphone_live_preview/native/Sources/PhoneLiveCore/CohesiveScenes.swift`, `mc_v3/iphone_live_preview/native/Tests/PhoneLiveCoreTests/SceneTests.swift`, `mc_v3/iphone_live_preview/native/tools/contact_sheet.py`, `PROJECT_MEMORY/anim_previews/phone_v0.2_20scene_sheet.png` (20 scenes despite historical filename). Exact immutable source preserved. Local successful compile path reported `/Users/andrew/HBNF-iPhone-Live/native`; do not use old Downloads copy. Throw v0.6 #758 on main `28b50925e093c68dd969c71866a5f1b22a91ed5f`, capture app directory already indexed. See handoffs/CART_NEW_LANES_20261207.md.

- 2026-12-09 controller release continuity: handoffs/CART_GB10_SHORTCUTS_20261209.md; private Drive archive file ID 1iXVglFurfp1BptBtl71xia0Q324BullU, SHA256 b3711419d63389e6887e41fc232b1be13a0083113605160a50024ec1521387e2, companion README ID 1NGDPU73lPhLwz90N6GQvvtF-KrtwwOoO; obsolete #788 (draft, open, older base) must not be merged as current firmware. Archive contains exact original + candidate source, diagnostic captures, tests. Actual Mac candidate/rollback binaries + build reports retrieved, hash-verified, backed up separately: gb10-actual-build-20261209.zip, file ID 1luT5iOlVL-8uYusSEpNgROl74CBr94q2, SHA256 6c01443412a64e14dfe5c4ad207a139d72857aa421e348643b4d1baf0c747224, same folder.
- 2026-12-09 Throw analysis release checks: `mc_v3/throw_analysis/release_checks.mjs` (2D five-check engine), `mc_v3/throw_analysis/release_checks_3d.mjs` (3D rotation/wrist checks), `mc_v3/throw_analysis/review_render.mjs` + `mc_v3/throw_analysis/test_review_render.mjs` (human-review HTML renderer, refuses reports missing requiresHumanReview:true). PR #776, not yet merged.
- 2026-12-11 Throw analysis: PR #776 (release_checks_3d.mjs, review_render.mjs) MERGED (the 2026-12-09 entry above said "not yet merged" - superseded). Then PRs #830/#832 added 4 real joint-math checks to `release_checks_3d.mjs`: kineticChainSequencing3D, bracePlantTiming3D, xStepGeometry3D, headStability3D (43 tests). PR #833 validated all 6 checks against 2 real ground-truthed pose3d clips found on Andrew's Mac (log only, no code). PR #834 added a v0.7 section to `mc_v3/throw_analysis/README.md` documenting the full current check set. PR #835 fixed `review_render.mjs` to actually render the 4 new checks (CHECK_META previously omitted them entirely). PR #836 added a regression test for the setup.hand/plantFoot wiring through `reviewPose()`. All merged to main; see SESSION_LOG.md for full per-PR detail.
- 2026-12-11 Throw analysis vision reset: `mc_v3/throw_analysis/VISION_ROADMAP_20261211.md` (new, full citations/6-phase plan), `mc_v3/throw_analysis/README.md` (pointer header added). Branch `throw/vision-roadmap-20261211`, not yet merged.
- 2026-12-11 Throw analysis garage data: `mc_v3/throw_analysis/garage_data/throws-2.csv` (copy of Andrew's TechDisc export, staged from his Mac), `mc_v3/throw_analysis/garage_data/pose_techdisc_correlation_20261211.json` (join of pose/video clips to TechDisc rows by throw ID). `PROJECT_MEMORY/LEDGER_ARCHIVE_20261211_MUSIC.md` (compacted Music per-PR history, moved out of LEDGER.md to stay under cap).
- 2026-12-11 (2nd pass) Throw analysis account history: `mc_v3/throw_analysis/garage_data/throws_account_history_with_video_20261211.csv` (Andrew's full TechDisc account history filtered to throws with video, 1026 rows, pulled via Chrome with his authorization). `pose_techdisc_correlation_20261211.json` updated in place with 9 (was 6) real paired clips.
- Throw Phase E (2026-12-11/12, now 16 clips): `mc_v3/throw_analysis/garage_data/pose3d_new/` (18 real 3D pose extracts total, 16 of which score; added this batch: 1769896749/1771716142/1771716344/1773188777/1774398748/1778038544/1778965585/1778969373/1778970129/1780212615), `mc_v3/throw_analysis/validate_wrist_speed_vs_techdisc.mjs` (reusable validation script, fixed a stdout/console.error bug this batch), `mc_v3/throw_analysis/garage_data/wrist_speed_vs_techdisc_validation_20261211.json` (current result: r=0.812, n=16). Raw per-frame pose JSON lives only on Andrew's Mac (`~/Library/Mobile Documents/com~apple~CloudDocs/TechDisc Clips/pose-json/`) and in this repo's `garage_data/pose3d_new/`; not duplicated elsewhere. Andrew's own clip-fetching automation (`~/fetch_techdisc_clip.applescript` + `~/fetch_techdisc_clips.sh`) lives only on his Mac, intentionally not in this repo.

- Quick Round shared inline start component (in progress): `window.HBQuickRoundStart.mount(host, options)` in `mc_v3/site/me.js`; mounts on home Live and `/round/`; uses existing `hbnf_quick_round_upsert` RPC, no new file or schema.
- 2026-12-13 UDisc Main reconciliation: `public.hbnf_course_reference_points` active basket rows for holes 1-18; owner-open source `https://udisc.com/courses/huntington-beach-central-park-A9Fe/manage/v2/layouts/14840`; SQL update changed labels only for 12 active basket IDs; post-write readback all 18 labels A, lat/lon unchanged.
- Good Work R01 2026-12-13: canonical source parity at main `ba36eb0e4125c1148e70ce1d94ca306c7dc61a92`; production functions `job-search-ingest-public` v29 and `good-work-daily-digest` v26; rollback archive `good-work-cloudflare/supabase/rollback-snapshots/20261213-r01-source-reconcile/pre-v28-v25.tar.gz` (SHA-256 `38e17be711d081c9227612254141ad4710c87326145c5f791d3162b625669b8f`).

- Good Work 2026-12-13 R08 live-output evidence: production asset `/assets/index-qcafyt_F.js`, 683,053 bytes, SHA-256 `57a0c73d1bb40b9cea613ee9277b7db1ab2d9fbc2b53e43cc4e1bac0628f77e3`; prior stale tab bundle `/assets/index-CHn0BEZf.js`. Current UI source commit `f38a3f0`, `content-engine.js` blob `e0a7c1629d10daf0482d3e4040e402553e31904a`; source parity with Good Work main `f42a29f`. Shared status: STATE_Good_Work doc `1VZ5R9sNVUtRZ5jWvj2w6LHvdhe54nKeQUXPU4TvtdP0`.

- Quick Round release evidence 2026-12-13: merged commit `787c690d7d8db8ae8f6fa8453d22907e607a916b`; hbnf-arcade Version ID `457f99af-69ce-4ce1-b4cb-7c252ad966a2`; rollback file `~/local-roots/work/hbnf-arcade/worker_prev_quickround_787c690.js`; relay asset paths published: `/dash.js`, `/family.css`, `/holemap.css`, `/holemap.js`, `/index.html`, `/me.js`, `/messages.html`, `/play/index.html`, `/round/index.html`. Live verification URLs: `https://hbnightflyers.com/arcade/me.js?v=127`, `https://control.hbnightflyers.com/me.js`, `https://control.hbnightflyers.com/round/index.html`. Opal/cart installation is not recorded as complete.

- Layout Builder picker release 2026-12-13: Local Roots PR #472 / merge `ad11bd593e07a7426c0a580b36af7f061e7215e5`; source files `local-roots/app/public/hbnf-holes/studio/studio.js` and `index.html`; live path `https://localrootsdg.com/hbnf-holes/studio/`; live script size 184779 bytes; behavioral markers `qPointLabel`, `qcancel`, `qclear`; rollback is the prior Local Roots main deployment before `ad11bd59`.
- Quick Round tray follow-up 2026-12-13: source `mc_v3/site/me.js`; bundle builder `mc_v3/games/worker.py`; generated bundle `mc_v3/games/dist/worker.js`; public Worker `hbnf-arcade`; deployed Version ID `ee22fea1-55c3-4151-84e0-18a2f7ce3df8`; bundle marker hash `a26530f9cf`; rollback remains Version ID `457f99af-69ce-4ce1-b4cb-7c252ad966a2`. No secrets recorded.
- Quick Round normal-default repair 2026-12-13: source `mc_v3/site/me.js`, function `qrNative.load`; hbnf-arcade Version `d0c2518a-fb81-4729-8e57-713948b5dc3c`; rollback `fb085dfd-39db-48eb-98d8-f984f12ec395`; public path `https://arcade.hbnightflyers.com/me.js`. No secrets recorded.
- Responsive spacing pass 2026-12-13: HBNF source `mc_v3/site/family.css` and injected profile/menu styles in `mc_v3/site/me.js`; deployed hbnf-arcade Version `aa8b2e98-35de-4d6c-8130-dc8509d51e26`; companion Layout Builder source `app/public/hbnf-holes/studio/index.html` in Local Roots. No new files or secrets.
- Public round route repair 2026-12-14: bundle manifest source `mc_v3/games/worker.py` now includes `round/index.html`; hbnf-arcade Version `6d9358a4-6803-4c54-8a09-d37fe8498e58`; rollback `aa8b2e98`. No new files or secrets.
- UX implementation pass 2026-12-13: changed `mc_v3/site/me.js` (`qrTray`, `qrTrayOpen`, `qrTrayClose`, native tray event wiring), Local Roots `app/src/components/Shell.tsx` (`AdminMenu`) and `app/src/styles.css` (admin menu spacing/overlay rules). No new files or secrets.
- UX implementation release 2026-12-13: HBNF Worker Version `17dcf1c8-944c-44b7-932c-fec076d95946`; Local Roots Pages deployment `6876fc20.local-roots.pages.dev`; PRs #904 and #474. No new secrets. Rollback references recorded in LEDGER/SESSION_LOG.
- UX follow-up release 2026-12-13: PR #906 / merge `a68bfc483f79207dff9fd1d3a985fcb8746854ea`; hbnf-arcade Version `260a9cdf-00df-47f7-8504-45e8e8d2946d`; changed `mc_v3/site/me.js` `qrStartMount`. Rollback `17dcf1c8-944c-44b7-932c-fec076d95946`. No new secrets.
- Quick Round focus release 2026-12-13: PR #908 / merge `48d854a1e15c2abd6c43f63eb344c6d4694c6b85`; changed `mc_v3/site/me.js` `qrModeWire` and native tray state mode handling. hbnf-arcade Version `e19d0431-2590-4c79-9870-bedc0424c307`; rollback `260a9cdf-00df-47f7-8504-45e8e8d2946d`. No new files or secrets.
- D&U dialog release 2026-12-13: Local Roots PR #475 / merge `af4c20439cfa27af95a0eee93da91fac61e3c5a3`; source `app/src/pages/DyeStudioPage.tsx`; production Pages deployment `a2672275.local-roots.pages.dev`. No new files or secrets.
- Layout Builder clarity release 2026-12-13: Local Roots PR #476; source `app/public/hbnf-holes/studio/studio.js`; production Pages deployment `c9e3aed5.local-roots.pages.dev`; rollback prior production Pages deployment. No new files or secrets.
- Tablet navigation release 2026-12-14: Local Roots `app/src/styles.css`; PR #478 / merge `795596af`; production Pages deployment `450562a0.local-roots.pages.dev`; no new files or secrets.
- Quick Round picker correction 2026-12-14: `mc_v3/site/me.js` functions `qrNative.opts`, `qrNative.draw`, and `qrNative.add`; hbnf-arcade Version `c35ce4ed-6b17-44e7-980a-bec7f4d18a05`; no new files or secrets.
- Quick Round score integrity correction 2026-12-14: `mc_v3/site/me.js` functions `qrNative.removeAt` and `qrNative.move`; hbnf-arcade Version `666cb1c6-2be4-4b06-9bbc-4e9dcca1783f`; no new files or secrets.
- Quick Round score-entry usability correction 2026-12-14: `mc_v3/site/me.js` score table rendering and `qrNative.wire` keyboard handler; hbnf-arcade Version `f87bfff5-e119-4c1d-853c-a3eaed029120`; no new files or secrets.
- Quick Round modal focus-boundary correction 2026-12-14: `mc_v3/site/me.js` function `qrTray`; hbnf-arcade Version `e15c26c0-d786-41e9-bbbb-34ac33058eb2`; no new files or secrets.
- Local Roots admin-menu focus correction 2026-12-14: `app/src/components/Shell.tsx` `AdminMenu`; PR #479 / merge `71988cf5`; production Pages deployment `60459737.local-roots.pages.dev`; no new files or secrets.
- D&U design-detail dialog hardening 2026-12-14: `app/src/components/DyeDesignsPanel.tsx`; PR #480 / merge `1e96fd18`; production Pages deployment `f6399138.local-roots.pages.dev`; no new files or secrets.
- Local Roots Weather share-card dialog hardening 2026-12-14: `app/src/pages/WeatherPage.tsx`; PR #481 / merge `3ace53f2`; production Pages deployment `ff25dbbc.local-roots.pages.dev`; no new files or secrets.
- Events location prompt hardening 2026-12-14: `app/src/pages/EventsPage.tsx`; PR #482 / merge `0e96f7fd`; production Pages deployment `597c8562.local-roots.pages.dev`; no new files or secrets.
- Shared filter-sheet focus restoration 2026-12-14: `app/src/lib/useFilterSheet.ts`; PR #483 / merge `dd1ec2cb`; production Pages deployment `f1958ec9.local-roots.pages.dev`; no new files or secrets.
- D&U Dye Studio sheet focus correction 2026-12-14: `app/src/pages/DyeStudioPage.tsx`; PR #484 / merge `37d865bd`; production Pages deployment `d0927385.local-roots.pages.dev`; no new files or secrets.
- Legacy Stencil Studio overlay hardening 2026-12-14: `app/src/pages/StencilPage.tsx`; PR #485 / merge `1dfb934b`; production Pages deployment `4c465df9.local-roots.pages.dev`; no new files or secrets.
- Shared filter fallback focus correction 2026-12-14: `app/src/lib/useFilterSheet.ts`; PR #486 / merge `02d6742c`; production Pages deployment `187a8e99.local-roots.pages.dev`; no new files or secrets.
- Stencil overlay renderability correction 2026-12-14: `app/src/pages/StencilPage.tsx`; PR #487 / merge `30fa74aa`; production Pages deployment `c8ae3726.local-roots.pages.dev`; no new files or secrets.
- Weather normalization warning cleanup 2026-12-14: `app/src/lib/weatherUpstream.js`; PR #488 / merge `26aa03b3`; production Pages deployment `09c15726.local-roots.pages.dev`; no new files or secrets.
- Stencil overlay naming correction 2026-12-14: `app/src/pages/StencilPage.tsx`; PR #489 / merge `fa1e6750`; production Pages deployment `eed2af60.local-roots.pages.dev`; no new files or secrets.
- Studio route code-splitting 2026-12-14: `app/src/LegacyRoutes.tsx`; PR #490 / merge `a183e488`; production Pages deployment `28358f52.local-roots.pages.dev`; no new files or secrets.
- Quick Round tray interaction polish 2026-12-14: `mc_v3/site/me.js` selectors/styles in `LCSS`, `qrNative.add`, and `qrTrayOpen`; PR #930; hbnf-arcade Version `a78d614c-b315-4f2a-8a8f-85c92a223122`; rollback `e15c26c0-d786-41e9-bbbb-34ac33058eb2`. No new files or secrets.
- Shared HBNF sheet focus correction 2026-12-14: `mc_v3/site/sheet.js` functions `close`, `wire`, and global keydown handling; PR #932; hbnf-arcade Version `97928efb-9a1c-4948-aa7e-67e2757b1d33`; rollback `a78d614c-b315-4f2a-8a8f-85c92a223122`. No new files or secrets.
- Local Roots public navigation focus correction 2026-12-14: `app/src/components/Shell.tsx` public `Shell` navigation close/focus handlers; PR #491; production Pages deployment `cfd6eaf9.local-roots.pages.dev`; rollback `28358f52.local-roots.pages.dev`. No new files or secrets.
- Local Roots public navigation focus-containment correction 2026-12-14: `app/src/components/Shell.tsx` public `Shell` navigation key handler; PR #492; production Pages deployment `3e6ed87d.local-roots.pages.dev`; rollback `cfd6eaf9.local-roots.pages.dev`. No new files or secrets.
- D&U Dye Studio download-control correction 2026-12-14: `app/src/pages/DyeStudioPage.tsx` Save sheet and `app/src/dye-studio.css` `.ds-download`; PR #493; production Pages deployment `8169831b.local-roots.pages.dev`; rollback `3e6ed87d.local-roots.pages.dev`. No new files or secrets.
- HBNF Arcade popup hardening 2026-12-14: `mc_v3/site/arcade.js` functions `pop`, `closePop`, and `popFocus`; PR #937; hbnf-arcade Version `3be6c803-5e27-400f-9128-85bc226983c7`; rollback `97928efb-9a1c-4948-aa7e-67e2757b1d33`. No new files or secrets.
- HBNF Arcade pause/quit dialog hardening 2026-12-14: `mc_v3/site/arcade.js` functions `pauseOpen`, `pauseClose`, and `pauseFocus`; PR #939; hbnf-arcade Version `73d98ad0-2d01-4f60-b6a9-00a4b01de048`; rollback `3be6c803-5e27-400f-9128-85bc226983c7`. No new files or secrets.
- HBNF Arcade route-manifest correction 2026-12-14: `mc_v3/games/worker.py` `files` manifest; PR #941; hbnf-arcade Version `dfc9fe13-eb4f-4599-95fa-0b0caba0e262`; rollback `73d98ad0-2d01-4f60-b6a9-00a4b01de048`. No new files or secrets.
- HBNF Stats offline-fallback correction 2026-12-14: `mc_v3/site/stats/index.html` `local` fallback; PR #943; hbnf-arcade Version `97ca83d6-fe19-4dcc-ab05-b5206aa5b345`; rollback `dfc9fe13-eb4f-4599-95fa-0b0caba0e262`. No new files or secrets.
- `mc_v3/site/me.js`: shared HBNF menu/Quick Round mutual-exclusion behavior; release follow-up 2026-12-14.
- `mc_v3/site/me.js`: live-board Quick Round entry-point label; release follow-up 2026-12-14.
- Local Roots `app/src/components/Shell.tsx`: shared public mobile-navigation close/focus behavior; release follow-up 2026-12-14.
- `mc_v3/site/me.js`: shared HBNF site-menu focus restoration; release follow-up 2026-12-14.
- `mc_v3/site/me.js`: shared HBNF site-menu initial focus and Tab/Shift-Tab containment; release follow-up 2026-12-14.
- `mc_v3/site/me.js`: shared HBNF site-menu ARIA state/modal semantics; release follow-up 2026-12-14.
- `mc_v3/site/me.js`: shared HBNF site-menu `aria-controls` relationship and stable overlay id; release follow-up 2026-12-14.
- `mc_v3/site/me.js`: HBNF right-edge Cart/Quick Round non-overlap positioning; release follow-up 2026-12-14.
- `mc_v3/site/me.js`: short-viewport HBNF Cart/Quick Round separation rule; release follow-up 2026-12-14.
- `mc_v3/site/me.js`: Quick Round open-state suppression of competing Cart/edge controls; release follow-up 2026-12-14.
- `mc_v3/site/me.js`: menu-to-Quick-Round ARIA state transition; release follow-up 2026-12-14.
- `mc_v3/site/admin/index.html`: styled merge confirmation dialog and `askMerge` handler; release follow-up 2026-12-14.
- Local Roots `app/src/components/DecisionDialog.tsx`, `app/src/pages/AdminPage.tsx`, `app/src/pages/DuAdminPage.tsx`, `app/src/styles.css`: shared admin decision-dialog standardization; release follow-up 2026-12-14.
- Local Roots `app/src/pages/AdminPage.tsx`, `app/src/pages/DuAdminPage.tsx`: explicit button-type semantics; PR #496; merge `25e3b21d8a79b38fd5f6faa893acf7e7258dc453`; production asset readback `index-Dh_z1LOK.js`; rollback `310625b0.local-roots.pages.dev`.
- Local Roots `app/src/pages/AdminPage.tsx`, `app/src/pages/DuAdminPage.tsx`: remaining explicit form-action semantics; PR #497; merge `c425161d5942d1a4fac15fb272d1293bd8a074b3`; live asset `index-p39jujjl.js`; rollback prior `index-Dh_z1LOK.js` deployment.
- HBNF `mc_v3/site/me.js`: durable Quick Round mode state in `qrNative.draw`, `qrNative.wire`, `qrModeWire`; hbnf-arcade Version `34c4f713-b606-4e7d-af05-5ab5020cbdcd`; live marker hash `c52377c5d8`; rollback `/Users/andrew/local-roots/work/hbnf-arcade/worker_prev_qr_mode_20261213220624.js`.
- HBNF `mc_v3/site/me.js`: render-owned Quick Round Finish round action in `qrNative.draw`; hbnf-arcade Version `1bb87338-ef76-4550-ad06-7dbee370f6f1`; live marker hash `2f020e1f8f`; rollback `/Users/andrew/local-roots/work/hbnf-quick-round/worker_prev_qr_finish_20261213220858.js`.
- HBNF `mc_v3/site/me.js`: Quick Round score-mode prerequisite guard in `qrNative.draw`; hbnf-arcade Version `1cbfbcaa-a18e-4246-9379-bb30134917c3`; live marker hash `24204cb7c1`; rollback `/Users/andrew/local-roots/work/hbnf-quick-round/worker_prev_qr_guard_20261213220934.js`.
- HBNF `mc_v3/site/me.js`: Quick Round tee/basket summary refresh in `qrNative.wire`; hbnf-arcade Version `2e09ccc1-7951-43de-b0a2-ab37e8b4e4f2`; live marker hash `3259d6f150`; rollback `/Users/andrew/local-roots/work/hbnf-quick-round/worker_prev_qr_summary_20261213221012.js`.
- HBNF `mc_v3/site/me.js`: actual rendered Quick Round panel dialog semantics in `qrNative`; hbnf-arcade Version `371c470f-7ce8-4466-b863-17f0bd7d5e59`; live marker hash `df84441bf7`; rollback `/Users/andrew/local-roots/work/hbnf-quick-round/worker_prev_qr_dialog_20261213221038.js`.
# 2026-12-14 | Local Roots PR #498 | `app/public/hbnf-holes/studio/studio.js` Quick Round `qmode`, `qMoveHole`, drag/drop listeners and score remapping; `app/public/hbnf-holes/studio/index.html` `.qdrag` styling; merge `7785176141a6dfa052718629ca0fa29d24a83c53`; rollback is prior Pages deployment.
# 2026-12-14 | Local Roots PR #499 | `app/public/hbnf-holes/studio/studio.js` touch reorder listeners and `qTouchFrom`; merge `05c9111971d2ef172d41f12bb13a813c4bc35fce`; rollback is the PR #498 Pages deployment.
# 2026-12-14 | Local Roots PRs #500/#501 | `app/public/hbnf-season/page.js` empty-live Score age guard; `app/public/hbnf-season/index.html` `page.js?v=2` cache-bust; merges `f13d8fd2929e22c4179c4cadb399e87de39a3e04` and `0a0602f64b9d4120154d1c51eda2c75465dcc007`; rollback is the prior Stats Pages deployment.
# 2026-12-14 | Local Roots PR #504 | `app/src/pages/StencilPage.tsx` shared modal structure for Save/source-picker/recipe-match dialogs; merge `37ab3c159602ee110b0c2be7d405dfdcea571606`; live scoped guard 54 runs/0 failures; rollback is the pre-#504 Pages deployment.
- 2026-12-15: Quick Round regression check `scripts/test-quick-round.mjs` (model checks with `--model`; Playwright journey for iPhone, iPad, desktop on a routed copy of the home page) and fixture `scripts/fixtures/quick-round-course.json` (Layout Builder aliases and point pins); run by `scripts/deploy/arcade.sh` after the layout guard.
- 2026-12-15: Quick Round expiry and History: SQL `mc_v3/sql/quick_round_history_20261215.sql` (columns `last_activity_at`, `edit_key_hash`, `cur`; functions `hbnf_quick_round_upsert` 8 args, `_delete`, `_history`, `_feed`, `_layout(p_id)`), checks `..._test.sql` (run inside the migration, rolled back), rollback `..._rollback.sql`; me.js `qrStore` (expiry, keys in localStorage `hbnf_quickround_keys_v1`, pending closes `hbnf_quickround_pending_v1`), tray History view, `qrLayoutShim` (sends the round id to holemap's layout call).
- 2026-12-19: `mc_v3/throw_analysis/personal_baseline/` (README, quality, events, reference, compare, feedback, playback, test); branch `throw-analysis/personal-baseline-scaffold`, source `9ed9c70ee380`; offline scaffold only.

- 2026-12-20: `mc_v3/throw_analysis/personal_baseline/handedness.mjs` reviewed-hand and exclusion gate, source b0989273, offline only.

- 2026-12-20: `mc_v3/throw_analysis/personal_baseline/garage_import.mjs`, `reviewed_events.mjs`, `test_garage.mjs`; offline importer and event adapter.

- 2026-12-20: `mc_v3/throw_analysis/native/cached_extract.py` offline cache-backed native extractor entry point; local cache module from private bridge #308.

- 2026-12-20: `mc_v3/throw_analysis/native/cloud_reuse.py` validates fresh private Drive metadata for known artifact reuse.

- `mc_v3/throw_analysis/personal_baseline/confidence.mjs`: explicit joint confidence gate.
- `mc_v3/throw_analysis/personal_baseline/test_intervals.mjs`: synthetic interval and confidence regression.

- `mc_v3/throw_analysis/personal_baseline/test_downstream.mjs`: interval and confidence regression tests.

- 2026-12-20 | Throw Analysis AP3D research: upstream github.com/calvinyeungck/AthletePose3D (license/README.md); publisher Drive pose_2d.zip ID 13ISVY8G_NxrwLWFdxyTlOUhSyxVJsd93. Private bridge tasks tasks/ap3d-range-probe-20261220.sh (#342) and tasks/ap3d-independent-benchmark-20261220.sh (#343, failed transport), tasks/ap3d-independent-benchmark-64k-20261220.sh (#344, failed transport), tasks/ap3d-drive-transfer-diagnostic-20261220.sh (#345, quota proof), tasks/ap3d-owned-drive-probe-20261220.sh (#346, failed), tasks/ap3d-owned-drive-recovery-20261220.sh (#347, verified placeholder), tasks/ap3d-gdown-owned-preflight-20261220.sh (#348, pending). Owner-only Drive copy ID 1oBY4qgmDTZdSPfIah2g4QhBkSFIg5Zk6, SHA-256 1cfa8a7b03f7eb35d3b14020e5a1ca452e040e7bbcd6fb42e2a81eb49bb572db; originals not shared. Planned private Mac artifact /Volumes/T7 1TB - Etc/MacBridgeArtifacts/ap3d-open4-20261220/validation.json (not verified yet). No data shared.

- 2026-12-20 | AP3D private authenticated download/benchmark source: oookkkaaayyy/hbnf-mac-bridge/tasks/ap3d-owned-download-benchmark-20261220.sh (#349); external research root /Volumes/T7 1TB - Etc/MacBridgeArtifacts/ap3d-open4-20261220 (gdown-venv verified via #348; archive and validation.json pending). No public exports.

- 2026-12-20 | AP3D external 2D pilot V3 #349: private SSD `/Volumes/T7 1TB - Etc/MacBridgeArtifacts/ap3d-open4-20261220/validation.json`, `samples/*.overlay.jpg`, source ZIP; native benchmark source `oookkkaaayyy/hbnf-mac-bridge/tasks/ap3d-owned-download-benchmark-20261220.sh`; motion metadata audit `tasks/ap3d-classified-throw-sample-20261220.sh` (#351). No image redistribution.

- 2026-12-20 | Motion mapping evidence: Mac bridge `tasks/ap3d-verify-image-association-20261220.sh`, issue #352 verified original 2D COCO split folders lack action names. Need original raw trial index for rotational subset.
- 2026-12-21 | AP3D private post-merge evidence: bridge task `tasks/ap3d-existing-artifacts-audit-20261221.sh` (#357); SSD `/Volumes/T7 1TB - Etc/MacBridgeArtifacts/ap3d-open4-20261220/outlier-audit-20261221/` has `audit.json` and six `image_*.audit.jpg` overlays. No redistribution. Receipt #357 includes verified source IDs/hashes.

- 2026-12-21 | Corrected AP3D metrics receipt: V3 job #359, existing validation.json on private external SSD; task script `oookkkaaayyy/hbnf-mac-bridge/tasks/ap3d-corrected-metrics-20261221.sh`; no dataset or image redistribution. Canonical summary in `continue/throw-analysis.md`.

- 2026-12-21 | Corrected AP3D metrics receipt: V3 job #359, existing validation.json on private external SSD; task script `oookkkaaayyy/hbnf-mac-bridge/tasks/ap3d-corrected-metrics-20261221.sh`; no dataset or image redistribution. Canonical summary in `continue/throw-analysis.md`.

- 2026-12-21 | Private visual review copies of six existing AP3D audit overlays: Google Drive owner-only folder `MacBridgeArtifacts/AP3D_overlay_visual_review_20261221` (folder ID `11HLSd2cLCfTEyWR7ega9nFA8SFoybzYC`), files `image_01.audit.jpg` through `image_06.audit.jpg`; V3 #367 receipt `https://github.com/oookkkaaayyy/hbnf-mac-bridge/issues/367#issuecomment-7907345531`. No source dataset copied.

| Shared player account claim foundation | HBNF Supabase migration source (not applied): `mc_v3/sql/20261221_shared_account_claims_foundation.sql`; regression coverage: `scripts/test-tag-challenge.mjs`; branch `shared-accounts-foundation-20261221` | Claim association keyed by auth user UUID and arcade player UUID; pending only until trusted approval. Profile RPC reads the existing official tag table; trusted reviewer RPC delegates corrections to the existing tag setter and rejects stale revisions or a number held by another player. Regression coverage: `scripts/test-tag-challenge.mjs` and `scripts/test-player-account.mjs`. Migration remains unapplied. |

| Account claim reviewer function | `supabase/functions/arcade-account-claim-review/index.ts` | Nondeployed HBNF Supabase Edge Function; trusted app_metadata role `hbnf_account_reviewer`; uses built-in Supabase environment secret names, values not stored in repository |
| Account claim reviewer policy | `supabase/functions/arcade-account-claim-review/policy.mjs` | Requires app_metadata role; constrains decisions to approve/reject and auth-user UUID only |

| HBNF OAuth sign-in/consent page | `oauth-consent.html`, `oauth-consent.js`; tests: `scripts/test-oauth-consent.mjs` | Nondeployed passwordless HBNF sign-in and OAuth consent; session persists in browser; requires OAuth Server and email redirect settings before use |

| Public HBNF player account/claim screen | `player-account.html`, `player-account.js`; test: `scripts/test-player-account.mjs` | Persistent passwordless sign-in and pending UUID claim; approved profile uses existing tag authority. HBNF PR #1044 branch preview rendered on desktop and 390×844 mobile in connected Chrome, no horizontal overflow. Exact source commit `09138b7` rendered after copy removal at desktop 1710×650 and mobile 390×844, no overflow; email and sign-in-link remain. Local Roots PR #512 source `app/src/pages/PlayerAccountPage.tsx` commit `17e7fb8`; exact Pages preview `34265e43.local-roots.pages.dev/account` rendered at desktop/mobile with site-styled sign-in button and corrected title. Previous CI #1417 passed on `c7bd598`; no new run for `17e7fb8`. HBNF production claim table and account RPCs absent. Read-only Auth dashboard: Email enabled, Google/GitHub disabled, no custom OAuth/SMTP/email hook; public sign-in not configured. SSO/no-cost provider and authenticated flow remain open. |

- Local Roots shared-account PR #512: latest Cloudflare Pages preview `https://f5e66f5b.local-roots.pages.dev/account` (comment #7907686695, commit `c7bd598`, CI #1417 passed). `/account` title and sign-in screen rendered and verified. Branch preview `https://shared-accounts-foundation-2.local-roots.pages.dev`.
2026-12-22 Cloudflare worker routes localrootsdg.com/arcade/* (id a748d1a0bffb458993b8fb5a2d19aaaa) and dyedandunattached.com/arcade/* (id 06ef77ca209f4874a2ad3c8266215028) -> hbnf-arcade; rollback: delete the route. Mac nightly backup: ~/Library/Application Support/HBNF Nightly Backup/nightly.sh, launchd com.andrew.hbnf-nightly-backup 04:10; git mirrors on T7 Backups/HBNF/git, bundles also in Drive Backups/HBNF/bundles; status file last_backup.json.

- 2026-12-22 Layout history is automatic. Cloudflare worker hbnf-week-layouts (workers.dev subdomain azworker, cron */15, secret binding SUPABASE_SECRET_KEY, value only in Cloudflare) reads league_state, fetches each played week from UDisc, writes Supabase tables hbnf_week_layouts (one row per played week, 18 holes) and hbnf_hole_names (tee and basket position labels). Weeks with no event or no players are excluded. Local Roots studio.js (PR 513, v94) merges hbnf_week_layouts into Past layouts for any week the static files lack. Rollback: revert local-roots PR 513; worker can be disabled by removing its cron trigger. Handoff: data/glow/HANDOFF_LAYOUT_HISTORY_2026-12-22.md

- 2026-12-22 Layout Builder (local-roots, live at localrootsdg.com/hbnf-holes/studio, layout.hbnightflyers.com redirects there). PR 514 (v95): print sheet default title plus Open page fallback for iPad. PR 515 (v96): bsk:14-tall treated as bsk:14 through ALIAS in canon(), so the layout, print sheets and Lights guide show one Basket 14. PR 516 (v97): layout name saved in cloud state (hbnf_studio_state id layout-builder, data.name) and loaded on every pull, so all devices show the same name. PR 517 (v98): Past layouts team count, average and best come from Supabase RPC hbnf_week_summaries() (reads hbnf_player_round_scores) for weeks missing from rounds.json. Rollback: revert the PR.
- 2026-12-22 Supabase (project phcpbvuqibyarpfrftgx). Migration week_layouts_unnamed_holes: added column unnamed_holes jsonb to hbnf_week_layouts. The worker hbnf-week-layouts had been getting HTTP 400 on every save without it. Migration ingest_reads_udisc_tiebreak: hbnf_ingest_round_v1 now sets glow.weeks[date].tiebreakerWinner when UDisc ranks two teams 1 and 2 on equal relative score (the 2026-11-17 pattern). A plain T1 and T1 tie in the UDisc export carries no winner and still needs a manual tiebreakerWinner (the 2026-11-24 and 2026-12-22 pattern). Migration week_summaries_rpc: function hbnf_week_summaries(), executable by anon.
- 2026-12-22 Data edit, owner approved: league_state glow.weeks 2026-12-22. tiebreakerWinner set to UDISC_20261222_03 (Jacob and Jason won the tiebreak). Team UDISC_20261222_01 (Andrew and Kyle) hole 4 set to 3 and strokeTotal to 51 so the tie at -5 matches UDisc (owner chose 3 over the 2 he believes was scored). Round ingested into hbnf_player_round_scores. hbnf_studio_state layout-builder name set to 12.22.26 Glow.

- 2026-12-23 Layout Builder (local-roots PR 518, studio.js v99): per-hole mando and OB. Each layout slot carries an optional fx field (m: L, R or D for left, right, double mando; o: H hazard or B true OB), set from Edit on the hole. It is saved with the layout in hbnf_studio_state and never applies to other holes or dates. Quick Round holes carry the same fx field in hbnf_quick_rounds. The players' sheet prints the tags beside the basket name from the slot, not from map-wide marks. Rollback: revert PR 518.
- 2026-12-24 | Throw analysis expert-knowledge plan and corpus: `PROJECT_MEMORY/throw-analysis/PLAN.md`, `EXPERT_CORPUS_DIRECTION.md`, `expert_corpus/seed_sources.json`, `expert_corpus/timestamped_udisc_v0.json`. Drive `MacBridgeArtifacts/expert-corpus/discovery` holds the 496-video candidate list. Mac Bridge tasks in oookkkaaayyy/hbnf-mac-bridge: `expert-corpus-discover-20261224-c4.sh`, `throw-foundation-audit-20261224-e1.sh`.
- 2026-12-24 | Throw analysis Phase 0 corpus on Drive `MacBridgeArtifacts/expert-corpus/`: `discovery/` (496-video candidate list), `captions/` (209 videos: vtt captions and caption_index.jsonl with chapters), `segments/` (segments.jsonl 2805 tagged windows, census_v0.json). Mac Bridge tasks `expert-corpus-captions-20261224-g1.sh`, `expert-corpus-segments-20261224-h1.sh`.
- 2026-12-28 | Throw analysis corpus on Drive `MacBridgeArtifacts/expert-corpus/`: `segments/segments_v1.jsonl` (tagger v1), `segments/review_batches/` (6 review batches plus claims_batch_1.json, claims_batch_2.json), `claims/` (matcher output). Mac Bridge tasks `expert-corpus-segments-20261224-j1.sh`, `expert-corpus-match-20261228-k4.sh`.
- 2026-12-28 | LR event DB objects (Supabase wtymjxscneufjlkkywyg): tables lr_coverage_watchlist; views lr_coverage_report, lr_coverage_overview, lr_review_digest, lr_hidden_stale_events; column lr_events.pin_visible; lr_public_events() hides unpinned upcoming events unconfirmed 21 days; lr_publication_policy v3; migrations lr_coverage_watchlist, lr_public_events_freshness_visibility; scheduled task trig_018hwTcnMptPRi9vn6MfXtM5 (Thu task trig_01EWqTB4nNJ7e8L2ZKLF7eFG deleted).
- 2026-12-30 | Throw analysis plan v5: `PROJECT_MEMORY/throw-analysis/PLAN_v5.md` (copy of Drive `MacBridgeArtifacts/expert-corpus/THROW_PLAN_v5_grounded.md`), old continue text `throw-analysis/continue_archive_20261230.md`. Unattended Mac pipeline: `~/hbnf-tools/worker.sh`, `scan.py`, `stages/hi.py`, `stages/s345.py`, LaunchAgent `com.hbnf.pipeline`; status Drive `expert-corpus/pipeline_status.json`, failure marker `pipeline_failed.json`, results `analysis/`. Mac Bridge tasks `throw-scan-20261228-y1`, `throw-pipeline-install-20261229-z3`, `throw-stages345-20261229-a1`, `throw-s345-patch-20261229-a2`, `throw-rescan-fix-20261229-c2`, `throw-harden-20261229-d1`, `throw-p0-facts-20261230-e1`.
- 2026-12-30 | Throw phone page: source `mc_v3/throw_web/`, Cloudflare worker `hbnf-throw` (free, account e3bc6b78f1104fa0c2a01245084594cf) at https://hbnf-throw.azworker.workers.dev, deployed by Mac Bridge task `throw-deploy-20261230-h8`; plan `PROJECT_MEMORY/throw-analysis/PLAN_v6_2.md`, contract `throw-analysis/CONTRACT.md`; Drive code `MacBridgeArtifacts/expert-corpus/code/`; TechDisc clips Drive folder id 17MzOKqHUMVbHznpNiNzf3Nzl6YQl694b.
- 2026-12-30 | Throw page v5 deployed to worker `hbnf-throw` (version throw-f8555c4ee3ed) by Mac Bridge `throw-v5-20261230-h11`; source `mc_v3/throw_web/` (index.html is Drive code/index_v5.html), WebKit test `mc_v3/throw_web/test_webkit.mjs`, evidence Drive `expert-corpus/analysis/webkit_h10.json`, `webkit_h11.json`.
- 2027-01-01 owner-dashboard v9 (local-roots #523): Supabase usage from Management API v2 usage meters (alpha; billing counters, not logs); edge secret name USAGE_API_TOKEN (set 2027-01-01; SUPABASE_ prefix is reserved). owner_dash_notes supabase_recorded no longer read.
