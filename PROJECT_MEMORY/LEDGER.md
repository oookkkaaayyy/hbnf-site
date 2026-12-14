# LEDGER: current truth, 2026-12-12 PT
Recompacted; full pre-recompaction snapshot at LEDGER_ARCHIVE_20261212.md. Exact pre-checkpoint ledger at LEDGER_ARCHIVE_20261209_1836_PRE_GB10.md (base 5812a5e01f427681cb62d5a52121c806ece36b9b). Prior archives retained. Verify device state before mutation.

## 0. Live snapshot
- hbnf | hbnightflyers.com v441, Version ID d7a8aa78-3dee-451c-9e79-694115ca3d5b (12-09, wind arrow fix + every-player tag prompt, deployed from main 31ab3fb) | rollback prior 6fcd9ce4-cc0f-495e-9276-3db90080a29e, then 5d2dc545, then 1fedce2a (v438); only sanctioned deploy is `wrangler deploy -c worker/hbnf-v441/hbnf.jsonc` from Andrew's own Mac terminal OR directly via the Cloudflare API MCP connection (approved 2026-12-09, see OWNER_RULES.md); GitHub Actions is BANNED as a deploy path.
- hbnf-edge | hbnightflyers.com, 12-04 14:00 admin removal | rollback 7934bd6d-4976-446f-af08-da7f72867b06; prev9 retained.
- hbnf-oneoff | 10535705-f1fe-480b-bf9d-fdf0b66fa9f3 | f0c44554.
- hbnf-arcade | arcade.hbnightflyers.com 903af5e2-1035-498f-a735-3d833a70b916 | rollback 1c427784-3cd2-4eba-8535-8c21ab92bad3.
- Relay | full publish 96e29a9 12-06 15:35; hbnf-cart-remote a3043a30 last explicit version | prior bundle d8f6da7a/cece3b1b, 7451ade.
- Elite | 192.168.77.10 WLED16.0.1 g164 (reports g163), on Opal LAN since 12-06 00:50 | fw_g163.bin via fl.sh.
- Opal | MC 96e29a9 + Arcade host 27b3cae; Frontier 5GHz sta1 BSSID d8:47:32:27:87:ff ch44, WAN 192.168.68.90; repeater auto=1/smart_reconnect=0 (12-09 16:15 PT, see Cart lane); HBNF-Cart wlan0 2.4GHz ch4, wlan1 5GHz (shares radio1 with Frontier uplink). Rollback /root/opal_network_rollback_20261209_1613/. Root cause fixed, live-verified clean restart, no client drops; sustained multi-hour field verification still pending.
- Opal captive-portal "Log In" sheet DISABLED 12-10 ~21:30 PT: root cause was 11-25 guest-Welcome gate whitelisting by IP in tmpfs, wiped by reboots, retriggering per join (Wi-Fi association healthy). `hbnf-cp-probe.lua` now always answers success, permanently. Verified live. Detail: WHERE_THINGS_ARE.md 12-10.
- GameBridge | gb10-rearm-scan-shortcuts-r1, OTA valid, both pads/cart connected, IDs preserved; owner verified Minus hold/tap all lighting incl UV after Aux restart (12-09 ~15:52). Private recovery archive/hashes: handoffs/CART_GB10_SHORTCUTS_20261209.md. Earlier r3 obsolete; verify current device before any change.
- Aux | SP803E 192.168.77.11: UV died silently 23:17 (UI said "on"), owner power-cycled; 2nd report, maybe real bug. Also offline 23:04. cfg def.ps=1, preset 250. NOT INVESTIGATED - WHERE_THINGS_ARE.md 23:17.
- HBNF DB | phcpbvuqibyarfrftgx, one-off guards + consolidated crons | backups above; cron_consolidate_matrix_cycle_on_demand.
- LR | localrootsdg.com Pages, #459 dashboard, Builder v91 | prior Pages deployments (Archive).
- D&U DB | wtymjsxcneufjlkkywyg, stencil-gen v10/dye v12/owner-dashboard v6 | stencil v8 unavailable, dashboard v5, integrity v14.
- Good Work | Cloudflare Pages goodworkgreatjob.com; current bundle index-qcafyt_F.js (683053 bytes, SHA-256 57a0c73d1bb40b9cea613ee9277b7db1ab2d9fbc2b53e43cc4e1bac0628f77e3; CF revalidated 12-13). Two loaded signed-in tabs show the Director guide with role-specific questions and posting evidence; an older tab still holds index-CHn0BEZf.js and was left untouched. R01 functions v29/v26 match canonical Good Work main at 15/15 files. No code deploy or data write in this live-output check.
- 11-22 historical workers archived; 12-04 deleted edge prev..prev8.
- AKS | private PROJECT_MEMORY canonical, conductor disabled | prior main/archive.

