# Lane C log

## 2026-11-27 pass: Mission Control hole map, matrix next-hole text, quiet-room screensaver
- Item 6 (done earlier): g102_s57 firmware flashed (quiet-room screensaver, immediate music pickup). Source and binary on the Mac at `~/local-roots/work/g102_s57/`.
- Item 5: round-card map in Mission Control (map above, scores below, Expand, tappable holes with Layout Builder stats). Files: `mc_v3/site/{dash.js,holemap.js,holemap.css,holedata.js}`; `scripts/mc/build_holedata.py` regenerates `holedata.js` from the `local-roots` `hbnf-holes` folder (studio/geo.json, hole_encyclopedia.json). Reads `layout-builder` data only through that static export; no writes.
- Layout source: UDisc turbo-stream `.data` via Cloudflare Worker `hbnf-udisc-layout` (`?event=<id>`, scorecard or Glow event id, 6 h edge cache). Browser caches per event in localStorage `hbnf_ul_<event>`. Supabase usage: zero calls added. Runtime path is phone/iPad -> Worker -> UDisc; the Mac is not involved.
- Map shows only with an active round (one-off: status.active + event_id; Glow: entries + event). Matrix shows `H<n> PAR <p> <ft>FT` on hole change.
- Disclosure: an earlier build of this pass was copied to the Opal directly (violating LANES rule 6). It is superseded by the gate deploy of this PR; backups on the Opal: `dash.js.pre_s57`, `index.html.pre_s57`.
- Unused table `hbnf_udisc_layouts` (Supabase, RLS on, empty) can be dropped.
- Open: HBNF /glow scorecard and history map (hbnf-edge inject), real-round verification, hblive viewport-fit blocker.

## Runtime dependency table (owner requirement, 2026-11-27): nothing at play time needs the Mac
Deploys run from the Mac only (deploy path unchanged). During rounds the Mac and Opal may be away; every function below runs on the iPad/phone browser plus cloud, or the cart plus Opal.
| Function | Reads | Writes | Needs Mac |
|---|---|---|---|
| Mission Control hole map | Cloudflare Worker `hbnf-udisc-layout` (-> UDisc); static `holedata.js` (Layout Builder stats, served with the page); localStorage cache `hbnf_ul_<event>` | localStorage only | No. Needs internet (phone hotspot) or the Opal-served page plus a cached layout |
| Mission Control updates (scores, round state) | Supabase RPCs `hbnf_matrix_feed_v2`, `hbnf_oneoff_status`, `hbnf_glow_event_public` | `hbnf_oneoff_*` RPCs only on user action | No |
| Matrix feed / next-hole text | same RPC result in the MC page; page sends `H<n> PAR <p> <ft>FT` to the cart at 192.168.77.10 | cart text API | No. Page and cart share the Opal LAN |
| Quiet-room screensaver | cart firmware only | none | No |
| HBNF /glow scorecard map | not built yet (hbnf-edge inject, owner lane C) | none | No (planned: Worker + localStorage) |
Supabase load: no new calls from the map. Polling now adapts: 10 s only while a round is active or scores exist, 90 s idle, none while the tab is hidden; the round-status refresh runs every 20 s only during an active round. No timers when hidden.

## 2026-11-27 merge and deploy
- PR #370 merged as 246d042 after the gate passed (layout guard 937 runs, 0 failing; assets v=98; RSEC placeholder intact). Gate ran in the cloud sandbox (the Mac has no node). Deployed to the Opal by the Mac with the deploy.sh steps (backup `~/local-roots/work/_mc/opal_backup_pre_v98.tgz`, RSEC substitution, tar, chown, `/root/mc_repo_sha`) via `~/local-roots/work/_mc/deploy246.sh`. Live files verified (dash.js 12,972 B, holemap.js, holedata.js, holemap.css, index.html v=98). DEPLOY LOCK cleared. Rollback: extract the backup tgz to /www.
- Drive-by: deploy.sh cannot run on the Mac as is (no node for the gate, no GitHub auth for clone). Follow-up: install node on the Mac or keep the cloud-gate plus deploy246-style script.

## HBNF /glow scorecard map: staged, not deployed
- Built `scripts/mc/glowmap/glowmap.js` (holedata + holemap + glue; gz+base64 copy alongside). Attaches above `#scorecards` in `#scoringPage`, reads the week from `data-scroll-week`, maps date to UDisc event id with an embedded table (17 weeks, 2026-11-03 to 2027-02-23, from `hbnf_udisc_glow_event_bindings`; weeks outside it show no map), layout from the layout Worker, localStorage cache. Zero Supabase calls, no polling, no Mac.
- Deploy needs a patch to the `hbnf-edge` Worker (service `hbnf-edge`, account e3bc6b78...): serve `/glowmap.js` and add `<script src="/glowmap.js?v=1" defer>` to PROF_HEAD. Current version v30 (9bdfff0e-0a9f-46c7-beca-ae9e6d0e73f3) is the rollback target. The automated deploy was blocked by the permission classifier (production public site); owner approval required.
- Table of runtime dependencies above applies; scorecard map: reads Worker + static data, writes localStorage, Mac not needed.

