---
name: HISTORY_BACKFILL
---
# HISTORY BACKFILL (2026-11-10 to 2026-11-21)

Built from objective records (merged PRs, migrations, Drive MASTER_INDEX Part 4). Where this file and LEDGER differ, LEDGER wins. Times PT; PR dates are UTC.

## Verified milestones (owner-confirmed or evidenced)
- 2026-11-17 Glow round: UDisc to Matrix score delivery BUILT AND VERIFIED LIVE by Andrew during the round. Worker hbnf v397+ has the UDisc redirect fix. Do not rebuild or re-verify. Migrations: hbnf_oneoff_rounds_v1, hbnf_oneoff_set_tag_v1, hbnf_oneoff_tag_apply_v1 (2026-11-15/16), hbnf_cart_bridge_v1 (2026-11-18).
- Cart: Elite Matrix WLED 16.0.1 with custom firmware g28 to g30 (rollback g26/g28); cloud shows matrix and aux online, desired revision 138. Underglow dark pending ferrules on wire ends (Andrew reporting back); UV works.
- Worker hbnf live at v438+ (repo copy is a stored snapshot, not truth). hbnf-site PR #4 reconciled repo to v422; deploy workflow is manual only, never deploy it (regressed live on 2026-11-20, rolled back).
- 2026-11-15 to 2026-11-17 Coordinator lanes A-E (Drive CODEX_WORKLOG): A recovery-only admission PASS (36 events, 0 production changes), B Safari 12 fallback PR #192 source-reviewed not admitted, C PR #190 merged, D dye calibration has no physical measurements (accuracy unknown), E season/finals spec exists, public projection unresolved. See Drive MASTER_INDEX Part 4 for full text.
- 2026-11-20: LR security fixes on LR Supabase (RLS on lr_backup_20261110_glow, trigger fn exec revoked). HBNF trigger-function revoke was DENIED by classifier and remains unapplied; HBNF is at the edge-function limit.

## Merged PRs: local-roots


**2026-11-17**
- #205 D&U stencil: PNG repair CLI, PNG codec, CI step for app unit tests
- #206 LR: section tab row visible on mobile (no menu button needed)
- #207 D&U stencil compiler: one-click vinyl-ready output in Dye Studio admin
- #208 D&U prompt: limit neck length, restore face and coat detail
- #209 D&U review: show original photo beside each candidate
- #211 LR: older iOS Safari (iPad mini, iOS 12) compatibility
- #212 LR: fix render crash on iOS 12 (media query listener and dialog fallbacks)
- #213 LR: weather details on older iOS (matchAll and String.at shims)

**2026-11-19**
- #218 Dye Studio: rebuilt designer with admin recipe log
- #219 Stencil studio and admin Designs dashboard
- #221 Studio in LR shell, Stripe/Box direct manipulation, layer SVGs, DU tool cards
- #222 D&U page overhaul and stencil-first flow
- #223 Stencil styles with recognizable defaults
- #224 Stencil cutout, auto frame, style button fix
- #225 Back up line-drawing stencil research
- #226 Line-drawing Photo stencil
- #227 Back up generative stencil trial notes
- #228 Generated stencil flow with limits
- #229 Stencil adjustments and counted regenerate directions
- #230 Stencil design thumbnails, quieter counter, lower limits
- #231 Watermarked Save image, du-notify, hourly generation cap
- #232 Watermark visible on black and white areas
- #233 Directions Lighter, Bolder, Closer
- #234 Save image uses real D&U logo and brand colors
- #235 Stencil editor rebuild: disc preview, Detail, Zoom, Rotate, Mirror, tap edit, Undo/Redo
- #236 Safe-zone check after centering
- #237 Dye Studio editor v2
- #238 Erase sheet: open at full view
- #239 Detail slider: visible line-weight control
- #240 Erase crisp pixels; Detail range -3..4
- #241 Lean controls: remove Simplify, Detail 0-4
- #242 Safe diameter 170 mm
- #243 Clear sub-viable highlight islands before compile

