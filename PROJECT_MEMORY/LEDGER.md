# LEDGER: current truth, 2026-12-16 PT

Canonical current state. Historical detail remains in dated LEDGER_ARCHIVE files (full prior content of this file as of each archive date, included). Verify live state before mutation. No Cart, Opal, Matrix, UV, firmware or Supabase-log work is in this pass.

## 0. Live snapshot
- HBNF surfaces: releases in ledger/INVENTORY. Deploys: Cloudflare API (OWNER_RULES) or arcade-deploy.yml. Worker `hbnf` never deployed from this repo.
- Local Roots/D&U: production domain `localrootsdg.com`; PR #502/#503 live, confirmed propagated past the pre-502/503 bundle.
- Good Work: separate product; no source or data changes in this pass.
- Agent startup rules: see START_HERE BOOT block (authoritative). 2026-12-16: ctx.mjs root path decoding fix for volumes with spaces, gate pending.

## 1. HBNF
### Live now
- Quick Round tray (focus, menu exclusion, live-board, score/hole entry, basket/tee defaults) released across PRs #871 onward; Cart/edge handles hidden while tray is open.
- Shared site menu has stable dialog semantics, initial focus, Tab/Shift-Tab containment, opener `aria-expanded`/`aria-controls`, and focus restoration.
- Arcade UI safeguards stable; rollback: LEDGER_ARCHIVE_20261216.md.
- Quick Round main-screen scoring #993 (`29af325`), deployed; archive has details.
- 2026-12-17 07:03 UTC (2026-12-16 PT): PR #1013 merged (`287368a`): 5/6 owner-reported home bugs fixed (me.js/holemap.js/holemap.css). Full detail: LEDGER_ARCHIVE_20261216.md. Rollback below.
- 2026-12-15 18:24 PT: PR #1002 (`2e5a394`) fixes the Glow home map default to the signed-in player's own team hole via `glowHole(rows)` in `mc_v3/site/me.js`.
- 2026-12-15 PT: wrong basket labels root-caused and fixed (single-match guard, `69544aa3`). Full detail: LEDGER_ARCHIVE_20261216.md.
- 2026-12-15 PT: PR #1005 merged (`38cc867`), live Glow score-slot feed + pull safety, deployed. Full detail: LEDGER_ARCHIVE_20261216.md.
- 2026-12-17 00:26 UTC: PR #1007 merged (`315ece9`), tag confirmation (`#tags` organizer tray), deployed as hbnf-arcade `050828e3-e10e-4016-bc8c-f76ad1b3b1cb`; owner device check pending. Full detail: LEDGER_ARCHIVE_20261216.md.
- 2026-12-17 PT: PR #1011 merged (`cab3cdc`), mobile tap race fix, deployed as hbnf-arcade `acbc93ec-a822-45c2-9e96-a1a74b0eff1e`. Full detail: LEDGER_ARCHIVE_20261216.md.
- 2026-12-18/19 PT: Map/team gate (`!!x.eventId`) was wrong; PR #1020 builds it from holedata.js's HBD.L instead, no GPS needed. 13/15 untracked rounds fixed, live-verified. Detail: SESSION_LOG.
- 2026-12-19 PT: Phase 2 Opal pull model: live on the real Opal's cron now (fixed DNS self-loop + binary-HTTPS mangling found on real hardware). Detail: SESSION_LOG, continue/hbnf-mac-dependency-removal-20261218.md.
### Open
- 2026-12-21 PT: Shared player accounts remain draft in HBNF #1044 and Local Roots #512. Zero new cost and simple persistent player/admin use are hard requirements; provider/auth and tag editing are not live. UDisc scoring and existing tag authority remain.
- Throw Analysis: Corrected V3 #359: 76/78 detections, 97.44% coverage; conditional mean 16.39px, median 13.19px, p90 32.004px, max 60.899px. Six overlays inspected: indoor figure skating, not disc-golf throws; frames 3/5/6 partly clipped left. Flattened COCO #351/#352 has no motion link. Dataset access audit found public disc-golf research candidates but no available frame-level pose ground truth: the open GitHub repo describes one participant/~60 throws and contains demo videos/code/report but no raw kinematic dataset; university abstracts report nine participants without releasing data. No rotational validation yet; next requires data access or owner footage with reference labels. Details: continue/throw-analysis.md.
- Unified operations (post-#1005): rehearsal/release. See `continue/hbnf.md` and `handoffs/HBNF_UNIFIED_OPERATIONS_20261216.md`.
- Owner device check pending: `#tags` organizer tray, player tag-confirmation prompt, and the new Glow payout line.
- Expert-recommendation program active across HBNF/LR/D&U; owner grading/device matrix separate (BACKLOG).
- Route: PASS.
### Rollbacks
- Quick Round/unified-ops: live Version `76992694-04a4-4c2b-a920-9e88a511c4a5`; rollback `70839393-9939-46af-a387-5ddd22f20023` (`npx wrangler rollback 70839393-9939-46af-a387-5ddd22f20023 --name hbnf-arcade`).
- Tag confirmation: live Version `050828e3-e10e-4016-bc8c-f76ad1b3b1cb`; rollback `9567b91e-c9d5-471e-b464-981ae892ae67` (`npx wrangler rollback 9567b91e-c9d5-471e-b464-981ae892ae67 --name hbnf-arcade`).
- Glow payout: live Version `6fab6b14-f3e7-41fd-9139-a9b5fc9e394c`; rollback `2546932a-c40b-4798-901e-43e5b5d853a5` (`npx wrangler rollback 2546932a-c40b-4798-901e-43e5b5d853a5 --name hbnf-arcade`); SQL rollback `mc_v3/sql/glow_payout_live_20261216_rollback.sql` drops `hbnf_glow_payout_v1`.
- Tap-scroll fix: live Version `acbc93ec-a822-45c2-9e96-a1a74b0eff1e`; rollback `d5f07a84-c832-4628-aff0-97d6bc42e5f4` (`npx wrangler rollback d5f07a84-c832-4628-aff0-97d6bc42e5f4 --name hbnf-arcade`).
- 5-of-6 UI bugs fix: live Version `b7df8bae-3cd0-4031-9e75-9130d550e52f`; rollback `86e1d2c2-784a-4328-8680-49926d586cb8` (`npx wrangler rollback 86e1d2c2-784a-4328-8680-49926d586cb8 --name hbnf-arcade`).
- HBNF release rollback chain is recorded in INVENTORY and the relevant PR entries in DECISIONS/SESSION_LOG. Do not deploy from stored `worker/live` copies.

## 2. Local Roots
### Live now
- Public navigation focus/close behavior, Weather, D&U studio download behavior, route identity, shared decision dialogs and admin workflows are released through PRs #488-#496.
- PR #495 released shared `DecisionDialog` for review resolution and D&U destructive gallery actions. PR #496 merged `25e3b21d8a79b38fd5f6faa893acf7e7258dc453`: explicit `type="submit"` for actual login submission and `type="button"` for non-submit admin/D&U actions. Full `npm run build`, native prompt scan and CI checks passed. Current live assets: `index-Dh_z1LOK.js`, `index-DCu7PnGe.css`.
- PR #497 merged `c425161d5942d1a4fac15fb272d1293bd8a074b`: completed explicit submit/non-submit semantics in the remaining Local Roots and D&U admin forms. Checks passed and custom-domain readback now serves `index-p39jujjl.js` with `index-DCu7PnGe.css`. Rollback: prior Pages deployment associated with `index-Dh_z1LOK.js`.
- PR #498 merged `7785176141a6dfa052718629ca0fa29d24a83c53`: Layout Builder Quick now exposes explicit Build holes / Enter scores modes, and holes can be reordered from the left drag handle with score rows remapped alongside the move. Targeted HBNF/Layout Builder tests (5) and `node --check` passed; GitHub Domain tests/web build, Release evidence, and Cloudflare Pages checks passed. Full local TypeScript check was not runnable because `tsc` was not installed in the checkout. Rollback: prior Pages deployment serving the pre-#498 studio bundle.
- 2026-12-15 PT: PR local-roots#511 (main `27aaf897`) fixed the Layout Builder print views (Players' sheet and the light placement guide), which Andrew reported rendering dark and close to unreadable. Root cause: `#docfr` (the print overlay) is light DOM inside `body.hbnf-studio` (moved off a shadow root earlier because iOS Safari blocks `window.print()` from inside one), so the app's own `.hbnf-studio .card`/`.tg` rules bled a dark card background and chip styling into the printed sheet; `background-color` does not inherit, so scoping selectors with `#docfr ` alone was not enough, `.card`/`.tg` also needed an explicit `background` declared. Fixed in `app/public/hbnf-holes/studio/studio.js` (`scopeCSS` helper plus explicit `background:#fff`/`background:none`). Verified live on two fresh Cloudflare Pages deployments (a branch preview and production) with real print-menu clicks, not just code review. Rollback: prior Pages production deployment before `27aaf897`.
### Open
- Continue expert review by affected surface only. Preserve public-site no-filler copy, Cabin/earth palette, iOS 12 compatibility and no-new-page rule.
- ChatGPT routing verified; details in SESSION_LOG.md.
### Rollback
- Prior Pages rollback for PR #496: `310625b0.local-roots.pages.dev`.

## 3. D&U
### Live now
- D&U public/admin surfaces share the Local Roots shell and controlled decision-dialog behavior. Gallery removal/deletion no longer uses native browser confirmation; generation and download controls use explicit in-surface actions.
### Open
- Physical stencil quality, calibration and owner checks remain open and are not part of this web-only pass.
- ChatGPT routing verified; details in SESSION_LOG.md.

## 4. Good Work
### Live now
- Production Good Work remains on its separate Cloudflare Pages product. No changes made here.
### Open
- Existing persistence, digest and authenticated usability items remain open in their own ledger lane.

## 5. AKS / Cart
- Out of scope for this pass. Preserve existing Cart, Opal, Matrix, UV and firmware state. No device or Supabase-log actions performed.
- ChatGPT routing verified; details in SESSION_LOG.md.

## 6. Release evidence
- Local Roots PR #496: merged; merge SHA `25e3b21d8a79b38fd5f6faa893acf7e7258dc453`; rollback `310625b0.local-roots.pages.dev`.
- Local Roots PR #498: merged; merge SHA `7785176141a6dfa052718629ca0fa29d24a83c53`; hosted checks passed and live browser readback at `https://localrootsdg.com/hbnf-holes/studio/` showed Quick Round Build holes / Enter scores controls, an accessible reorder handle, hole-numbered reference labels, and the empty-score guard. The prior Pages deployment is the rollback target. Owner-device acceptance remains separate.
- Local Roots PR #499: merged; merge SHA `05c9111971d2ef172d41f12bb13a813c4bc35fce`; added touchstart/touchmove/touchend support to the Quick Round left drag handle so hole reorder works on iPhone Safari as well as desktop drag. Hosted Domain tests/web build, Release evidence, and Cloudflare Pages checks passed. Rollback: prior Pages deployment from PR #498.
- Local Roots PR #500: merged; merge SHA `f13d8fd2929e22c4179c4cadb399e87de39a3e04`; HBNF Stats Live Round now shows `—` for Score age when the round is Waiting with zero live scoring rows instead of exposing a stale backend timestamp. PR #501 then versioned the Stats script URL for delivery reliability.
- Local Roots PR #501: merged; merge SHA `0a0602f64b9d4120154d1c51eda2c75465dcc007`; `/hbnf-season/page.js?v=2` cache-bust deployed successfully. Live browser readback showed `Waiting`, `Teams 0`, `Score age —`. Rollback: prior Pages deployment associated with PR #500.

## 7. Priority boundary for Claude
- Priority A: substantive workflow and functional defects. Priority B (deferred intentionally): broad low-impact spacing/padding/menu-density/cosmetic polish that does not change a substantive workflow; do not spend scarce usage on these until Priority A is fully graded and surplus usage is available. Full dated release/verification trail through 2026-12-15 (Quick Round label corrections #504/#9xx series, route/guard checkpoints) moved to `LEDGER_ARCHIVE_20261216.md`; nothing in it is open.
- 2026-12-16 PT: Jose Salcedo alias merged into Pepe in live league_state.glow.playerAliases ("Jose Salcedo", "jose salcedo", "pepe562" -> "Pepe"), owner-confirmed identity, applies to 2026-12-15 and all future rounds via the existing alias mechanism (no raw week-data edit, same as prior merges). hbnf_season_standings_v1 verified: Pepe 3 rounds, no separate Jose Salcedo entry. No app/code change needed. Rollback: set those 3 keys back to "Jose Salcedo" in state_json.glow.playerAliases.
- 2026-12-16 PT: Tee pads are now semi-permanent markers (owner setup change); live map pull-safety guidance no longer evaluates pad sharing (x.pk), only the basket (x.bk/physicalClear). Source: mc_v3/site/holemap.js (pulls()/render()), merged to main in #1005 (38cc867); test-holemap-progression.mjs updated (40 assertions).
- 2026-12-18 PT: Stats Round map/team fix (PR #1015, main c674abd) confirmed LIVE on hbnightflyers.com: published `mc_v3/site/stats/hbprofile.js` directly to the relay (`https://control.hbnightflyers.com/admin/put?p=/stats/hbprofile.js`, owner-approved, bypassing the Opal/Mac half of `mc_v3/publish.sh`). Verified in live browser: Dec 15 round (has eventId) shows real HoleMap; Nov 3 round (no eventId) correctly shows no map; both show full team names ("Andrew & Quiotee", "Andrew & Matt"). hbnf-edge's earlier pairs-loop fix (264364ea, 2026-12-17) is unrelated/separate, confirmed dead code for this route.
- 2026-12-18 PT: Andrew approved, explicitly and generally, removing the Mac/Opal-SSH dependency from `mc_v3/publish.sh` UNIVERSALLY (not just tonight's file) via Tailscale or equivalent, as its own scoped project. Not yet scoped or started.
- 2026-12-18 PT: Phase 1 of Mac/Opal dependency removal shipped: .github/workflows/mc-relay-publish.yml auto-publishes mc_v3/site/** (all stats/*.js etc.) to the public relay on every main merge, no Mac/Opal needed. Requires one-time MC_RELAY_KEY repo secret (Andrew must add via GitHub UI; Claude cannot set it). index.html/index.pub.html and the Opal rsync still need mc_v3/publish.sh from the Mac. Phase 2 (convert Opal rsync to a pull model) designed, not built: continue/hbnf-mac-dependency-removal-20261218.md.
- 2026-12-18 PT: board.js's internal MC loader had a hardcoded never-bumped ?v=118 cache-bust on stats JS; fixed both publish paths (PR #1018). Detail: SESSION_LOG. Superseded below.
- 2026-12-18/19 PT: Andrew confirmed he meant the "no map/no team" complaint literally for every pre-11/3 round, not a narrow gap: hole-by-hole pad/basket data for a round's exact holes was already recorded per-date in holedata.js's HBD.L library independent of any UDisc Glow GPS eventId; the map only needed building from that instead of requiring GPS. PR #1020 (main a4abb1e): holemap.js gets a getDateLayout()/"hist:<date>" path (no network, no event) and hbprofile.js now shows the map for any round with hole scores, falling back to the hist: path when there is no eventId. Verified against live Supabase data before and after: 13 of 15 untracked rounds resolve 16-18/18 holes; only 2026-08-22 and 2026-09-19 have no library entry at all (real data gap, not a gate) and still show no map. Force-published live (holemap.js, stats/hbprofile.js) via direct relay POST; live-verified in browser on the exact 7/18 "Winning score" bar Andrew flagged (full team + real map + difficulty rank).
- 2026-12-19 PT: Phase 2 of Mac/Opal removal (mc_v3/opal/build_opal_bundle.sh, mc_v3/opal/opal_pull.sh) built and simulation-tested end to end (fake relay + sandboxed fake root standing in for the Opal's filesystem): idempotent sha-gated pull, manifest-verified before install, RSEC carried forward locally from the device's own already-deployed messages.html (never transmitted), one rotating backup, clean abort-without-touching-live-tree on a corrupted bundle. publish.sh and mc-relay-publish.yml now also publish the Opal's own pull bundle (/opal/bundle.tgz, manifest.sha256, sha) to the relay; this is additive and inert until opal_pull.sh is actually installed on the Opal. NOT yet installed or cron'd on the live Opal — that step still needs one supervised SSH session against the real device per the "don't rush this part" note in continue/hbnf-mac-dependency-removal-20261218.md.

- 2026-12-21 PT: Shared website player-profile review on draft HBNF #1044 and Local Roots #512. Connected Chrome rendered HBNF's signed-out profile from exact source commit `09138b7` at desktop 1710×650 and mobile 390×844; no horizontal overflow. The redundant sign-in explanation is removed; email field and sign-in-link action remain. Local Roots exact Pages preview `34265e43.local-roots.pages.dev/account` (commit `17e7fb8`) rendered at desktop 1710×650 and mobile 390×844 with correct title and site-styled sign-in button; mobile document/body width both 390px. Prior CI #1417 passed on `c7bd598`; no Actions run returned for styling commit `17e7fb8`. HBNF PROJECT_MEMORY check #1043 passed on branch head `7c16c28`. HBNF production catalog still lacks account claim table and RPCs. Read-only Supabase Auth dashboard: Email enabled; Google/GitHub disabled; no custom OAuth provider; Emails page says Set up SMTP; Auth Hooks page is empty. No custom sender or email hook is configured, so the built-in email restriction applies and no existing public sign-in path is proven. No email, auth setting, production schema, player data or deployment changed. Keep both PRs draft.

- 2026-12-21 PT: Owner corrected the shared-profile premise: current HBNF device/name selection often does not stick; player status is inconsistently visible across sites and there is no user-managed profile. Do not extend the bespoke picker as the accepted foundation. Current `mc_v3/site/me.js` uses local `hbnfd` plus server device state and URL-fragment handoff on family-site clicks, so direct visits and other pages do not guarantee a visible persistent identity. Official Supabase docs: passkey registration requires a confirmed non-anonymous user, excludes SSO users from registration, and passkeys are domain-scoped; not a direct cross-domain answer. Supabase OAuth server is included in Free with no separate charge, but is beta and requires client registration and an authorization UI. No auth, schema, player-data, email or deployment changes. Next: compare supported standard routes against no-cost and low-friction requirements before editing either PR.