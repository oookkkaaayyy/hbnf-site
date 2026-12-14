# LEDGER: current truth, 2026-12-14 PT

Canonical current state. Historical detail remains in dated LEDGER_ARCHIVE files. Verify live state before mutation. No Cart, Opal, Matrix, UV, firmware or Supabase-log work is in this pass.

## 0. Live snapshot
- HBNF public surfaces: shared menu, Cart tray, Quick Round tray, Arcade, Stats, profile and layout-builder flows have current releases recorded in this ledger and INVENTORY. HBNF Worker/Arcade deploys use the Cloudflare API path authorized in OWNER_RULES. GitHub Actions is not a deploy path.
- Local Roots/D&U: production custom domain `https://localrootsdg.com/`; current Pages asset readback is `index-E9AR76Et.css`, confirming propagation beyond the pre-PR-502/503 bundle. PR #502 and #503 are live; the scoped D&U/Stencils guard remains the acceptance evidence.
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

- 2026-12-14 | social-media lane | Created durable 14-item visual review board and evidence record on branch codex/social-media-setup-20261214. Live source readback: localrootsdg.com events and D&U gallery; Meta Business Suite portfolio 1358262479319343, visible asset 1125814650614636, Published 0, Scheduled 0, Drafts 1. No publication or scheduling action taken. Open: six-account settings readback, profile completion, Meta developer access.

- 2026-12-14 | social-media Meta verification | Verified portfolio `1358262479319343` is named Local Roots; three Facebook Page IDs; three Instagram IDs; all three IG/Page pairings; existing app `Local Roots Publishing` asset ID `2548184655591748`, Andrew full access, no connected assets. Pending owner confirmation before the permission-changing Connect assets action.

- 2026-12-14 | social-media Meta API verification | Existing Local Roots Publishing app use cases verified; read-only Graph API `/me`, `/me/accounts` with all six assets, and `/me/permissions` succeeded. Granted publish permissions are recorded in SOCIAL_MEDIA_SETUP_20261214.md. No public action performed. Profile field-by-field readback for LR/D&U remains the only open verification item.

- 2026-12-14 | social-media final profile audit | HBNF Instagram profile readback complete: factual bio and website present. Public LR and D&U profiles read: no public bio or website. No edits made because authenticated edit controls exposed only HBNF. Exact owner-only step recorded in SOCIAL_MEDIA_SETUP_20261214.md.

- 2026-12-14 | social-media profile text | Instagram account switcher verified for @localrootsdg and @dyedandunattached; approved factual bios saved and independently read back. Desktop Instagram explicitly blocks website-link editing and photo upload was not completed. Remaining owner-only action is mobile Instagram profile links/photos; no public content action occurred.

- 2026-12-14 | social-media public readback | @localrootsdg visibly shows `Southern California disc golf events`; @dyedandunattached visibly shows `Disc dyeing and stencils`. Website links and approved profile icons remain the exact mobile-only owner action.


2026-12-14 | Social-media completion correction

- Independently verified after owner mobile action: @localrootsdg shows the Local Roots bird/LR profile photo and approved factual bio; @dyedandunattached shows the Dyed & Unattached tombstone profile photo and approved factual bio.
- The D&U website link is the owned branded domain https://dyedandunattached.com/ and it resolves to the live D&U page.
- Repaired the review board markup. Verification: 14 article cards, 14 READY FOR OWNER REVIEW statuses, no template interpolation or duplicate script artifacts.
- No public content action was taken.


2026-12-14 | Launch-ready completion pass

- Review board verified: 14 article cards, 14 READY FOR OWNER REVIEW statuses, six exact Meta target identifiers present, actual source URLs present, and no template/placeholder artifacts.
- Profile state verified: all six account identifiers and pairings recorded; LR and D&U bios and profile photos publicly verified; D&U branded domain is https://dyedandunattached.com/.
- Meta app/API configuration recorded; no public content action taken. Published/scheduled safety remains preserved.
- The board is the durable owner-review deliverable. Publication remains intentionally disabled pending owner approval of individual content.
