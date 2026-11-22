# SPRINT STATUS (Andrew reads only this file; updated by every run)
Window: Sat 2026-11-21 01:00 PT to Mon 2026-11-23 18:00 PT. Protocol: CONDUCTOR.md.

## NEEDS ANDREW (ask, and the effect of answering)
- Andrew 2026-11-21: KEEP the 16 UDisc/DGS-sourced course fills; course locations from those sources are fine (not proprietary).
- Nothing blocking. Standing authorization 2026-11-21 (see DECISIONS): live worker edits, DB revokes, merges approved.
- Real-device checks when requested (stencil gestures, Stencil to Dye push on production).

## NEEDS ANDREW (C4 device checks, 5 min each, on your iPhone, production site localrootsdg.com)
- Stencil gestures: open the Stencil page, choose a photo, pinch to zoom, twist to rotate, drag to move inside the circle. Report: smooth or laggy.
- Stencil to Dye: tap Put on a disc after a design exists; the Dye Studio should open with that design on the disc and survive a reload. Report: yes or no.

## NEEDS ANDREW (cart)
- Start the sprint run from the Claude desktop app with the Mac attached (or turn on Require this computer for the task); otherwise A3 to A5 cannot run.

## NEEDS ANDREW (B1)
- Approve editing the live hbnf worker (or tell me to stage the change as a PR for your review) to wire purchaser next-tag (hbnf_next_tag_number_v1 returns 13 now).