## 1. HBNF
### Live now
- 12-13 Quick Round foundation: PR #871 merged; shared start serves home and `/round/`; guard green. Public arcade Version `457f99af-69ce-4ce1-b4cb-7c252ad966a2`; Opal/cart untouched.
- 12-13 UDisc Main: owner-authorized target A for holes 1-18; updated 12 labels only. Coordinates/IDs/state unchanged; readback all A. Rollback labels retained in SQL history.
- Scoring, conflict-safe league_state, ace parity, stage/autoclose, provisional tags, backup/security audit done (#115/#147); B1 buyer tags DB done, caller pending.
- Jan-Dec season average to par, min max(3,ceil(40% rounds)); shared hbseason.js (#511, LR #433); winners/ties #516/518/519/523. Finals recommended Jan5 2027 top8 incl ties.
- Shared home/offline Stats, Tags/profile/picker/menu/cart tray, /_sb cache-first, casual next-hole map live. Admin404; Glow/Skins links removed.
- One-off wake/end live; Glow cron WED0-7,TUE23,daily18 UTC verified 12-04; conditional Matrix cron/hourly checks/idle guard live.
- Builder v91 geometry/stats/print; 107-point table, Glo sequence/guides optimized_glo_layout_2026-11-24.md / optimized_glo_light_guide_2026-11-24.md; layout150408 hole8 17 Short to Basket A physical8,274ft par3.
- 12-08 tag confirmation/live-at-scorecard-creation: PR #772 merged; unresolved players block finalization and live begins at UDisc scorecard creation.
- 12-09 remember-me/tag-input: PR #774 (squash fc1856bd) base flow; PR #775 (squash 8aaebb3f) widened to every player/round, prefilled, single-tap save.
- 12-09 ~23:48 PT: DEPLOYED LIVE, Version ID d7a8aa78-3dee-451c-9e79-694115ca3d5b (main @ 31ab3fb, incl PR #772-775). Wrangler clean. NOT yet runtime-tested against a live round.
### Open
- 2026-12-14: HBNF live UX parity follow-up released via PR #945 merge; hbnf-arcade Version `972aa70d-5728-4fd0-bc53-2c1e16bd7bd2`. Made the shared site menu and native Quick Round tray mutually exclusive, so opening one closes the other and prevents layered/cluttered controls. Source check, Worker generation, deploy, and live route readback passed. Rollback `97ca83d6-fe19-4dcc-ab05-b5206aa5b345`.
- 2026-12-14: HBNF Stats offline-fallback correction released from PR #943; hbnf-arcade Version `97ca83d6-fe19-4dcc-ab05-b5206aa5b345`. Replaced the missing `snap/index.html` destination with an honest styled connection/retry state and direct live-Stats link; normal connected Stats routing is unchanged. Live Stats shell returned HTTP 200 with recovery markers; worker build/diff checks passed. No Cart/Opal state changed. Rollback `dfc9fe13-eb4f-4599-95fa-0b0caba0e262`.
- 2026-12-14: HBNF Arcade route-manifest correction released from PR #941; hbnf-arcade Version `dfc9fe13-ebfe-4599-95fa-0b0caba0e262`. Published the existing Play, Stats, Admin, Messages, and dependent script assets that had been omitted from the Worker bundle. `hbnightflyers.com/arcade/play/index.html`, `/arcade/stats/index.html`, `/arcade/admin/index.html`, `/arcade/messages.html`, and corresponding arcade-host routes now all return HTTP 200; worker build and diff checks passed. No Cart/Opal state changed. Rollback `73d98ad0-2d01-4f60-b6a9-00a4b01de048`.
- 2026-12-14: HBNF Arcade pause/quit dialog hardening released from PR #939; hbnf-arcade Version `73d98ad0-2d01-4f60-b6a9-00a4b01de048`. Pause/quit now dismisses on Escape, contains Tab/Shift-Tab focus, and restores focus to the opener. Public and control Arcade bundles returned HTTP 200 with `pauseFocus` readback; syntax/diff checks passed. No Cart/Opal state changed. Rollback `3be6c803-5e27-400f-9128-85bc226983c7`.
- 2026-12-14: HBNF Arcade popup hardening released from PR #937; hbnf-arcade Version `3be6c803-5e27-400f-9128-85bc226983c7`. Shared challenge/opponent/game popups now dismiss on Escape, contain Tab/Shift-Tab focus, and restore focus to the opener. Live `/arcade/arcade.js` and control-domain bundle read back `popFocus` markers; syntax/diff checks passed. No Cart/Opal state changed. Rollback `97928efb-9a1c-4948-aa7e-67e2757b1d33`.
- 2026-12-14: Local Roots/D&U Dye Studio download-control correction released via PR #493 merge; production Pages deployment `8169831b.local-roots.pages.dev`. Replaced invalid nested button-inside-anchor markup in the Save sheet with one styled, keyboard-safe download link. Full `npm run build`, required CI checks, custom-domain HTTP 200, and lazy-loaded Dye Studio chunk readback passed. Rollback `3e6ed87d.local-roots.pages.dev`.
- 2026-12-14: Local Roots public navigation focus-containment correction released via PR #492 merge; production Pages deployment `3e6ed87d.local-roots.pages.dev`. Shared public mobile navigation now traps Tab/Shift-Tab while open, alongside Escape/outside dismissal and focus restoration. Full `npm run build`, required CI checks, and custom-domain HTTP 200/asset readback passed. Rollback `cfd6eaf9.local-roots.pages.dev`.
- 2026-12-14: Local Roots public navigation focus correction released via PR #491 merge; production Pages deployment `cfd6eaf9.local-roots.pages.dev`. The shared public mobile navigation now returns focus to its trigger on Escape, outside dismissal, and link activation, with explicit menu semantics. Full `npm run build`, required CI checks, and custom-domain HTTP 200/asset readback passed. Rollback `28358f52.local-roots.pages.dev`.
- 2026-12-14: Shared HBNF sheet focus correction released from PR #932; hbnf-arcade Version `97928efb-9a1c-4948-aa7e-67e2757b1d33`. All shared `.sheet` dialogs now contain Tab/Shift-Tab focus, restore focus to the opening control on close, and keep Escape/outside dismissal. Source syntax/diff checks passed; no Cart/Opal state changed. Rollback `a78d614c-b315-4f2a-8a8f-85c92a223122`.
- 2026-12-14: Quick Round tray interaction polish released from PR #930; hbnf-arcade Version `a78d614c-b315-4f2a-8a8f-85c92a223122`. The shared native tray now locks page scrolling while open, respects iOS safe-area padding, focuses the player/score entry control on open, visibly styles the finish action, and chooses the next unused hole number when adding holes. Source syntax/diff checks passed; no Cart/Opal state changed. Rollback `e15c26c0-d786-41e9-bbbb-34ac33058eb2`.
- 12-14: Local Roots studio route code-splitting released via PR #490 merge `a183e488`; Stencil and Dye Studio components are now lazy-loaded so non-studio routes avoid their code, with all existing paths preserved. Production Pages deploy `28358f52.local-roots.pages.dev`; domain tests/web build and release evidence passed. Legacy bundle fell below the 500 kB advisory threshold.
- 12-14: Local Roots Stencil overlay naming correction released via PR #489 merge `fa1e6750`; Save, source-picker, and recipe-match overlays now announce task-specific names instead of a generic dialog label. Production Pages deploy `eed2af60.local-roots.pages.dev`; domain tests/web build and release evidence passed.
- 12-14: Local Roots weather normalization warning cleanup released via PR #488 merge `26aa03b3`; removed duplicate precipitation fields without changing values. Production Pages deploy `09c15726.local-roots.pages.dev`; domain tests/web build and release evidence passed, and the duplicate weather-key warning is gone (only the existing chunk-size advisory remains).
- 12-14: Local Roots Stencil overlay renderability correction released via PR #487 merge `30fa74aa`; Save, palette, and match overlays now sit outside the hidden compatibility-controls container and can render when opened. Production Pages deploy `c8ae3726.local-roots.pages.dev`; domain tests/web build and release evidence passed.
- 12-14: Shared Events/Weather filter fallback focus correction released via PR #486 merge `02d6742c`; older Safari fallback sheets now contain Tab/Shift-Tab focus and Escape dismissal, matching native dialog behavior. Production Pages deploy `187a8e99.local-roots.pages.dev`; domain tests/web build and release evidence passed.
- 12-14: Local Roots legacy Stencil Studio overlay hardening released via PR #485 merge `1dfb934b`; open sheets now have dialog semantics, Escape/backdrop compatibility, focus restoration, and Tab/Shift-Tab containment. Production Pages deploy `4c465df9.local-roots.pages.dev`; domain tests/web build and release evidence passed.
- 12-14: Local Roots D&U Dye Studio sheet focus correction released via PR #484 merge `37d865bd`; open sheets now contain Tab/Shift-Tab focus while preserving Escape dismissal and focus restoration. Production Pages deploy `d0927385.local-roots.pages.dev`; domain tests/web build and release evidence passed.
- 12-14: Shared Events/Weather filter-sheet focus restoration released via PR #483 merge `dd1ec2cb`; the shared hook now restores focus to the opening trigger across native and Safari fallback close paths. Production Pages deploy `f1958ec9.local-roots.pages.dev`; domain tests/web build and release evidence passed.
- 12-14: Local Roots Events location prompt hardening released via PR #482 merge `0e96f7fd`; prompt now has Escape/backdrop dismissal, focus return, keyboard focus containment, and remains non-dismissible while location lookup is busy. Production Pages deploy `597c8562.local-roots.pages.dev`; domain tests/web build and release evidence passed.
- 12-14: Local Roots Weather share-card dialog hardening released via PR #481 merge `3ace53f2`; dialog now has explicit labelling, Escape/backdrop dismissal, focus return, and Tab/Shift-Tab containment. Production Pages deploy `ff25dbbc.local-roots.pages.dev`; domain tests/web build and release evidence passed.
- 12-14: Local Roots D&U design-detail dialog hardening released via PR #480 merge `1e96fd18`; dialog now has explicit labelling, Escape/backdrop dismissal, focus return, and Tab/Shift-Tab containment. Production Pages deploy `f6399138.local-roots.pages.dev`; domain tests/web build and release evidence passed.
- 12-14: Local Roots admin-menu focus correction released via PR #479 merge `71988cf5`; Tab/Shift-Tab now wrap within the open admin menu while Escape/outside-click dismissal remains active. Production Pages deploy `60459737.local-roots.pages.dev`; domain tests/web build and release evidence passed.
- 12-14: Quick Round modal focus-boundary correction released as hbnf-arcade Version `e15c26c0-d786-41e9-bbbb-34ac33058eb2`; Tab/Shift-Tab now wrap within the open tray, while Escape and backdrop close remain active. Live markers plus syntax/diff checks passed. No cart/Opal state changed.
- 12-14: Quick Round score-entry usability correction released as hbnf-arcade Version `f87bfff5-e119-4c1d-853c-a3eaed029120`; score inputs now expose explicit player/hole labels, table headers/rows carry scope semantics, and Enter advances to the next score field. Live marker readback plus syntax/diff checks passed. No cart/Opal state changed.
- 12-14: Quick Round score integrity correction released as hbnf-arcade Version `666cb1c6-2be4-4b06-9bbc-4e9dcca1783f`; hole removal and drag/touch reorder now reindex score rows with the hole, preventing silent score misassociation. Live bundle read back `removeAt`, `move`, and score-reindex markers; syntax/diff checks passed. No cart/Opal state changed.
- 12-14: Quick Round reference picker correction released as hbnf-arcade Version `c35ce4ed-6b17-44e7-980a-bec7f4d18a05`; picker choices are restricted to the selected hole's active tee/basket reference, created rows retain `hole_n`, and tray dialog title semantics are repaired. Live `arcade.hbnightflyers.com/me.js` read back the new markers. No cart/Opal state changed.
- 12-14: Local Roots tablet navigation follow-up released via PR #478 merge `795596af`; public nav switches to short labels and accessible compact menu by 820px, covering iPad mini portrait before crowding. Production Pages deploy `450562a0.local-roots.pages.dev`; domain tests/web build and release evidence passed.
- 12-14: Local Roots shared public navigation mobile slice released via PR #477 merge `4f03c59b`; compact menu now has 44px toggle, short labels, Escape/outside-click dismissal, link dismissal, and focus return. Production Pages deploy `4f38aadd.local-roots.pages.dev`; full domain tests/web build and release evidence passed. HBNF canonical docs entry pending this same task.
- 12-13 native Quick Round: persistent side tab opens native tray; REST reference read supplies normal defaults. Version `d0c2518a`; rollback `fb085dfd`.
- 12-13 responsive spacing: HBNF/LR spacing tightened for iPad mini/narrow screens. HBNF deployed Version `aa8b2e98-35de-4d6c-8130-dc8509d51e26`; rollback `e1c34fa0`.
- 12-14 public round route repair: added `round/index.html` to the hbnf-arcade bundle; deployed Version `6d9358a4-6803-4c54-8a09-d37fe8498e58`. Public `/arcade/round/index.html` returns 200; rollback `aa8b2e98`.
- 12-13 UX implementation release: Quick Round tray now has modal semantics, Escape/backdrop close, focus return, and body scroll containment; Local Roots admin menus now have stable spacing, outside-click/Escape close, and focus return. HBNF deployed Version `17dcf1c8-944c-44b7-932c-fec076d95946` (rollback `6d9358a4-6803-4c54-8a09-d37fe8498e58`). Local Roots production Pages deploy `6876fc20.local-roots.pages.dev` (rollback prior production Pages deployment; source merge `af57c697`). Live HBNF/LR route readback 200. No physical/cart state changed.
- 12-13 UX follow-up: removed the duplicate inline Quick Round name/start flow so home and `/round/` entry points open the native tray directly. PR #906 merged as `a68bfc483f79207dff9fd1d3a985fcb8746854ea`; hbnf-arcade Version `260a9cdf-00df-47f7-8504-45e8e8d2946d`; rollback `17dcf1c8-944c-44b7-932c-fec076d95946`. Public round route remains 200; no physical/cart state changed.
- 12-13 Quick Round focus pass: added explicit Build holes / Enter scores modes inside the native tray, hiding unrelated controls in each mode while preserving existing state and persistence. PR #908 merged as `48d854a1e15c2abd6c43f63eb344c6d4694c6b85`; hbnf-arcade Version `e19d0431-2590-4c79-9870-bedc0424c307`; rollback `260a9cdf-00df-47f7-8504-45e8e8d2946d`. Live `me.js` contains `qrn-mode`, `mode-score`, and `Enter scores`; round route 200.
- 12-13 D&U dialog hardening: Dye Studio sheets now use dialog semantics, focus entry/return, Escape cancellation, and accessible labels. Local Roots PR #475 merged as `af4c20439cfa27af95a0eee93da91fac61e3c5a3`; full domain/web build checks passed; production Pages deployment `a2672275.local-roots.pages.dev`. No data or physical workflow changed.
- 12-13 Layout Builder clarity pass: removed redundant Move earlier/Move later controls, made dot-drag reorder explicit, and preserved user-facing basket numbering. Local Roots PR #476 merged; required Domain/web, Cloudflare Pages, and release-evidence checks passed; production Pages deployment `c9e3aed5.local-roots.pages.dev`. Rollback is the prior production Pages deployment. No data or physical workflow changed.
- 12-08 Glow verifies weekly sync, live board/map, DB load; next casual round end timings. Owner grades Stats/Tags/picker/first load/profile/live views; real iPhone Apply + print guide on course; confirm basket variants/lengths in UDisc, Path-by-16 approximate, not field-verified. Finals format owner-adjustable.
- 12-08: UDisc sync stuck appearance self-resolved (export was empty, not a pipeline bug); pull-tags confirmed operational; owner-device shared identity (me.js hbnf-owner-device) merged PR #768, live on relay control.hbnightflyers.com/me.js; NOT yet on hbnf-arcade Worker (no CLOUDFLARE_API_TOKEN) or Opal's MC copy (no LAN path).
- Staged laneb-g74 glow.html draft and scripts/buy-tag.mjs not deployed. hbnf_cart_bridge_report_v1 SECDEF_AUDIT_20261123.sql needs approval. DB hbnf_season_standings_v1 different round definition; reconcile.
- Whole-site new-user pass, page-by-page guard, Stats/Tags visual review, owner cookie/cart drawer; use scoped policy (prior full MC timeout).
- Tee Mylar v2 / vinyl v1 fit trials unverified. Apply after stake seated.
- 12-08 Glow Doubles tag-swap fix (harley<->fox, 2026-12-08) in hbnf_current_tag_entries/hbnf_round_tag_finalizations; human data-entry, no algorithm defect; audit row logged, hbnf_tag_authority_state rev 20->21, verified fox=7/harley=9. Hole 18 for 2026-12-08 corrected (Practice 1 not Basket 9); PR #771 merged.
- 12-08/09 scope (Andrew 12-08 23:52 PT): remember-me/tag-input + wind arrow DEPLOYED (in d7a8aa78); manual tag edit also exists via live Round Tags admin panel (data-rt-tag/data-rt-current-tag). Layout Builder drag handle DONE, live (PR #465, squash 7818dcf9687c78d673a04663cb2333984f184631).
- Cart tray PR #770 DONE 12-10; pause build-base mismatch RESOLVED 12-10, candidate not yet installed; Opal repaired 12-09 16:15, field verification pending (Cart lane).
### Blocked
- Disk IO DONE (verdict 2026-12-09 09:25 PT): reserve refilled 0->78%, no new Supabase warning since 12-04, DB stable, no cron failures over 12-08 round night. Tripwire: new Supabase Disk IO email reopens with staged D1 plan (DISK_IO_20261204.md option 2). No migration.
- Log overage not proven resolved: 12-04 Egress1.55/5GB grace12-09, Query156/100GB, Ingestion1.11/1GB. Never read Supabase logs directly; dashboard/pg_stat_statements/cron/net/CF only; preserve live freshness.
- RSEC exposed, keyless page fixed e252bc0 (rollback a8337398); owner decides rotation.
### Rollbacks
- Origin historical v397/9e9b27a1/9d549e5c; PUT workers/scripts/hbnf/schedules [{cron:'* * * * *'}]. Full oneoff/edge ID list in LEDGER_ARCHIVE_20261206.md. hbnf 12-09 rollback: redeploy prior Version ID 6fcd9ce4-cc0f-495e-9276-3db90080a29e via wrangler deploy on commit 41bb22a (pre-PR773/774/775), or `wrangler rollback` to that Version ID from Andrew's Mac.
- Builder revert #224/prior Doc, layout150408 restore17; SVGv1/#622. Opal opal_backup_pre_<ID>.tgz list for 12-01/02 in LEDGER_ARCHIVE_20261206.md. /root/nginx_pre_frame_20261201.tgz; remove hbnf-frame.conf and restart nginx.
- 12-09 wind arrow rollback: revert PR #773 (squash d331993f519ac0c9ae5c46cc272dddc042904bd2) and redeploy prior Version ID.
- 12-09 Layout Builder drag-reorder rollback: revert PR #465 on oookkkaaayyy/local-roots (squash 7818dcf9687c78d673a04663cb2333984f184631).
- 12-09 remember-me/tag-input rollback: revert PR #774/#775 (squash fc1856bd9e24c1135ed53ed4c70dce0df68ad97d, 8aaebb3f314dd15cdccc8a8c7969d952db019d73) and redeploy prior Version ID.

## 2. Cart
### Live now
- PR #751/#750 merged 2026-12-07 (6022c7ce); candidate sources, r4+rollback binaries, 214-commit index on main. No install; physical acceptance pending.
- Elite last verified WLED16.0.1 g164 over Ethernet; API marker fw=g163 stale. Preserve g164 binary, Matrix, pairing/NVS, UV. Rollback SHA256 in WHERE_THINGS_ARE.md.
- Opal Frontier 5GHz sta1/ch44 and HBNF-Cart 2.4GHz wlan0/ch4 retained.
- 12-09 Opal: gl-repeater first-listed-hotspot bug fixed (reorder+smart_reconnect=0/auto=1), one clean restart verified. Do not touch BSSID/SSID.
- A2/A3 audited 12-10: guest control default-on/LAN-only satisfied; latency 3/3 under 1.1s, past slowness was hung-agent. Watchdog INSTALLED, clean first run.
- 12-09 GameBridge: gb10-rearm-scan-shortcuts-r1 installed + owner-verified lighting; binaries hash-verified/backed up. See handoffs/CART_GB10_SHORTCUTS_20261209.md. PR #788 (stale draft) do not merge.
- Arcade polling repair deployed to Opal 12-07; live cache v142; rollback /root/cart-arcade-rollback-20261207-eaed3d7/. Official host arcade.hbnightflyers.com, not router IP.
- Matrix output restored after owner reseated data wire. Preserve output and UV safety.
- Throw v0.6 #758 merged; 86 tests, pose CLI Mac build OK.
### Open
- Remote OTA: Elite+GameBridge VERIFIED. Opal: power-cycle-safe only. SP803E likely WLED, unconfirmed.
- iPad mini Cart tray defect DONE 12-10 ~22:10 PT: PR #770 (proxy_pass, not 302) swapped live on Opal, nginx -t clean, restarted, 200 verified on /index.html and /stats/index.html with correct headers. Merged; old PR #753 superseded, left unmerged.
- Opal 12-09 repair installed, one clean restart; sustained field/failover unverified.
- X/Y browser bridge SOFTWARE SIDE LIVE 12-10 ~21:10 PT, physical press pending. `/s` handler + `/gb/` proxy predate this session; only gap was serving `cart-shortcuts.js`, now live (all 200). Detail: WHERE_THINGS_ARE.md 12-10.
- Pause: build-base mismatch RESOLVED 12-10 (real base layers/b160_tree_20261202.tgz, not dirty g102_s57; IRAM fix added). Candidate clean (source/fw_g165_pause_candidate.bin). Open: GameBridge r4 integration, flash, install, physical test. Do NOT install alone. Detail: BUILD.md.
- Targeted pause tests: state 7/7, Elite contract 6/6, GameBridge/Arcade PASS. Physical acceptance remains; do not claim verified from host tests.
- Cold-start handoff: handoffs/NEXT_SESSION.md; older chronology CLAUDE_HANDOFF_CART_20261207.md.
- Music v0.4: PR #845/#858/#862/#865/#866 MERGED. Real target is the Matrix firmware's own existing external feed (`HBF1` UDP 21400, g165 firmware, zero scene-porting), not phone on-screen rendering (that's debug-preview-only). Phone sends real mic-derived `bands16`/volume/peak every tick; confirmed installed and running on Andrew's real phone (HBNFHotspot) 12-12. g75 objective harness (not visual judgment, per owner's standing rule) showed feed reaching firmware correctly but weak coupling: lag_ms 210-278 vs historical 85-150, rho near zero. Root-caused: `StreamMusicProcessor.ingest`'s spectral-data refresh gate was 32ms independent of audio arrival; tightened to 16ms (branch fix/hbf1-feed-refresh-latency-20261212, 39/39 tests pass `-c release`, NOT yet built onto the real phone or re-measured). Codex handoff (issue #868) hit a real repo/device access gap on its own side twice despite owner confirming it should have Mac access - flagged, worked directly instead, not yet resolved on Codex's side. Handoff: `handoffs/PHONELIVE_HANDOFF_20261211.md`. Full detail: LEDGER_ARCHIVE_20261211_MUSIC.md, LEDGER_ARCHIVE_20261212.md, SESSION_LOG.md.
- Throw: `mc_v3/throw_analysis/VISION_ROADMAP_20261211.md` is the live plan. Phase B/C/D DONE (PR #852). Phase E in progress: r=0.812 n=16 wrist-speed-vs-TechDisc correlation; handedness ground truth n=13 (owner-confirmed). Release-time bug FOUND+FIXED in `peakWristSpeedRelease3D()` (edge-guard + tie-margin filter); corrected peak-speed is now PRIMARY `throwingSide` signal (11/13), superseding the 12-11 hip-sweep method (8/13). 140/140 tests pass. Next lead: TechDisc's own CSV has a precise device-measured release timestamp per throw (filename=ID confirmed) - use directly once the clip-start offset is found. Throw-type detector still blocked behind trustworthy release time. Full detail: VISION_ROADMAP_20261211.md + SESSION_LOG.md.
### Rollbacks
- GameBridge r3/r2/stable-seq rollback binaries/hashes: mc_v3/firmware_g165_pause/artifacts/gamebridge-r4-pause-20261207/ (full set).
- Opal 12-09 rollback: /root/opal_network_rollback_20261209_1613/ (repeater.current, wireless.current; exact hashes in LEDGER_ARCHIVE_20261209_1836_PRE_GB10.md); follow that folder's own notes.

## 3. Local Roots
### Live now
- Events completeness/provenance/coverage/integrity #315/316; 11-30 five UDisc series rechecked, Dog Haus 12-01/08 added. Weather18+ #302/304; a11y #314/318, CSS #308.
- Owner dashboard #441-459 edgev6 signed in; visits, not bot-contaminated uniques, owner exclusion since Dec4.
- 12-09 Layout Builder: drag-to-reorder holes, merged to main (PR #465, squash 7818dcf9687c78d673a04663cb2333984f184631) and live. See HBNF Open above.
### Open
- Events lane #162/#10, drafts #163/#123; integrity request2924 unread; other events not rechecked. La Mirada reflag, Cowtown no readable2026 source, Eldo audit.
- Real iOS; visits/cache readback; Home Screen letter tile; mark iPhone/iPad Pro/mini ?me=owner. Menu guard omitted; responsive-overrides.css dead.
- Patches ~60 six-up prints, no-sew heat-adhesive trial one logo+URL; peel/durability unconfirmed, no purchase/build.
### Blocked
- conejo,dog_haus,ladgc_cdgs_series,murrieta,nadgt,riverside_parks_martha,san_diego_aces,ventura disabled: data/permission; other agent owns pipeline. No unapproved extraction/outreach.
- Rollback integrityv14; dashboardv2 bd26d7a4,v3,v4,v5; revert #454/#456; cron.alter_job prior commands; patch docs revert.

## 4. D&U
### Live now
- Gallery/Stencil/photo/gestures/170mm #300, Dye lab/admin spend/downloads #312, stencil-genv10 (v9 superseded). Disc panel #395 fd0b0a0 (#394 reverted), physical iPhone pending. Accuracyv12 #325/#4, controlled photos pending #62. du-notify due-only cron.
### Open
- C2 gallery stencils/C4 device checks. Rig frame done, no braces; laser rail pending. IMG_3788/3789/3790 DNG unreadable, JPEG/PNG/HEIC needed. Fixture 11in opening/spindle datum/hinge pins/stop; build/test sacrificial disc, Oracal bubbles/edge lift.
- Controlled actual-disc swatches, preserve glow, replace estimates with photos; no palette purchases. Onyx trial 8.50g/197.50g acetone unvalidated; barrel/tip/prime, syringe reuse unverified
- Heating HANJION75W ~8.5in reflector, LUCKY HERP250W red separate; four more not bought/tested, fixture rating unknown.
- Owner test: one 75W reflector dyed Floetrol stencil center but not outer rim despite full wet coverage; cause NOT measured, assess temp/lamp spread before buying/rebuilding.
### Blocked
- Physical owner checks; predictor other worker; C5 owner-go only. Rollback stencilv8 absent, redeploy source minus cost changes; docs revert; gate_notify_and_digest_crons.

## 5. AKS
### Live now
- GameBridge latest recovered source authority: handoffs/CART_GB10_SHORTCUTS_20261209.md; older repository source is NOT the installed gb10 candidate. Mac toolchain ~/local-roots/work/gbbuf/toolchain. Secret names only in private handoff.
- Canonical memory since 11-21; AGENTS/CLAUDE/hooks/PR template/auto-log/Drive pointers. Conductor disabled. 12-05: LEDGER compacted (PR696); tiered boot in START_HERE/PERMISSIONS/HANDOFF/OWNER_RULES; memory_check.cjs enforces records, append-only history, LEDGER cap 20,000 (PR692).
- Guard speedup/cleanup/boot archives; t_arcade/t_arc2/t_arc3 deleted; 3 MC messages text fixes unpublished.
### Open
- Measure boot size next 3 chats vs prior ~330k-char read.
- 12-09: "Actions outage" was quota exhaustion (OWNER_RULES.md); workflows now workflow_dispatch-only, local checks are the real gate. All 4 repos (hbnf-site/good-work/hbnf-disc-dye-preview/hbnf-w1-qualification) now public (Andrew approval), closing the shared-pool problem for good.
- LEDGER regrown/recompacted twice (archives _20261206.md, _20261209.md); GitHub Free can't require checks (API 403), enforcement is the merge rule in START_HERE. Check cap before merging, not before opening PR.
- LR drafts/issues lane-owned; hbnf-site33 superseded; verify state first. Publish MC messages fix if applicable, scoped check.
### Blocked
- No rollout/delegation/new integration; savings unmeasured; rollback prior main/archive.

## 6. Good Work
### Live now
- Current product: Cloudflare Pages project `good-work-cloudflare`, live at `https://goodworkgreatjob.com/`; the retired ChatGPT Sites v152 is retained only as a legacy rollback reference. Current repository main is `f42a29f` (documentation-only Good Work PR #7 after the live readback; product source unchanged); UI source `content-engine.js` matches R08 source commit `f38a3f0` (blob `e0a7c1629d10daf0482d3e4040e402553e31904a`). Live bundle and rendered Director guide evidence are recorded below and in the shared Good Work STATE document.
- D&U cutover 11-28/v53; HBNF retired schema preserved, old cron/triggers/functions/secrets retired. Member/owner guards, SMTP, cron14 due-only digestv6/ingestv16 Workable API. v147 job description enrichment; v146 tailored summary + Oula PDF verified, v145 Git auth restored. good_work_home_work/activity_overview migrations live.
### Open
- v152 freshness/review UI live. Open: exact employer persistence, digest parity, Becca/Jenny refresh, full authenticated/mobile usability, rendered-package retrieval.
- Activity/home-work RPC auth/isolation and owner readback, staged migration source durability. First digest pending (zero opted-in); no test email yet. HBNF job-search-ingest-public remains; retired schema drop ~12-28 if D&U healthy/authorized.
### Blocked
- Persistence/digest migration rejected twice for SQL syntax; offline PostgreSQL parsing required before a new live attempt. No owner action needed.
### Rollbacks
- Site project appgprj_6b089e02a9f48191b46d5b0c4a314d4e; v146 appgver_903f97354e5081918166f98c3e76759; v145 6d3bf94ec908819192f2595f099c66c2; v144-v62 in LEDGER_ARCHIVE_20261206.md. v151 rollback appgver_3080a4f705c8a19193c94993eacae23, deployment appgdep_6b15ddebea148191b33bb058053cbc9e.
- Ingest v15/v9/v5; digest 30c44ef; drop good_work_home_work; revoke EXECUTE on supabase/rollback/20261204232600_good_work_activity_overview.sql, 20261203173500_good_work_owner_account_activity.sql. HBNF restore functions from D&U/migration history.
