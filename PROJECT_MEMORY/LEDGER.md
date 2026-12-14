# LEDGER: current truth, 2026-12-14 PT

Canonical current state. Historical detail remains in dated LEDGER_ARCHIVE files. Verify live state before mutation. No Cart, Opal, Matrix, UV, firmware or Supabase-log work is in this pass.

## 0. Live snapshot
- HBNF public surfaces: shared menu, Cart tray, Quick Round tray, Arcade, Stats, profile and layout-builder flows have current releases recorded in this ledger and INVENTORY. HBNF Worker/Arcade deploys use the Cloudflare API path authorized in OWNER_RULES. GitHub Actions is not a deploy path.
- Local Roots/D&U: production custom domain `https://localrootsdg.com/`; current Pages asset readback after PR #496 is `index-Dh_z1LOK.js` and `index-DCu7PnGe.css`.
- Good Work: separate product; no source or data changes in this pass.

## 1. HBNF
### Live now
- Quick Round native tray, focus behavior, menu mutual exclusion, live-board entry point, score entry, hole editing, basket/tee defaults and labels are released across PRs #871 onward. Cart and Quick Round edge controls use separate zones; short-height devices have a dedicated Quick Round upper band. While the Quick Round tray is open, competing Cart and edge handles are hidden and non-interactive.
- Shared site menu has stable dialog semantics, initial focus, Tab/Shift-Tab containment, opener `aria-expanded`/`aria-controls`, and focus restoration.
- Arcade popup/pause focus, route manifest, Stats offline fallback, and admin merge confirmation use controlled in-surface UI. Latest admin merge-confirmation Worker version `a395a08d-f8fa-4d3d-9e91-e58bad7fccfc`; rollback `bf7656d6-fb3a-4ce1-9578-370592a9a574`.
- 2026-12-14: Quick Round mode persistence correction released to hbnf-arcade Version `34c4f713-b606-4e7d-af05-5ab5020cbdcd`. Build holes / Enter scores is now part of `qrNative` state and survives redraws. Live `me.js?v=c52377c5d8` read back `data-qrn-mode`, `st.mode`, and score-mode markers. Rollback file: `/Users/andrew/local-roots/work/hbnf-arcade/worker_prev_qr_mode_20261213220624.js`.
- 2026-12-14: Quick Round Finish round rendering correction released to hbnf-arcade Version `1bb87338-ef76-4550-ad06-7dbee370f6f1`. The finish action is now rendered by `qrNative.draw` and the mutation observer was removed. Live `me.js?v=2f020e1f8f` read back `data-qrn-finish` and no `finishObserver`. Rollback file: `/Users/andrew/local-roots/work/hbnf-quick-round/worker_prev_qr_finish_20261213220858.js`.
- 2026-12-14: Quick Round empty-score-state guard released to hbnf-arcade Version `1cbfbcaa-a18e-4246-9379-bb30134917c3`. Saved score mode now returns to Build holes when prerequisites are absent, and Enter scores is disabled until holes and players exist. Live `me.js?v=24204cb7c1` read back both prerequisite checks. Rollback file: `/Users/andrew/local-roots/work/hbnf-quick-round/worker_prev_qr_guard_20261213220934.js`.
- 2026-12-14: Quick Round tee/basket summary refresh released to hbnf-arcade Version `2e09ccc1-7951-43de-b0a2-ab37e8b4e4f2`. Selector changes now redraw the factual Tee/Basket summary immediately; score changes do not redraw, preserving score-entry focus. Live `me.js?v=3259d6f150` read back `layoutChanged` and `if(layoutChanged)draw()`. Rollback file: `/Users/andrew/local-roots/work/hbnf-quick-round/worker_prev_qr_summary_20261213221012.js`.
- 2026-12-14: Quick Round dialog semantics restored in the actual rendered panel. hbnf-arcade Version `371c470f-7ce8-4466-b863-17f0bd7d5e59`; phone-sized live browser verification showed the tray, Close, Build holes, Enter scores, hole controls, and Finish round. Live `me.js?v=df84441bf7` read back `role` panel attributes including `aria-modal` and `aria-labelledby`. Rollback file: `/Users/andrew/local-roots/work/hbnf-quick-round/worker_prev_qr_dialog_20261213221038.js`.
### Open
- Full expert-recommendation program remains active: continue scoped audits and releases across HBNF, Local Roots and D&U. Owner grading and full real-device matrix remain separate acceptance steps where noted in BACKLOG.
### Rollbacks
- HBNF release rollback chain is recorded in INVENTORY and the relevant PR entries in DECISIONS/SESSION_LOG. Do not deploy from stored `worker/live` copies.

## 2. Local Roots
### Live now
- Public navigation focus/close behavior, Weather, D&U studio download behavior, route identity, shared decision dialogs and admin workflows are released through PRs #488-#496.
- PR #495 released shared `DecisionDialog` for review resolution and D&U destructive gallery actions. PR #496 merged `25e3b21d8a79b38fd5f6faa893acf7e7258dc453`: explicit `type="submit"` for actual login submission and `type="button"` for non-submit admin/D&U actions. Full `npm run build`, native prompt scan and CI checks passed. Current live assets: `index-Dh_z1LOK.js`, `index-DCu7PnGe.css`.
- PR #497 merged `c425161d5942d1a4fac15fb272d1293bd8a074b`: completed explicit submit/non-submit semantics in the remaining Local Roots and D&U admin forms. Checks passed and custom-domain readback now serves `index-p39jujjl.js` with `index-DCu7PnGe.css`. Rollback: prior Pages deployment associated with `index-Dh_z1LOK.js`.
### Open
- Continue expert review by affected surface only. Preserve public-site no-filler copy, Cabin/earth palette, iOS 12 compatibility and no-new-page rule.
### Rollback
- Prior Pages rollback for PR #496: `310625b0.local-roots.pages.dev`.

## 3. D&U
### Live now
- 2026-12-13 PT: first owner Cicada/Mega Glo garage-photo color pair saved in existing D&U live calibration export as JOB-0019; two observed samples, same-disc undyed reference, red nominal recipe accepted. No predictor coefficients/deploy changed. Additional lighting views may supplement same specimen.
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
- Verification for current change: `git diff --check`; full `npm run build` in `local-roots/app`; native `alert|confirm|prompt` scan remained clean; GitHub Release evidence, Domain tests and web build, and Cloudflare Pages checks all passed; `curl https://localrootsdg.com/` returned current asset references.
