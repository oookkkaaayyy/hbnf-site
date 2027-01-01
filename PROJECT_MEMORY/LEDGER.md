# LEDGER: current truth, 2026-12-16 PT

Canonical current state. Historical detail remains in dated LEDGER_ARCHIVE files (full prior content of this file as of each archive date, included). Verify live state before mutation. No Cart, Opal, Matrix, UV, firmware or Supabase-log work is in this pass.

## 0. Live snapshot
- HBNF surfaces: releases in ledger/INVENTORY. Deploys: Cloudflare API (OWNER_RULES) or arcade-deploy.yml. Worker `hbnf` never deployed from this repo.
- Local Roots/D&U: production domain `localrootsdg.com`; PR #502/#503 live, confirmed propagated past the pre-502/503 bundle.
- Good Work: separate product; no source or data changes in this pass.
- Agent startup rules: see START_HERE BOOT block (authoritative). 2026-12-16: ctx.mjs root path decoding fix for volumes with spaces, gate pending.
- 2026-12-21: zero-AI shipping live: `scripts/ship.mjs`, `Automerge: yes`, self-fitting packs, generated NEXT.md, `main` accepts only green PRs. Detail: continue/usage-automation.md.

## 1. HBNF
### Live now
- Quick Round tray (focus, menu exclusion, live-board, score/hole entry, basket/tee defaults) released across PRs #871 onward; Cart/edge handles hidden while tray is open.
- Shared site menu has stable dialog semantics, initial focus, Tab/Shift-Tab containment, opener `aria-expanded`/`aria-controls`, and focus restoration.
- Arcade UI safeguards, Quick Round main-screen scoring #993, PR #1013 (5/6 home bugs), #1002 (Glow home map default), basket-label fix, PR #1005 (Glow score-slot feed), PR #1007 (tag confirmation), PR #1011 (mobile tap race): merged and deployed, superseded by the current live Version (Rollbacks below). Full detail: LEDGER_ARCHIVE_20261216.md, LEDGER_ARCHIVE_20261221.md.
- 2026-12-18/19 PT: Map/team gate (`!!x.eventId`) was wrong; PR #1020 builds it from holedata.js's HBD.L instead, no GPS needed. 13/15 untracked rounds fixed, live-verified. Detail: SESSION_LOG.
- 2026-12-19 PT: Phase 2 Opal pull model: live on the real Opal's cron now (fixed DNS self-loop + binary-HTTPS mangling found on real hardware). Detail: SESSION_LOG, continue/hbnf-mac-dependency-removal-20261218.md.
### Open
- 2026-12-21 PT: Shared player profiles remain draft in HBNF #1044 and Local Roots #512. Zero new cost, persistent low-friction device identity, in-place profile controls, UDisc scoring, and the existing single tag authority are hard requirements.
- 2026-12-21 PT: PR #1044 removed the rejected email/OAuth/account-claim path in commit `a9d872c`. The accepted branch now keeps Tuesday Glow's server-authoritative per-round tag confirmation plus the shared menu profile control, which shows the selected player/Guest and opens the existing picker in place. Existing same-browser device identity remains the temporary foundation. The legacy cross-domain URL-fragment device handoff is not accepted and must be replaced by a short-lived one-time handoff before completion. No auth settings, production schema, player data, email, cost, or deployment changed. Mac Bridge issue #413 is verifying the unchanged menu implementation on desktop/mobile; receipt pending.
- Throw Analysis (2026-12-31): CONTRACT.md R1-R13, PLAN_v7.md, STATUS_20261231.md. iPhone standalone page https://hbnf-throw.azworker.workers.dev (worker hbnf-throw, source mc_v3/throw_web, live build throw-be9aebd16b58, sources p23): video playback with skeleton and tip popups, priority report with coach clips, per-thrower Drive save. Mac gate PASS 8/8. Open: real iPhone and Google sign-in test (Andrew), shot type, elbow/hip/shoulder measures. Gates and wording are Claude proposals, not approved.
- Unified operations (post-#1005): rehearsal/release. See `continue/hbnf.md` and `handoffs/HBNF_UNIFIED_OPERATIONS_20261216.md`.
- Owner device check pending: `#tags` organizer tray, player tag-confirmation prompt, and the new Glow payout line.
- Expert-recommendation program active across HBNF/LR/D&U; owner grading/device matrix separate (BACKLOG).
- Route: PASS.
- 2026-12-28 PT: Putting wind arrow (hbnf_games.h, Putt class) draws a full arrowhead for headwind and tailwind, PR #1085. Not deployed until merged and arcade.sh --production runs.
- 2026-12-28 PT: Putting wind arrow rebuilt into phone engine (mc_v3/site/phone/engine.js, source 394b762a9cb0) from hbnf_games.h; PR for engine rebuild. Deploy pending.
- 2026-12-28 PT: Putting wind shown as a one-row meter above the basket (hbnf_games.h, Putt): grows left or right, length = strength; same pixels on matrix and phone. PR 1088, engine rebuilt (source 26d3f0beb5d9). Deploy pending.
### Rollbacks
- 5-of-6 UI bugs fix (current live hbnf-arcade deploy): live Version `b7df8bae-3cd0-4031-9e75-9130d550e52f`; rollback `86e1d2c2-784a-4328-8680-49926d586cb8` (`npx wrangler rollback 86e1d2c2-784a-4328-8680-49926d586cb8 --name hbnf-arcade`).
- HBNF release rollback chain is recorded in INVENTORY and the relevant PR entries in DECISIONS/SESSION_LOG. Do not deploy from stored `worker/live` copies.

## 2. Local Roots
### Live now
- Public navigation focus/close behavior, Weather, D&U studio download behavior, route identity, shared decision dialogs and admin workflows are released through PRs #488-#496.
- PR #495 released shared `DecisionDialog` for review resolution and D&U destructive gallery actions. PR #496 merged `25e3b21d8a79b38fd5f6faa893acf7e7258dc453`: explicit `type="submit"` for actual login submission and `type="button"` for non-submit admin/D&U actions. Full `npm run build`, native prompt scan and CI checks passed. Current live assets: `index-Dh_z1LOK.js`, `index-DCu7PnGe.css`.
- PR #497 merged `c425161d5942d1a4fac15fb272d1293bd8a074b`: completed explicit submit/non-submit semantics in the remaining Local Roots and D&U admin forms. Checks passed and custom-domain readback now serves `index-p39jujjl.js` with `index-DCu7PnGe.css`. Rollback: prior Pages deployment associated with `index-Dh_z1LOK.js`.
- PR #498 merged `7785176141a6dfa052718629ca0fa29d24a83c53`: Layout Builder Quick now exposes explicit Build holes / Enter scores modes, and holes can be reordered from the left drag handle with score rows remapped alongside the move. Targeted HBNF/Layout Builder tests (5) and `node --check` passed; GitHub Domain tests/web build, Release evidence, and Cloudflare Pages checks passed. Full local TypeScript check was not runnable because `tsc` was not installed in the checkout. Rollback: prior Pages deployment serving the pre-#498 studio bundle.
- 2026-12-28 PT: Event pipeline (Supabase wtymjxscneufjlkkywyg), owner-directed: policy v3; lr_public_events() hides unpinned upcoming events unconfirmed 21 days (pin_visible; pinned Morley Field Classic, Cowtown Throwdown); local-roots #519 (main 9492ce7) removed the on-site notice, Pages prod 7423d0d6, rollback b2387965-7d70-47c4-ac32-b9c574c754bd, no release receipt (owner approved). Details: continue/lr.md, INVENTORY.
- 2027-01-01: Supabase usage rows removed; usage API answers 403 "not available yet" (secret USAGE_API_TOKEN set; rows auto-appear).
### Open
- Event pipeline: Morley Field Classic and Cowtown Throwdown unconfirmed (pinned visible); about 21 coverage gaps need dated sources; 8 pattern series end 2027-01-31 unless re-verified; 27 staging-health review items uninvestigated.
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

- Local Roots PR #496 to #501 release evidence moved to LEDGER_ARCHIVE_2026-12-22_release-evidence.md (2026-12-22, size cap).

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

- 2026-12-21 PT: Owner corrected the shared-profile premise (actual use confirms: device/name selection often does not stick); player status is inconsistently visible across sites and there is no user-managed profile. Do not extend the bespoke picker as the accepted foundation. Current `mc_v3/site/me.js` uses local `hbnfd` plus server device state and URL-fragment handoff on family-site clicks, so direct visits and other pages do not guarantee a visible persistent identity. Official Supabase docs: passkey registration requires a confirmed non-anonymous user, excludes SSO users from registration, and passkeys are domain-scoped; not a direct cross-domain answer. Supabase OAuth server is included in Free with no separate charge, but is beta and requires client registration and an authorization UI. No auth, schema, player-data, email or deployment changes. Next: compare supported standard routes against no-cost and low-friction requirements before editing either PR.
- 2026-12-21 PT: Best-supported low-maintenance direction identified: use the existing HBNF Supabase Auth project as the single player identity authority, with its maintained Google social sign-in and persistent Supabase sessions, and let HBNF/LR/D&U profile pages use that same project's Auth user UUID. This avoids a custom device-cookie identity and avoids Supabase's beta OAuth-server feature. The current HBNF/Local Roots profile page can be adapted to the standard Google provider flow; approved UUID-based player linking remains one-time and reviewer-verified. Google provider credentials and allowed return URLs are not configured; no auth settings changed. Current Supabase Free lists social OAuth and 50,000 MAU included; no provider or service can be promised permanently free. Official docs say browser sessions persist by default, auto-refresh, and last indefinitely unless ended/configured otherwise. Cross-site local sessions remain per-origin, so the first Google sign-in may occur once on each site; thereafter the player link is shared and name selection is not repeated.
- 2026-12-21 PT: Andrew explicitly rejected the standalone full-page sign-in screen shown in the HBNF preview. Required: no separate profile-page navigation; open account/profile in place in a compact popup/popover/drawer, match each site's established visual style, and expose a consistent visible identity/profile control across relevant pages. Both PRs remain draft; the current screen/source is not accepted.
- 2026-12-22 DONE: shared player identity, profile-first menu, LR/D&U arcade routes (PR #1044, #1070). Deploy of hbnf-arcade follows #1070.
- 2026-12-22 IN PROGRESS: arcade deploy of #1072 (also: test stand-in now expires on read like the SQL; desktop expiry check failed on the stand-in, not the server) (header, LR/D&U tab bar hidden, tag prefill) stopped at Quick Round "Delete asks once more" test flake; fix = test waits for row detach (branch fix/quick-round-delete-timing). Live still 795e5701 until deploy passes.
- 2026-12-22 LIVE: hbnf-arcade version 795e5701-d8be-4c72-88b1-e328804ecde6 (rollback 59fbf7d2-f7d2-4a6c-8e54-4196f18efc74). Backup: LaunchAgent com.andrew.hbnf-nightly-backup daily 04:10 mirrors all GitHub repos (git clone --mirror, bundles to Drive Backups/HBNF/bundles, weekly restore test with git fsck). Gaps: Supabase dumps need DB credentials; Time Machine needs one manual enable.
- 2026-12-22 header: name sits left of the menu icon (unboxed); profile and tonight tag popups prefill the tag on file.

- 2026-12-22 | Claude | Layout history: worker and lookup table live; 4 weeks labelled; handoff note added (PR 1075). History switch pending.
- 2026-12-22 CODE: profile popup shows labels on Name, Tag number and UDisc username (mc_v3/site/me.js); not yet deployed (rollback: revert PR)

- 2026-12-22 | Claude | Layout history switch: Past layouts reads hbnf_week_layouts (local-roots PR 513). Open: team scores for new weeks still static.
- 2026-12-22 LIVE: hbnf-arcade e7c74c11-d805-4cc6-8299-00e9154f8e51 from ca85fc70 (rollback 423fbbd6-397c-47d6-a8d0-36d93c164da8); profile popup labels live

- 2026-12-22 | Claude | DONE: local-roots PRs 514 to 517; worker save fix (unnamed_holes column); tiebreak reading in hbnf_ingest_round_v1; hbnf_week_summaries RPC; Dec 22 round record and tiebreak. 2026-12-23 DONE: per-hole assignable mando and OB, local-roots PR 518. Vetted live 2026-12-23: print sheet tags and Quick Round buttons verified.
- Throw analysis without Mac: .github/workflows/analysis-job.yml (dispatch only, public repo, 6 runs/24 h; secret RCLONE_CONF_B64).

- Older 2026-12-15 to 2026-12-19 dated entries moved to LEDGER_ARCHIVE_2026-12-31_older-entries.md (2026-12-31, size cap).
- 2026-12-31 throw: phone page v7 measures (see throw-analysis/V7_MEASURES_20261231.md); expert-range checks, not a coach classifier.
- 2026-12-31 throw: page versions v7 to v21 (measures, hand setting, coach clips, phone frame reading, auto reload, slow-motion message) are recorded one by one in PROJECT_MEMORY/throw-analysis/ (V7_MEASURES ... V21 files and WHERE_THINGS_ARE.md).
- 2027-01-01 throw: v21 steady skeleton (smoothed, left/right fixed, unseen joints hidden) and chapter-style tip player (see throw-analysis/V21_STEADY_PLAYER_20270101.md).
- 2027-01-01 throw+hbnf: v22 share UI and HBNF Form tab live when this line is merged; free share store worker hbnf-share (D1). Proposals only (see throw-analysis/V22_FORM_SHARE_20270101.md).
