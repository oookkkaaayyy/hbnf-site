# SPRINT STATUS (Andrew reads only this file; updated by every run)
Window: Sat 2026-11-21 01:00 PT to Mon 2026-11-23 18:00 PT. Protocol: CONDUCTOR.md.

## NEEDS ANDREW (ask, and the effect of answering)
- Nothing blocking. Optional: look at the cart animations and try the Arcade on a phone.
- Real-device checks when requested (stencil gestures, Stencil to Dye push on production).

## NEEDS ANDREW (B1)
- Approve editing the live hbnf worker (or tell me to stage the change as a PR for your review) to wire purchaser next-tag (hbnf_next_tag_number_v1 returns 13 now).

## TASK STATUS (TODO, PARTIAL, DONE, BLOCKED)
A1 underglow DONE | A2 control latency DONE | A3 guest default and one startup PARTIAL (startup left as is; cloud guest relay not built) | A4 fallback and relay recovery PARTIAL (router fallback configured, not field-tested) | A5 animations, color profiles, UV plan PARTIAL (slow kernels fixed, UV music done, visual look unverified)
B1 hole-by-hole tags PARTIAL (DB projection and next-tag function verified live; no live consumer of next-tag for purchasers; needs live hbnf worker edit) | B2 hands-off post-round and ace pot parity TODO | B3 live round and season pages TODO | B4 repo-live reconcile and restore test TODO | B5 DB function audit TODO
C1 dye accuracy TODO | C2 stencil quality TODO | C3 spend tally and admin downloads TODO | C4 device-check prep TODO
D1 LR data quality TODO | D2 PR 191 and coverage gaps TODO | D3 accessibility and CSS TODO | D4 stale PR triage TODO
E1 final audit and fresh-chat tests TODO

## RUN LOG (newest first)
- 2026-11-21 10:10-10:25 PT B1 PARTIAL: hbnf_glow_tag_projection_v1 already computes provisional tags per hole (empty until next round 2026-11-24, no scores yet); added hbnf_next_tag_number_v1 (returns 13; execute revoked from anon/authenticated; not wired to any purchase flow, owner rule for purchases unspecified). Needs live round Tue to verify.
- A1 underglow DONE 2026-11-21 (owner-confirmed following music).

- 2026-11-21 13:30 PT B1 PARTIAL: hbnf_glow_tag_projection_v1 is called by live worker; hbnf_matrix_tags_v1 returns 11 tags; hbnf_next_tag_number_v1 = 13; no live code uses next-tag for purchasers. Lane A skipped (Opal work, after 07:45).