**2026-11-20**
- #244 Dye Studio: single Disc flow, plastics, optional Rim
- #245 Plastics trimmed to Star, Champion, Glow; Rim in plastic row
- #246 Dye Studio: photo stencil as a layer, tabs removed
- #247 Dye Studio: standalone Stencil mode, rim on base disc, no fallback preview, admin usage tally
- #248 D&U: separate Stencil and Dye design pages
- #249 Dye studio cleanup, recipe reliability, Copy/Save rework
- #250 Dye design: additive overlap blending
- #251 Dye engine v11: layering vs blending, base color, refit
- #252 Dye engine v12 and disc picker
- #253 Dye design: no strength sliders, standard-bath layering model
- #254 Dye studio: evidence notes and test
- #255 Dye studio: photo evidence tests (148993)
- #256 Dye studio: remove Base plastic option
- #257 Dye studio: neon yellow photo test, evidence
- #258 Dye studio: layering competition and sweep test
- #259 Dye studio: Champion veil fit
- #260 Dye studio: image coverage notes
- #261 Dye studio: image residual analysis
- #262 Dye studio: labeled forum tests
- #263 Dye studio: Dye A Day evidence notes
- #264 Dye studio: coat wording in recipe text
- #265 Dye studio: refit UV Blast Green spectrum
- #266 Dye studio: refit UV Blast Chartreuse spectrum
- #267 Unified shell foundation: tokens, section accents, HBNF logo
- #268 Unify segmented controls and D&U gallery loading
- #269 Align Weather, event detail and HBNF to shared tokens
- #270 Rebuild public skin: shell, page bands, Events, HBNF, D&U, Weather
- #271 Overhaul public UI: single header, Cabin type, desert palette, no-scroll tools
- #272 Embed real HBNF site, correct gallery aspect, fixed-viewport tool shells
- #273 Event detail heading alignment
- #274 UX: gallery, event cards, submit page
- #276 Weather status, focus ring, contrast test
- #277 Add handoff doc
- #278 Dye design layout and Clear, compact event cards, nav spacing
- #279 HBNF deep link, smoke script, D&U mobile header
- #280 Events inline details + sources; Dye layer x, Champion; Stencil layout
- #281 Handoff update
- #282 Events start time, uniform Champion, disc first
- #283 Weather charts tiled; dye disc collapses on add layer
- #284 Phone layouts, uniform day charts
- #285 Phone polish round 2
- #286 D&U landing portrait fill, nav centering
- #287 Dye toolbar phone fit
- #288 Stencil toolbar phone fit
- #289 Stencil workflow: progress, gestures, sticky session, dye transfer
- #290 Stencil init fix
- #291 D&U wordmark size and color
- #292 Gallery reframing and dachshund disc
- #293 Fix Dye design blank page
- #294 Stencil photo step and side-by-side

**2026-11-21**
- #295 Stencil persistence, circular crop, gestures; gallery cache bust
- #296 Add mandatory PROJECT_MEMORY pointer for all AI clients

## Merged PRs: hbnf-site


**2026-11-18**
- #4 Reconcile repo with live hbnf worker v422 (acac8a4e)

**2026-11-20**
- #10 hbnf-edge source, live snapshot, recovery rules
- #11 Daily live backup of deployed worker code
- #12 Allow backup run by branch push
- #13 Backup: tolerate limited token
- #14 Store deployed hbnf v438 code; guard wrangler target
- #15 Edge: Ace Pot in status banner, slim embed header
- #16 Edge: tighter embedded header
- #17 Edge phone layout
- #18 Edge: scorecard par order, hide cart launcher, phone fit
- #5 Compact embedded mode inside Local Roots shell
- #6 Add deploy workflow
- #7 Fix CI install build approvals
- #8 Inject embed style in worker
- #9 Disable push-triggered deploy

**2026-11-21**
- #19 Add PROJECT_MEMORY and agent mandate

## Supabase migrations since 2026-11-10
HBNF (phcpbvuqibyarpfrftgx): 20261115202631 hbnf_oneoff_rounds_v1; 20261116013028 hbnf_oneoff_set_tag_v1; 20261116013420 hbnf_oneoff_tag_apply_v1; 20261118214735 hbnf_cart_bridge_v1. Earlier: glow atomic week sync and UDisc event bindings (2026-10-30/31), shared tag lifecycle (2026-10-17), cart core and device pairing (2026-09-26/27).
LR/D&U (wtymjxscneufjlkkywyg): 20261112003006 recurring series engine; 20261112011819 lr_complete_past_events_daily; 20261112020239 lr_publication_policy_v2; 20261118074707 lr_record_series_field_evidence_v1; 20261118082655 du_passive_dye_calibration_v1; 20261119062623 du_dye_recipes (+grants, designs storage); 20261119111835 du_stencil_gen_log (+usage 11-20); 20261119205749 add_du_notify; 20261121071319 enable_rls_lr_backup_20261110_glow; 20261121071450 revoke_trigger_fn_exec_lr.

## Where the rest of the history lives
Drive HBNF_MASTER_INDEX (1FirOI2h69s23IQTPEYylCn_t8965ywpBVglnPYp9AOk) Part 4 change log; CODEX_WORKLOG 1K5MXkSNM-UvJ06PXnBHpQ-U2Ptm41hxt0iJWOsAr4ps; CLAUDE_HANDOFF_2026-11-15 131IvaDlonJah1oL0uJ26KEByd0gZ5PonR-gR4tZxuh8; chat URLs in HISTORY.md. Cloudflare worker version history and Mac firmware (~/local-roots/work/elite_618wl_prep/src_g27) are listed in INVENTORY.md.

## Cloudflare worker deployments (UTC, from API 2026-11-21)
- hbnf (origin, official UDisc sync): 11-18 10:00 to 10:10 several uploads; 11-18 22:09 version 1fedce2a (v438, current good); 11-20 19:54 and 19:57 wrangler deploys from hbnf-site (a4a15533, bdcc46b1) REGRESSED assets and code; 11-20 20:46 rolled back to 1fedce2a (v438). Never deploy the repo to hbnf.
- hbnf-edge: 11-20 21:51 to 22:38 about ten upload deployments (Edge embed header, Ace Pot banner, phone layout, scorecard par order); current 0b62675c.
- hbnf-oneoff: 11-15 20:27 0d8cc4d5, 20:30 2ea4e144 (current).
- hbnf-round: 11-16 03:57 0d0957b7 (current).
