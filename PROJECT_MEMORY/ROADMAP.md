# ROADMAP (sprint Sat 2026-11-21 01:00 PT to Mon 2026-11-23 18:00 PT, about 65 h). Ordered by Andrew-experience impact.
Rules: every task starts by checking LEDGER (never rebuild DONE) and ends with PROJECT_MEMORY updated and committed. Time boxes are hard: at the box end, record DONE, BLOCKED, and cut scope; never extend. Owner-physical items are marked OWNER.

## LANE A: CART AND MATRIX (chat A, 14 h)
Vision: tap anything on the site and the cart reacts instantly; underglow, UV, Matrix all work every round with no setup.
A1 Underglow restore (2 h, OWNER ferrules): verify Elite IO12 pin/LED config and wiring, restore, then Mission Control underglow via Elite.
A2 Control latency: find the multi-second delay on setting changes; fix at root (2 h).
A3 Guest control default on with low quota use; one startup; home-screen app picks LAN or cloud (3 h).
A4 Autonomous WAN and hotspot fallback (#116); score relay outage recovery (#121); one-off round auto-end (4 h).
A5 Animation nuance and audio response for the ~30 existing animations (no new ones); curated color profiles; UV per-lamp plan on SP803E (3 h).
Gates: firmware only with rollback image (standing permission); UV needs current and thermal checks.

## LANE B: HBNF LEAGUE SITE (chat B, 14 h)
Vision: scoring is hands-off from tee to payout; every surface shows identical ace pot, tags and standings.
B1 Hole-by-hole provisional tags; purchaser gets next tag number (4 h).
B2 Hands-off post-round: lock, tags, payouts, Matrix; ace pot identical on every surface; mismatch alert (4 h).
B3 Live round page and season/historical tables (#199), trophy race (#200), finals/awards (3 h). Needs approved season boundaries (DECISIONS).
B4 Repo-to-live reconciliation of hbnf worker; restore test of league backup (2 h).
B5 Security: public-callable SECURITY DEFINER audit (1 h). The HBNF revoke of 4 trigger functions was classifier-denied; resolve by Andrew running it or approving (see LEDGER).

## LANE C: D&U (chat C, 16 h)
Vision: designs are print-ready and dye previews match the real dye on the real plastic.
C1 Dye accuracy (nonnegotiable, 8 h): layering vs blending, plastic-aware, calibrate from public data (#62, #210, #214, #170, #198, #201); fix UV Blast green depiction.
C2 Stencil quality to gallery standard; Cricut compiler checks; 170 mm safe zone; strict black and white (4 h).
C3 Spend cap and visible admin tally (cost column); admin direct downloads for all files and recipes (2 h).
C4 Real-device checks on production (OWNER, 5 min each): gesture feel, Stencil to Dye push (1 h Claude prep).
C5 Business items (merch, chapters, TechDisc net) only on Andrew's go.

## LANE D: LOCAL ROOTS (chat D or ChatGPT/Codex, 12 h)
Vision: every real SoCal disc golf event is listed once, complete and correct.
D1 Data quality: 991 open field verification items, 11 missing fields, 6 conflicts, 16 upcoming events missing venue or course, 8 disabled sources (6 h).
D2 PR 191 36-event admission decision, issues #155 #157 #148 coverage gaps (2 h).
D3 Accessibility pass, CSS !important consolidation, real-device iOS (OWNER) (3 h).
D4 Stale PR triage: 31 open draft PRs in local-roots (see LEDGER); close superseded ones with a comment, keep branches (1 h).

## LANE E: FOUNDATIONS (end of sprint, 6 h)
E1 Issue triage (#10 #62 #115 #116 #147 #161 #162), PROJECT_MEMORY audit against live, final LEDGER rewrite, fresh-chat test per lane.

## Schedule
Sat 01:00 to 13:00 lanes A, B, C in parallel (3 chats). Sat 13:00 to Sun 13:00 lane D plus remaining A/B/C tasks. Sun 13:00 to Mon 12:00 overflow, OWNER checks, hardening. Mon 12:00 to 18:00 lane E and final verification. Anything unfinished is listed in LEDGER OPEN with reason.

## 2026-11-26 HBNF data and tools: end state and steps (owner delegated all decisions to Claude)
END STATE: one system with one source of truth per kind of data, every tool reading it, nothing hand-copied.
- People: live glow.playerAliases (Supabase) is the only name table; data/glow/player_aliases.json is its snapshot for builds. DONE.
- Round results: hbnf_player_round_scores (Supabase), filled by hbnf_glow_autoclose_v1 at round close. DONE. Read through RPC hbnf_round_results_v1, hbnf_player_stats_v1, hbnf_player_rounds_v1(name) (anon, aggregates only). DONE.
- Course data (holes, layouts, pads, baskets, positions): git data/glow plus hbnf_studio_pins; rebuilt by scripts/glow/refresh.py; changes rarely (new layout guide, new pad), so on-demand.
- Cart UI: Opal copy is production; repo mc_v3 must equal it (secrets as __RSEC__). Synced 2026-11-26.
STEPS, in order:
1. Cart UI guard to green (this is the largest open defect): phone tap floor fixed in mc.css (--tap 2.5rem/40px); remaining controls-overlap and text-overlap on iPhone 360/390 and iPad mini portrait; then deploy_gate.sh, then deploy to Opal.
2. Make Opal deploy pull from repo only (deploy_gate.sh then deploy script), so Opal and repo cannot drift again; add a drift check (hash of Opal files vs repo) to the weekly guard run.
3. Player profiles (hbprofile.js, hbnf-edge) read hbnf_player_stats_v1 and hbnf_player_rounds_v1: hole-by-hole record per player, partner history, best and worst rounds. Retire the private git player_summary.json files once profiles read the RPCs.
4. Round close pipeline: new layout guide intake (UDisc layout of the round) so the new round's holes enter the encyclopedia without a manual step; stats and Layout Builder refresh on one trigger.
5. Fix GitHub Actions billing (about Dec 1) so glow-ingest (Tue 22:05 PT) and the weekly guard run unattended.
6. Studio: Locations to place (18 pads, 2 baskets) then pull_pins plus refresh; 10 same-place pad groups to confirm.
