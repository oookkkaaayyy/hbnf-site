# LEDGER: current truth, 2026-12-15 PT

Canonical current state. Historical detail remains in dated LEDGER_ARCHIVE files. Verify live state before mutation. No Cart, Opal, Matrix, UV, firmware or Supabase-log work is in this pass.

## 0. Live snapshot
- HBNF public surfaces: shared menu, Cart tray, Quick Round tray, Arcade, Stats, profile and layout-builder flows have current releases recorded in this ledger and INVENTORY. HBNF Worker/Arcade deploys use the Cloudflare API path authorized in OWNER_RULES, and as of 2026-12-15 also `arcade-deploy.yml` (GitHub Actions, scoped to hbnf-arcade only; the ban is lifted, see DECISIONS/OWNER_RULES 2026-12-15). Worker `hbnf` itself is still never deployed from this repo.
- Local Roots/D&U: production custom domain `https://localrootsdg.com/`; current Pages asset readback is `index-E9AR76Et.css`, confirming propagation beyond the pre-PR-502/503 bundle. PR #502 and #503 are live; the scoped D&U/Stencils guard remains the acceptance evidence.
- Good Work: separate product; no source or data changes in this pass.
- Agent startup (2026-12-15, Andrew work order): sessions read the START_HERE BOOT block plus one lane pack (`node scripts/ctx.mjs show <lane>` or branch `context-packs`), not the full memory files; continuation is `continue/<lane>.md`; `npm run preflight` before PRs; the hosted PROJECT_MEMORY check runs on every PR again; hbnf-arcade ships only through `scripts/deploy/arcade.sh` (no bundle upload through a chat connector). Production fails closed on the layout guard. Packs name their authority commit; check freshness per BOOT step 1.

