# SPRINT STATUS (Andrew reads only this file; updated by every run)
Window: Sat 2026-11-21 01:00 PT to Mon 2026-11-23 18:00 PT. Protocol: CONDUCTOR.md.

## NEEDS ANDREW (ask, and the effect of answering)
- Nothing blocking. Optional: look at the cart animations and try the Arcade on a phone.
- B1 purchaser tag: how is a tag purchase recorded (site entry, Venmo note, other) and does the buyer take the next unused number above the highest issued? Recommendation: buyer gets highest issued + 1, recorded on the round tag entry. Answer unblocks B1.
- Real-device checks when requested (stencil gestures, Stencil to Dye push on production).

## TASK STATUS (TODO, PARTIAL, DONE, BLOCKED)
A1 underglow DONE | A2 control latency DONE | A3 guest default and one startup PARTIAL (startup left as is; cloud guest relay not built) | A4 fallback and relay recovery PARTIAL (router fallback configured, not field-tested) | A5 animations, color profiles, UV plan PARTIAL (slow kernels fixed, UV music done, visual look unverified)
B1 hole-by-hole tags PARTIAL (projection exists and is live; purchaser next-tag rule not built, see LEDGER 2026-11-21 09:50 PT) | B2 hands-off post-round and ace pot parity TODO | B3 live round and season pages TODO | B4 repo-live reconcile and restore test TODO | B5 DB function audit TODO
C1 dye accuracy TODO | C2 stencil quality TODO | C3 spend tally and admin downloads TODO | C4 device-check prep TODO
D1 LR data quality TODO | D2 PR 191 and coverage gaps TODO | D3 accessibility and CSS TODO | D4 stale PR triage TODO
E1 final audit and fresh-chat tests TODO

## RUN LOG (newest first)
- 2026-11-21 09:50 PT B1 PARTIAL: verified existing hbnf_glow_tag_projection_v1 (ranks by team par, ties by tiebreaker, then current tag; excluded once a finalization row exists); no DB change; purchaser rule needs Andrew (see NEEDS ANDREW).
- A1 underglow DONE 2026-11-21 (owner-confirmed following music).
