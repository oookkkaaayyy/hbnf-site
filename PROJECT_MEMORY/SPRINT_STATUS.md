# SPRINT STATUS (Andrew reads only this file; updated by every run)
Window: Sat 2026-11-21 01:00 PT to Mon 2026-11-23 18:00 PT. Protocol: CONDUCTOR.md.

## NEEDS ANDREW (ask, and the effect of answering)
- Nothing blocking. Standing authorization 2026-11-21 (see DECISIONS): live worker edits, DB revokes, merges approved.
- Real-device checks when requested (stencil gestures, Stencil to Dye push on production).

## NEEDS ANDREW (B1)
- Approve editing the live hbnf worker (or tell me to stage the change as a PR for your review) to wire purchaser next-tag (hbnf_next_tag_number_v1 returns 13 now).

## TASK STATUS (TODO, PARTIAL, DONE, BLOCKED)
A1 underglow DONE | A2 control latency DONE | A3 guest default and one startup PARTIAL (startup left as is; cloud guest relay not built) | A4 fallback and relay recovery PARTIAL (router fallback configured, not field-tested) | A5 animations, color profiles, UV plan PARTIAL (slow kernels fixed, UV music done, visual look unverified)
B1 hole-by-hole tags DONE (DB: projection live, hbnf_buy_tag_v1 assigns next tag; no worker edit needed) | B2 hands-off post-round and ace pot parity DONE (autoclose, stage-next, score mismatch and new ace pot parity alert every 5 min) | B3 live round and season pages DONE (local-roots PR 299 merged, live at localrootsdg.com/hbnf-season/; finals format still TBD, not built) | B4 repo-live reconcile and restore test PARTIAL (restore test passed; repo reconcile not done) | B5 DB function audit DONE (anon-callable SECURITY DEFINER 29 to 12)
C1 dye accuracy TODO | C2 stencil quality TODO | C3 spend tally and admin downloads TODO | C4 device-check prep TODO
D1 LR data quality TODO | D2 PR 191 and coverage gaps TODO | D3 accessibility and CSS TODO | D4 stale PR triage DONE (16 closed, 15 kept)
E1 final audit and fresh-chat tests TODO

## RUN LOG (newest first)
- 2026-11-21 10:10-10:25 PT B1 PARTIAL: hbnf_glow_tag_projection_v1 already computes provisional tags per hole (empty until next round 2026-11-24, no scores yet); added hbnf_next_tag_number_v1 (returns 13; execute revoked from anon/authenticated; not wired to any purchase flow, owner rule for purchases unspecified). Needs live round Tue to verify.
- 2026-11-21 16:05 PT B3 DONE: /hbnf-season (Live Round, Trophy Race by average to par per round with one third minimum, Awards incl. most rounds, Season Glow wins). PR 299 squash merged, checks green, live page loaded real data in a browser (54 rows, Carlos first at -10.9). PRs 199 and 200 closed as superseded. Cart lane A3 to A5 skipped: no Mac or cart access in this run (cloud only). Lock released.
- A1 underglow DONE 2026-11-21 (owner-confirmed following music).

- 2026-11-21 13:30 PT B1 PARTIAL: hbnf_glow_tag_projection_v1 is called by live worker; hbnf_matrix_tags_v1 returns 11 tags; hbnf_next_tag_number_v1 = 13; no live code uses next-tag for purchasers. Lane A skipped (Opal work, after 07:45).
- 2026-11-21 14:30 PT B1, B2, B5 DONE; B4 PARTIAL. See LEDGER.
- 2026-11-21 15:30 PT D4 DONE: closed local-roots PRs 182 169 158 146 135 131 130 129 126 122 99 88 78 64 61 56 with comment; branches kept. Kept open: 214 210 201 200 199 198 192 191 170 163 151 149 123 121 117.
