# LEDGER ARCHIVE (throw analysis detail), recompacted out of LEDGER.md 2026-12-10

These two LEDGER "Open" bullets were replaced in LEDGER.md by one current
summary bullet, to bring LEDGER.md back under its 20000-char cap after a
real append-only merge conflict with main (both branches had appended
LEDGER/SESSION_LOG/DECISIONS/INVENTORY entries since this PR's base).
Nothing here is lost; SESSION_LOG.md has the full chronological detail.

- Throw v0.4 #746 merged (86 tests, reverified `f7c6300`); music v0.2 #721 merged `76c5638`. Offline, no device/field acceptance. Owner ran `xcrun swiftc` himself: PoseClipReader/PoseExtractCLI compiled clean on real Apple SDK, first real compile. v0.6 added `native/ios_app/` SwiftUI capture app (unchanged ThrowCapture.swift + Xcode project) so field capture doesn't wait on a clip; not compiled this session. See README v0.5/v0.6, CART_NEW_LANES_20261207.md.

- 2026-12-09 PT: PR #776 (not yet merged, `feat/throw-analysis-capture-app-20261207`) fixes `pose_candidates.mjs`'s universal-withheld bug: confidence floor .85->.6, verified against real pose JSON (shoulder/wrist mean ~.82 during the throw, below old floor; genuinely occluded ankle on one clip measured .04-.19, still correctly withheld at .6). Prominence thresholds made relative-to-clip instead of fixed absolute. Added `release_checks.mjs`: general five-check rules engine (forearm angle, torso lean, wrist stability, rotation timing, power-pocket at release), research-sourced, no personal calibration needed, wired into `reviewFormClip`. Verified against all 5 real reachback-eligible clips; caught/fixed a real angle-math bug (raw compass vs. deviation-from-horizontal) during that testing. Added but NOT wired: `outcome_link.mjs` (per-user TechDisc outcome linking) - owner decision 2026-12-09 to defer personal calibration to a later phase. Known limitation disclosed: `wristStabilityAtRelease` is a 2D jitter proxy, over-triggers, slated for replacement by native 3D body-pose capture (Apple `VNDetectHumanBodyPose3DRequest`, iOS17+), not further 2D tuning. Next: native 3D-pose swap (owner's Xcode/Mac), then real on-course test.


## Other stale duplicate LEDGER bullets removed in the same recompaction pass (kept the newer/fuller version in LEDGER.md, archived the older verbatim-topic duplicate here; none of this is new information, purely pre-existing duplication from an earlier incomplete recompaction, surfaced by this merge):

- iPad mini Cart tray defect: `arcade.hbnightflyers.com` HTTP now uses same-origin `/index.html` (Opal redirects to local Cart); LAN/public HTTPS retained. Branch `codex/ipad-mini-cart-tray-20261207`, baseline `334369f02c5e3acca0f10859e10505ed8b4c70d8`; rollback = revert PR. PR #753 checks green; not merged, pending iPad preview acceptance.

- 2026-12-07 candidate Start/Pause/Resume + Home/Quit is source/test complete; not released. GameBridge r4 OTA SHA256 `47a95f1c82f29d8d74a9ba23176b160128122a5480ca3a4b543d9f6d5b08d024`, merged SHA256 `533bd4805a245bce7530bab870335c9bc343cf9ab250a5596146b4881f93645e`; packaged with r3/r2/stable rollback in `mc_v3/firmware_g165_pause/artifacts/gamebridge-r4-pause-20261207/`. Do NOT install alone: current Elite lacks pause API. Elite source/tests in same folder; candidate did not link.

- Elite build base mismatch demonstrated: available `/Users/andrew/local-roots/work/g102_s57` has 361 dirty/untracked paths and is not frozen. With pinned `hbnf_elite_slim2`, candidate overflowed IRAM by 5956 bytes; unchanged g164 source also overflowed by 5236 bytes. Recover the exact g164 source/build base before further build; do not trim unrelated features. Exact source hashes, repeat script and error in `mc_v3/firmware_g165_pause/BUILD.md`.

- Targeted pause tests: state 7/7; Elite source contract 6/6; GameBridge C++ logic PASS (includes C2 Start solo route); Arcade `node --check` and diff check PASS. Actual simultaneous-controller, navigation/gameplay per seat, rumble, pause/quit, hold-A and inactivity acceptance remains physical. Do not claim verified from host tests.

- Complete cold-start handoff and 214-commit changed-path index: `PROJECT_MEMORY/CLAUDE_HANDOFF_CART_20261207.md`, `PROJECT_MEMORY/handoffs/NEXT_SESSION.md`, `PROJECT_MEMORY/handoffs/MAIN_CHANGE_INDEX_20261204_07.md`. Older detailed controller chronology: `CART_CONTROLLER_HANDOFF_20261207.md`; pre-update ledger archived as `LEDGER_ARCHIVE_20261207_PRE_PAUSE.md`.