## 1. HBNF
### Live now
- Quick Round native tray, focus behavior, menu mutual exclusion, live-board entry point, score entry, hole editing, basket/tee defaults and labels are released across PRs #871 onward. Cart and Quick Round edge controls use separate zones; short-height devices have a dedicated Quick Round upper band. While the Quick Round tray is open, competing Cart and edge handles are hidden and non-interactive.
- Shared site menu has stable dialog semantics, initial focus, Tab/Shift-Tab containment, opener `aria-expanded`/`aria-controls`, and focus restoration.
- Arcade popup/pause focus, route manifest, Stats offline fallback, and admin merge confirmation use controlled in-surface UI. Latest admin merge-confirmation Worker version `a395a08d-f8fa-4d3d-9e91-e58bad7fccfc`; rollback `bf7656d6-fb3a-4ce1-9578-370592a9a574`.
- 2026-12-14 18:30 PT: PR #990 (main `ac520ba`, alias-aware dedup in `mergeStudioRefs`, 5-column `.qrn-pair`) live as hbnf-arcade Version `68d7fe1f-1d8f-4d3d-a0fc-8dfb77167d38` (Cloudflare API upload; deployment list read 2026-12-15 shows it at 100 percent). Recorded late: #990 merged without a LEDGER update. Owner acceptance pending; no regression fixture or layout guard run for it.
- 2026-12-15 PT: Quick Round scoring on the main screen (PR #993, main `29af325`): canonical pad/basket model, setup-only tray, home Live card becomes a scorecard. Merged, not deployed.
- 2026-12-15 PT: Quick Round expiry, History and map (branch `quick-round-history-20261215`): a live round stops being live 60 minutes after the last user action (`last_activity_at`, checked on read, no job); expired rounds stay whole; History text link at the tray bottom (review, edit, delete, resume; edit rights by per-device key, other devices read-only); home map asks for this round by id (`qrLayoutShim` in me.js). Supabase migration `quick_round_history_20261215` applied 2026-12-15 with its embedded checks passing; rollback SQL `mc_v3/sql/quick_round_history_20261215_rollback.sql`. Page code not deployed; browser journey runs only on the Mac inside `scripts/deploy/arcade.sh`. Owner acceptance pending.
- 2026-12-15 PT: First Mac release run of #994 stopped in the browser journey (iPhone): the Pick your name pill covered the open tray's bottom controls, and the map test expected 2 hole numbers for 3 placed holes. Nothing deployed. Fixes on branch `quick-round-test-failfast` (pill hidden while the tray is open; test counts placed holes; journey fails fast and streams steps). Pending: Mac browser journey on iPhone, iPad and desktop, merge, one release, live check.
- 2026-12-15 PT: PR #996 (branch `qr-drag-icon-and-compact-rows`), Andrew's request to match Quick Round's hole-reorder drag icon to the bar icon just shipped in Local Roots' Layout Builder (PR local-roots#507) and tighten hole-row spacing. `me.js` `.qrn-dots` glyph swapped for the same box-shadow bar icon; `.qrn-hole`/`.qrn-pair`/`.qrn-par` margins and padding reduced. Clear buttons kept their text (locked in by the `Clear sits beside its selector` test) and the 44px drag target. `node scripts/test-quick-round.mjs --model` and the full Playwright journey both run clean against this branch with no new failures versus main (same 2 pre-existing `Edit a finished round` failures on iphone/ipad). Not deployed; ships with the next arcade release alongside #993 and the `quick-round-history-20261215` work already queued above.
### Open
- Full expert-recommendation program remains active: continue scoped audits and releases across HBNF, Local Roots and D&U. Owner grading and full real-device matrix remain separate acceptance steps where noted in BACKLOG.
### Rollbacks
- Quick Round: rollback from `68d7fe1f` is Version `b96418c8-1889-4dde-b089-079b21fd75aa`; after the next arcade release the rollback is `68d7fe1f`. Old page code keeps working with the new database functions (old call shape tested) (`npx wrangler rollback b96418c8-1889-4dde-b089-079b21fd75aa --name hbnf-arcade`).
- HBNF release rollback chain is recorded in INVENTORY and the relevant PR entries in DECISIONS/SESSION_LOG. Do not deploy from stored `worker/live` copies.

## 2. Local Roots
### Live now
- Public navigation focus/close behavior, Weather, D&U studio download behavior, route identity, shared decision dialogs and admin workflows are released through PRs #488-#496.
- PR #495 released shared `DecisionDialog` for review resolution and D&U destructive gallery actions. PR #496 merged `25e3b21d8a79b38fd5f6faa893acf7e7258dc453`: explicit `type="submit"` for actual login submission and `type="button"` for non-submit admin/D&U actions. Full `npm run build`, native prompt scan and CI checks passed. Current live assets: `index-Dh_z1LOK.js`, `index-DCu7PnGe.css`.
- PR #497 merged `c425161d5942d1a4fac15fb272d1293bd8a074b`: completed explicit submit/non-submit semantics in the remaining Local Roots and D&U admin forms. Checks passed and custom-domain readback now serves `index-p39jujjl.js` with `index-DCu7PnGe.css`. Rollback: prior Pages deployment associated with `index-Dh_z1LOK.js`.
- PR #498 merged `7785176141a6dfa052718629ca0fa29d24a83c53`: Layout Builder Quick now exposes explicit Build holes / Enter scores modes, and holes can be reordered from the left drag handle with score rows remapped alongside the move. Targeted HBNF/Layout Builder tests (5) and `node --check` passed; GitHub Domain tests/web build, Release evidence, and Cloudflare Pages checks passed. Full local TypeScript check was not runnable because `tsc` was not installed in the checkout. Rollback: prior Pages deployment serving the pre-#498 studio bundle.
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
- Priority A complete in this pass: shared HBNF Quick Round tray parity, durable Build holes / Enter scores state, factual tee/basket summaries and dialog semantics; Local Roots Layout Builder Quick now uses the same two-mode mental model and direct drag reorder.
- Priority B deferred intentionally: broad low-impact spacing/padding polish, minor menu density refinements, and any additional cosmetic inconsistencies that do not change a substantive workflow. Do not spend scarce usage on these until Priority A is fully graded and surplus usage is available.
- Route verification checkpoint: 14 current Local Roots/HBNF/D&U entry points returned HTTP 200 with expected titles on 2026-12-14 PT; no dead-route defect found.
- 2026-12-14 responsive guard checkpoint: post-#504 live D&U/Stencils guard is clean for Priority A defects: 54 runs, 0 failing runs, 0 failures. Remaining warnings are low-impact polish and remain deferred under the owner usage boundary.
- Local Roots PR #504: merged; merge SHA `37ab3c159602ee110b0c2be7d405dfdcea571606`; normalized legacy Stencil dialogs to the shared `.sheet`/`.card` structure. Local full build and hosted checks passed. Post-deploy scoped guard: 54 runs, 0 failing runs, 0 failures; 81 non-blocking warnings remain deferred. Rollback: pre-#504 Pages deployment.
- Full shared-style verification after PR #504: `npm run guard:layout -- --site lr --no-shots` completed 270 runs with no D&U/Stencils/navigation failures. Three failures were confined to the pre-existing HBNF Cart control endpoint CORS/network path on iPad viewports; 1,979 warnings are deferred polish. Do not reopen the completed D&U release for those unrelated Cart findings.
- Owner boundary reaffirmed 2026-12-14: meaningful workflow and functional defects remain Priority A. Minor spacing, padding, menu-density, line-height, truncation, and other cosmetic findings are documented as a Claude/surplus-usage queue and must not displace substantive work.
- Live propagation readback 2026-12-14: `https://localrootsdg.com/` serves `index-E9AR76Et.css`; this supersedes the pre-propagation `index-iV106hrC.css` checkpoint.
- Current HBNF live map verification: `npm run guard:layout -- --site hblive --page home,round --no-shots` completed 54 runs with 0 failures. Earlier map-control overlap/tap-target findings are stale and are not open defects in the current deployed state. Only two low-impact warnings remain: one iOS-12 CSS notice and a 2px header text-tight measurement.
- Verification for current change: `git diff --check`; full `npm run build` in `local-roots/app`; native `alert|confirm|prompt` scan remained clean; GitHub Release evidence, Domain tests and web build, and Cloudflare Pages checks all passed; `curl https://localrootsdg.com/` returned current asset references.
- 2026-12-14 defect correction: owner device review found the released Quick Round tray still presented backend-style `Tee 1` labels and no visible course map. Source commit `9f7b97a` now uses factual tee labels and user-facing `Basket N` labels, keeps only active physical references in selectors, and adds a live course-map preview to the tray. Deployed hbnf-arcade Version `fde86df3-0896-4ec2-96ce-c5cf1f00e36a`; both public me.js routes read back `qrn-map`, `qrMapDraw`, and the corrected bundle. Physical owner acceptance remains pending.
- 2026-12-14 follow-up defect correction: tee selectors now load all named tee pads, including inactive alternate pads, while basket selectors and the map remain restricted to active physical references. Source commit `de94774`; hbnf-arcade Version `6b0e4435-0b0a-4fce-a82e-5d219cef312d`. Live route readback passed; physical owner acceptance remains pending.
- 2026-12-14 label parity correction: tee labels now include both name and hole number, matching Layout Builder (`Main 1`, `Short 1`, etc.). Source commit `513a629`; hbnf-arcade Version `b505c1ad-b996-44f0-a80f-56cba37c8704`.
- 2026-12-14 list-scope correction: Quick Round tee and active-basket selectors now show the complete ordered course lists, not only references matching the current hole row. Source commit `18d495c`; hbnf-arcade Version `b42e8f69-a8de-4667-ae22-4faa62e1bcbe`.
- Quick Round semantics: `Hole N` is a user-created sequence slot, never a current-course-hole constraint. Complete ordered pad and active-basket selectors apply to every slot.
- 2026-12-14 custom-reference correction: Quick Round now merges Layout Builder's shared `hbnf_studio_state` custom pad/basket references into its ordered selectors and map. Custom names/positions such as Parking Lot and Practice 1 are preserved. Mobile pair controls use a four-column no-wrap layout so basket Clear stays beside its basket selector. Deployed hbnf-arcade Version `b96418c8-1889-4dde-b089-079b21fd75aa`; physical owner acceptance remains pending.
- 2026-12-14 owner rejection and Claude handoff: owner reports duplicate choices and still-broken mobile layout in Worker `b96418c8-1889-4dde-b089-079b21fd75aa`. Authoritative continuation is `PROJECT_MEMORY/handoffs/QUICK_ROUND_CLAUDE_HANDOFF_20261214.md`; current release is not accepted.
