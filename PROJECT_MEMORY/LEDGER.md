# LEDGER: current truth, 2026-12-16 PT

Canonical current state. Historical detail remains in dated LEDGER_ARCHIVE files (full prior content of this file as of each archive date, included). Verify live state before mutation. No Cart, Opal, Matrix, UV, firmware or Supabase-log work is in this pass.

## 0. Live snapshot
- HBNF public surfaces: shared menu, Cart tray, Quick Round tray, Arcade, Stats, profile and layout-builder flows have current releases recorded in this ledger and INVENTORY. HBNF Worker/Arcade deploys use the Cloudflare API path authorized in OWNER_RULES, and as of 2026-12-15 also `arcade-deploy.yml` (GitHub Actions, scoped to hbnf-arcade only; the ban is lifted, see DECISIONS/OWNER_RULES 2026-12-15). Worker `hbnf` itself is still never deployed from this repo.
- Local Roots/D&U: production custom domain `https://localrootsdg.com/`; current Pages asset readback is `index-E9AR76Et.css`, confirming propagation beyond the pre-PR-502/503 bundle. PR #502 and #503 are live; the scoped D&U/Stencils guard remains the acceptance evidence.
- Good Work: separate product; no source or data changes in this pass.
- Agent startup (2026-12-15, Andrew work order): sessions read the START_HERE BOOT block plus one lane pack (`node scripts/ctx.mjs show <lane>` or branch `context-packs`), not the full memory files; continuation is `continue/<lane>.md`; `npm run preflight` before PRs; the hosted PROJECT_MEMORY check runs on every PR again; hbnf-arcade ships only through `scripts/deploy/arcade.sh` (no bundle upload through a chat connector). Production fails closed on the layout guard. Packs name their authority commit; check freshness per BOOT step 1. 2026-12-16: fix ctx.mjs root path decoding for volumes with spaces; full gate pending.

## 1. HBNF
### Live now
- Quick Round native tray, focus behavior, menu mutual exclusion, live-board entry point, score entry, hole editing, basket/tee defaults and labels are released across PRs #871 onward. Cart and Quick Round edge controls use separate zones; short-height devices have a dedicated Quick Round upper band. While the Quick Round tray is open, competing Cart and edge handles are hidden and non-interactive.
- Shared site menu has stable dialog semantics, initial focus, Tab/Shift-Tab containment, opener `aria-expanded`/`aria-controls`, and focus restoration.
- Arcade popup/pause focus, route manifest, Stats offline fallback, and admin merge confirmation use controlled in-surface UI. Latest admin merge-confirmation Worker version `a395a08d-f8fa-4d3d-9e91-e58bad7fccfc`; rollback `bf7656d6-fb3a-4ce1-9578-370592a9a574`.
- 2026-12-15 PT: Quick Round scoring on the main screen (PR #993, main `29af325`): canonical pad/basket model, setup-only tray, home Live card becomes a scorecard. Merged and deployed, see release line below.
- 2026-12-17 07:03 UTC (2026-12-16 PT): PR #1013 merged (`287368a`): 5/6 owner-reported home bugs fixed (me.js/holemap.js/holemap.css). Full detail: LEDGER_ARCHIVE_20261216.md. Rollback below.
- 2026-12-15 18:24 PT: PR #1002 (`2e5a394`) fixes the Glow home map default to the signed-in player's own team hole via `glowHole(rows)` in `mc_v3/site/me.js`.
- 2026-12-15 PT: wrong basket labels root-caused to `nm()` accepting a historical catalog match within 45m; `hbnf-edge` `/hm2.js` HBMAP_UNIFIED short-circuit fixed (single-match guard, `69544aa3`; rollback: content PUT restoring prior short-circuit). Mirror merged via #1004. `ident()`/`stat()` also resolve historical matches; review before claiming authoritative layout.
- 2026-12-16 23:26 UTC (2026-12-15 PT): PR #1005 merged (`38cc867`): live Glow score-slot feed (`hbnf_glow_live_slots_v1`), cross-card basket-only pull safety, dangling `free()` fixed. Deployed as hbnf-arcade `76992694-04a4-4c2b-a920-9e88a511c4a5`; guard+journey passed. Rollback below.
- 2026-12-17 00:26 UTC: PR #1007 merged (`315ece9`): tag confirmation root-caused (round-tags.js never loaded on mc_v3, only the legacy admin SPA). `hbnf_round_tag_status_v1`/`hbnf_mark_round_untagged_v1` reuse existing tag tables; `me.js` calls them directly with a no-tag option; dead `#tags` menu entry now opens an organizer tray. Deployed via `arcade-deploy.yml` as hbnf-arcade Version `050828e3-e10e-4016-bc8c-f76ad1b3b1cb`; guard passed; Quick Round journey passed. Readback warned (propagation lag, not a failure). Owner device check of `#tags` pending. Rollback below.
- 2026-12-17 04:25 UTC (2026-12-16 PT): PR #1011 merged (`cab3cdc`): mobile tap race root-caused in part: `qrTrayClose`'s `b.focus()` scrolled the page back to the tray opener at the same moment the reopened scorecard rendered, shifting layout under a fresh tap. Fixed with `b.focus({preventScroll:true})`. A separate, already-tracked Playwright actionability race (iPhone/iPad, re-editing a finished round, `scripts/test-quick-round.mjs`) was investigated further and remains isolated/non-release-blocking per the existing 2026-12-15 note; root cause not conclusively found, not pursued further to avoid disproportionate usage. `stepKnownIssue` wrapper unchanged. Deployed via `arcade-deploy.yml` as hbnf-arcade Version `acbc93ec-a822-45c2-9e96-a1a74b0eff1e`; guard passed (arcade: 1800 runs, 0 cached); Quick Round journey passed. Readback warned (propagation lag, not a failure). Rollback below.
### Open
- Unified operations (post-#1005): rehearsal/release. See `continue/hbnf.md` and `handoffs/HBNF_UNIFIED_OPERATIONS_20261216.md`.
- Owner device check pending: `#tags` organizer tray, player tag-confirmation prompt, and the new Glow payout line.
- Full expert-recommendation program remains active: continue scoped audits and releases across HBNF, Local Roots and D&U. Owner grading and full real-device matrix remain separate acceptance steps where noted in BACKLOG.
- (PR #1013 full detail de-duplicated into ### Live now above; see LEDGER_ARCHIVE_20261216.md)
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
### Rollback
- Prior Pages rollback for PR #496: `310625b0.local-roots.pages.dev`.

## 3. D&U
### Live now
- D&U public/admin surfaces share the Local Roots shell and controlled decision-dialog behavior. Gallery removal/deletion no longer uses native browser confirmation; generation and download controls use explicit in-surface actions.
### Open
- Physical stencil quality, calibration and owner checks remain open and are not part of this web-only pass.

## 4. Good Work
### Live now
- Production Good Work remains on its separate Cloudflare Pages product. No changes made here.
### Open
- Existing persistence, digest and authenticated usability items remain open in their own ledger lane.

## 5. AKS / Cart
- Out of scope for this pass. Preserve existing Cart, Opal, Matrix, UV and firmware state. No device or Supabase-log actions performed.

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