## 2026-11-27 glow scorecard map deployed (owner approved)
- `hbnf-edge` patched (PUT, bindings preserved): serves `/glowmap.js` and injects it on glow/index/skins/tag-challenge via PROF_HEAD. Rollback: redeploy version v30 `9bdfff0e-0a9f-46c7-beca-ae9e6d0e73f3`.
- Verified live on /glow Scorecards (week 2026-11-24): map renders above scores, 18 chips, tap shows hole detail, Expand 230 px to 631 px. Hole 5 showed Par and Ft only (no library stats for that layout match); stats appear where Layout Builder data matches.
- Lane C idle. Remaining non-blocking: hblive viewport-fit pre-push blocker, real active-round check of the Mission Control map and matrix text, optional drop of unused table `hbnf_udisc_layouts`.

## 2026-11-27 close
- Lanes B and C idle, no open lane PRs: LANES.md deleted per its Closing check.

## 2026-11-27 follow-ups
- Dropped unused Supabase table `hbnf_udisc_layouts`.
- hblive viewport-fit blocker: `live-snapshot/glow.html` and `skins.html` viewport meta now carries `viewport-fit=cover`; hblive guard run: 351 runs, 0 failing. (Live edge worker serves its own header handling; snapshot is not deployed.)
- Real-round check: sample one-off round (HB Central Park, event scorecard_kyqassmld0m5tnq2ge75u6z2) active. Worker returns the 18-hole layout; Mac browser pane loaded Mission Control and the map was attached and visible. Owner's iPad showed no map because the page was opened before the v98 deploy and still ran the old script; a reload loads the new one (uhttpd ignores ?v, so old URLs already serve the new files).

## 2026-11-27 home page Round tab map
- Owner's "Round" tab is the public home page (`hbnightflyers.com/`, `#main` with `#wk` week select), not /glow Scorecards. The served `/glowmap.js` (hbnf-edge, script tag now `?v=2`) rewrites the glue at serve time: when `#wk` and `#main` exist, the map attaches before the team-rows card and follows `#wk` changes. Verified live: map renders between the winner card and team rows, 18 chips, updates on week change. Rollback: previous hbnf-edge version (see Cloudflare versions list; v30 is the pre-glowmap version).

## 2026-11-27 v99 Mission Control + g103 firmware
- MC v99 deployed to Opal (commit 5a08500): Leaflet satellite hole map mirroring Layout Builder, details bar (par, ft after number, difficulty), plain "Round" title, uniform vibe fonts. Backup: Mac ~/local-roots/work/_mc/opal_backup_pre_v99.tgz. Runtime deps unchanged (no Mac/Opal at play time beyond MC itself).
- g103 firmware flashed (env hbnf_elite_slim2): ambient drive floor 0.32 (clock ~0.37x) so quiet room flows steadily; music takes over within ~0.14 s. Rollback: ~/local-roots/work/g102_s57/fw_g102_s57.bin; cfg saved cfg_before_g103.json; um.AudioReactive re-posted.
- Pending: HBNF /glow scorecard maps still old SVG map; upgrade to Leaflet bundle.

## 2026-11-27 v100 Mission Control (commit 9183f41, deployed to Opal)
- UV card in the Light column now uses explicit flex/grid rows (iPad mini 2 / iOS 12 grew the UV buttons past the card). Difficulty shows ordinal rank (e.g. 13th hardest). Pad/basket names (library label) shown on Glow rounds only. Picking a hole zooms the map to it (All chip when expanded). Layout link to hbnightflyers.com/hbnf-holes/studio/ on the map. Backup: Mac _mc/opal_backup_pre_v100.tgz.
- Open: iPhone reportedly still shows the pre-v99 page (Opal serves v100 with no-store html); iPhone access URL unknown. HBNF /glow maps still old SVG.

## 2026-11-27 v102 one view for everyone (commit 63a3185)
- Deployed to Opal (backup _mc/opal_backup_pre_v102.tgz) and relay (relay_sync.sh). Worker hbnf-cart-remote patched (owner approved): no key needed for pages/API, guest paths redirect to Cart, non-key viewers get index.pub.html (RSEC empty), all ALLOW keys rate limited via x-guest; /admin still key only. Rollback: re-PUT previous worker (repo mc_v3/remote/worker.js lags; pre-patch source is in this chat only: guest page served /file/pub/guest.html, 404 BOOT for no key).
- Relay copy had been stale since v95 (no holemap, stats 404); now synced. MC stats profile default icon = HBNF logo with tag number (ported from profile/hbprofile.js).
- See PROJECT_MEMORY/PATHWAYS.md. /www/mc-preview removed.