## TASK STATUS (TODO, PARTIAL, DONE, BLOCKED)
A1 underglow DONE | A2 control latency DONE | A3 guest default DONE (cloud guest_command live, public, rate limited, guestMode true; verified end to end 2026-11-21); one startup left as is; HBNF page Cart Control button still hidden (owner design call) | A4 fallback and relay recovery PARTIAL (router fallback configured, not field-tested; live relay /root/hbnf_relay.sh already re-posts when the Elite drops the lease; PR 121 targets a different relay and is not installed) | A5 animations PARTIAL (slow kernels fixed, UV music done, 8 curated color profiles exist in Mission Control; visual look of half-resolution kernels needs Andrew's eyes)
B1 hole-by-hole tags DONE (DB: projection live, hbnf_buy_tag_v1 assigns next tag; no worker edit needed) | B2 hands-off post-round and ace pot parity DONE (autoclose, stage-next, score mismatch and new ace pot parity alert every 5 min) | B3 live round and season pages DONE (local-roots PR 299 merged, live at localrootsdg.com/hbnf-season/; finals format still TBD, not built) | B4 repo-live reconcile and restore test DONE as snapshot (live bundle saved to repo; source-level reconcile impossible) | B5 DB function audit DONE (anon-callable SECURITY DEFINER 29 to 12)
C1 dye accuracy PARTIAL (docs PRs 210 214 merged; model change needs evidence) | C2 stencil quality PARTIAL (170 mm safe zone enforced, PR 300; gallery-standard quality needs real generations on production) | C3 spend tally and admin downloads DONE (verified in code: du-stencil-gen v8 cost per generation, admin tally Today/7 day/month in USD, caps 120/month 20/hour 3 per IP per day; Designs panel download links) | C4 device-check prep DONE (checklist in NEEDS ANDREW; owner taps remain)
D1 LR data quality PARTIAL (8 disabled sources are policy-gated on organizer feeds or permission, needs external contact, not done; course-null rows are Max's Snake Oil, La Mirada Weekly, SoCal Mammoths, FIXED 2026-11-21 from league pages) | D2 PR 191 DONE (events already published; PR closed 2026-11-21); coverage issues #155 #157 #148 not reviewed | D3 accessibility and CSS PARTIAL (axe zero violations after PR 301; CSS !important consolidation DONE, LR PR 308, 96 to 4, computed styles identical on 9 routes at 8 widths; real-device iOS is owner-only) | D4 stale PR triage DONE (16 closed, 15 kept)
E1 final audit and fresh-chat tests PARTIAL (live audit 2026-11-21 20:50 done; issue triage read 2026-11-21: #161 closed, #10 #62 #115 #116 #147 #162 open and unchanged; live /hbnf-season 200; full audit and fresh-chat tests still to do Mon)

## RUN LOG (newest first)
- 2026-11-22 01:40 PT run 14: Mac and Opal reachable (SSH ok, up 11h24, relay and netwatch running, Elite /json/info 200). Open hbnf-site PR 33 (B1 docs from 2026-11-21 18:08Z) is stale versus main, left unmerged. No task unblocked: A4 hotspot and A5 eyes-on owner-gated, C1/C2/D1 need spend or outside contact, E1 is Mon, lr-sync-hbnf v10 first cron 13:00 UTC today. Nothing else changed. Lock not taken. PARTIAL.
- 2026-11-22 00:40 PT run 13: Mac and Opal reachable (SSH ok, up 10h25, relay and netwatch running, Elite 302 on /json/info, net log unchanged). No task unblocked: A4 hotspot and A5 eyes-on owner-gated, C1/C2/D1 need spend or outside contact, E1 is Mon, lr-sync-hbnf v10 first cron 13:00 UTC today. Nothing changed. Lock not taken. PARTIAL.
- 2026-11-21 23:40 PT run 12: Mac reachable (no folder attached this run, so Opal SSH not retried). No new commits on main since run 11. Remaining tasks still owner-gated (A4 hotspot, A5 eyes-on, C4) or need spend/outside contact (C1, C2, D1); E1 final audit is Mon. Nothing changed. Lock not taken. PARTIAL.
- 2026-11-21 22:40 PT run 11: Mac attached, Opal SSH ok (up 8h25, net log unchanged, no new outage), Elite /json/info 200 (fw 16.0.1). Another cart session flashed g57c at 22:29 PT, so no cart changes made. Remaining tasks owner-gated (A4 hotspot, A5 eyes-on and live-music tuning, C4) or need outside contact/spend (C1, C2, D1); lr-sync-hbnf v10 first cron is 13:00 UTC Sun, E1 final audit Mon. Lock not taken. PARTIAL.
- 2026-11-21 21:40 PT run 10: Mac attached, Opal SSH ok (up 7h25, net log last entry 12:42 PT, no new outage). All remaining tasks owner-gated or need outside contact: A4 hotspot field test and A5 eyes-on need Andrew, C1/C2 need generations or spend, D1 needs organizer contact, E1 final audit is Mon. Nothing changed. Lock not taken. PARTIAL.
- 2026-11-21 20:55 PT run 9: E1 live audit DONE for DB/cart/LR/repos (cron 0 failures 24h, cart healthy, LR pages 200, issue/PR counts corrected in LEDGER). Nothing else unblocked: A4/A5/C4 owner-gated, C1/C2/D1 need photos, spend or outside contact. Next: verify lr-sync-hbnf v10 run after 13:00 UTC Sun, final audit Mon.
- 2026-11-21 19:45 PT run 8: cart reachable (Opal up 5h25, internet ok 0% loss, Elite 200, hbnf_net watchdog running; net log shows an offline streak ending about 12:42 PT with no later entries, recovery not logged). A4 hotspot field test and A5 eyes-on remain owner-gated, nothing changed. E1 PARTIAL: issue triage state recorded. Lock never taken (no file changes beyond logs). Next: E1 audit Mon.
- 2026-11-21 19:30 PT run 7: D3 CSS !important consolidation DONE (LR PR 308 squash merged, checks green; 92 removed, 4 kept; zero computed-style diff). Lock released. Next: E1 final audit (Mon), A4/A5 stay owner-gated.
- 2026-11-21 17:40 PT run 6: Mac and Opal reachable (SSH ok via opal_id, uptime 3h25, wwan up). A4 and A5 remain PARTIAL: hotspot field test and visual animation review are owner-only, not forced. No spend or external contact possible for C2/D1. Lock released.
- 2026-11-21 16:45 PT run 5: A4 verified live (Opal up, wwan on Frontier3920, hbnf_netwatch running and enabled, saved uplinks Frontier3920 and HBNFHotspot, log shows past outage recoveries); hotspot switch not field-tested (needs hotspot on, owner step, not forced). C4 prep written. A4 PARTIAL, C4 DONE. Lock released.
- 2026-11-21 15:51 PT run 4: C2 PR 300 (170 mm safe zone) and D3 PR 301 (submit-event contrast) squash merged, checks green; C3 verified done; D1 findings logged. Cart reachable (Opal, Elite, aux up); A4 field test and A5 eyes-on remain owner-only. PARTIAL. Next: D2, C1 evidence, E1.
- 2026-11-21 16:50 PT C1 PARTIAL: docs PRs 210 and 214 merged. Cart A3 to A5 need a run with the Mac link attached (this cloud run has none). Next C2, C3.
- 2026-11-21 16:20 PT B4 DONE (snapshot): live hbnf bundle saved to worker/hbnf-live-20261121. Cart A3 to A5 skipped again, no cart access in cloud run. Next C1.
- 2026-11-21 16:05 PT B3 DONE: /hbnf-season (Live Round, Trophy Race by average to par per round with one third minimum, Awards incl. most rounds, Season Glow wins). PR 299 squash merged, checks green, live page loaded real data in a browser (54 rows, Carlos first at -10.9). PRs 199 and 200 closed as superseded. Cart lane A3 to A5 skipped: no Mac or cart access in this run (cloud only). Lock released.
- A1 underglow DONE 2026-11-21 (owner-confirmed following music).

- 2026-11-21 13:30 PT B1 PARTIAL: hbnf_glow_tag_projection_v1 is called by live worker; hbnf_matrix_tags_v1 returns 11 tags; hbnf_next_tag_number_v1 = 13; no live code uses next-tag for purchasers. Lane A skipped (Opal work, after 07:45).
- 2026-11-21 14:30 PT B1, B2, B5 DONE; B4 PARTIAL. See LEDGER.
- 2026-11-21 15:30 PT D4 DONE: closed local-roots PRs 182 169 158 146 135 131 130 129 126 122 99 88 78 64 61 56 with comment; branches kept. Kept open: 214 210 201 200 199 198 192 191 170 163 151 149 123 121 117.
- 2026-11-21 16:35 PT A3 DONE, A4 and A5 checked: see LEDGER.
- 2026-11-21 17:00 PT B3 PARTIAL: hbnf_season_standings_v1 live and tested. Next: render it on a season page in the live hbnf worker (backup first, never deploy the repo copy).
- 2026-11-21 17:50 PT D2: PR 191 closed (its 36 events are published; LR 255 events, 243 published, 135 upcoming). D1: the 16 upcoming published events with no venue or course are three series (Max's Snake Oil Murrieta, La Mirada Weekly, SoCal Mammoths Riverside); web search did not give a verifiable course, UDisc pages are off limits, so no guess was written. Needs first-party evidence.
