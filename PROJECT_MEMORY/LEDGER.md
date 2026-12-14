# LEDGER: current truth, 2026-12-14 PT

Canonical current state. Historical detail remains in dated LEDGER_ARCHIVE files. Verify live state before mutation. No Cart, Opal, Matrix, UV, firmware or Supabase-log work is in this pass.

## 0. Live snapshot
- Meta social: portfolio 1358262479319343 is preserved; all three Page/Instagram pairings and read-only API access are verified. B-001 is staged. Facebook profile fields and LR logo were configured; Meta generated public profile-photo timeline items on LR and D&U. No authored posts were published.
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

## 8. Meta social
- Business portfolio 1358262479319343 is preserved; intended administrative name is Local Roots. All six assets are in the portfolio and correctly paired: Local Roots Page 1125814650614636 ↔ @localrootsdg 17841410328714832; Dyedandunattached Page 1054433437756627 ↔ @dyedandunattached 17841427253094101; HB Night Flyers Disc Golf Page 901373199721772 ↔ @hbnightflyers 17841447362243240. Read-only Graph API returned all three pairings.
- Facebook access shows Andrew Playsdiscgolf with full access to the Pages. In Instagram access UI, Local Roots Disc Golf and dyedandunattached show full access; for HBNF, the brand identity shows full access while Andrew Playsdiscgolf shows partial (Content, Messages, Community activity, Ads, Insights). Andrew reports full management access. Record this UI discrepancy; no permission broadening needed for the approved app grant.
- Existing content was inspected. Preserve HBNF: Instagram had 58 posts, 232 followers, 739 following, existing bio/site link/logo; Facebook had existing posts, 45 followers, site link and Tuesday 5:30 PM details. LR and D&U Instagram had 0 posts before setup. Do not duplicate HBNF's Dec 15 Glow event content.
- Local Roots Facebook intro is “Disc golf events in Southern California.”; website https://localrootsdg.com/. Profile picture now uses existing approved app/public/brand/local-roots-admin-icon-512.png, whose cream #F4ECDF, brown #3A2618 and sage #9FB06A colors match the rendered site. Meta automatically created public “updated their profile picture” timeline items. Content Library bulk delete reported success, but a fresh public Page view still showed the items; “Hide from Page” did not remove them. Do not make another profile-image change unless Meta's automatic public update can be prevented or its removal is verified.
- D&U Facebook intro is “Disc golf dye and stencil tools.”; website https://localrootsdg.com/dyed-and-unattached/. Current official icon is monochrome; do not recolor/redesign or update until a change can be made without a public auto-generated timeline item. Its profile-photo setup also produced an automatic public update item; its removal is not verified. The D&U gallery pair in B-001 is actual site imagery, captionless.
- HBNF existing profiles/assets remain unchanged and match the live site palette. No Instagram profile changes were made this turn. No authored post, story, reel, message, automated public reply, or intentional feed post was published. No cost incurred.
- Meta Developer app Local Roots Publishing ID 2548184655591748, under portfolio 1358262479319343. Owner accepted Meta Platform Terms/Developer Policies. OAuth grant completed for the recommended least-privilege scopes: business_management, pages_manage_posts, pages_read_engagement, pages_show_list, instagram_basic, instagram_content_publish. A read-only Graph API request verified all three pairings. The test token was ephemeral and is not stored in chat, project records, or source control; no durable secret storage or publishing integration was built. No comment moderation, DMs, ads, or automated replies were authorized.
- Queue and batch approval protocol: social_media/CONTENT_REVIEW_QUEUE.md. B-001 factual drafts use the live Local Roots events list and existing D&U gallery photos. Each public item requires Andrew's exact item/target/action/time approval; edits require renewed approval. Stage only minimal facts and existing approved assets. No marketing or stylistic copy. PR #988 remains the canonical change path; merge only after the required PROJECT_MEMORY check passes.
- Remaining: set final administrative portfolio name when Meta allows without disrupting ownership; populate LR and D&U Instagram profiles; resolve D&U brand-color icon using exact approved artwork and site palette without causing an unwanted public timeline item; secure any future durable credential outside project docs/chat; determine Meta App Review/production-access requirements before implementing publishing. No publishing software was built in Work.

- Launch staging update: B-001 now includes the Local Roots Instagram event listing. B-002 stages the existing silent HBNF Glow reel unchanged for Instagram and Facebook. The recommended tomorrow batch is LR event listing to both targets, D&U captionless gallery pair, and the existing HBNF reel. No stories, new artwork, captions, hashtags, or authored content were published.
