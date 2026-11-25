# 2026-11-25 independent pass (Claude, 01:40 to 02:30 PT)

Pending LEDGER/DECISIONS/SESSION_LOG lines are recorded here to avoid whole-file rewrites of files other chats edit. Fold into those files at the next rewrite.

## Supabase quota (HBNF project phcpbvuqibyarpfrftgx, cycle 20 Nov to 20 Dec)
- Usage page read in the dashboard: egress 0.351 GB, edge function invocations 2,878, database size 59 MB (of 500 MB), realtime peak connections 29, storage 0.004 GB, MAU 0, log ingestion 0.587 GB. No quota is near its limit, so no feature change is needed for the 9 Dec restrictions banner.
- Log query volume is 22.3 GB (enforcement not yet announced). Avoid routine log queries and dashboard log charts; no cron or feature change.
- Cron health last 24 h: 15 of 630 matrix-live-cycle runs and a few others failed, all with `job startup timeout`, clustered 00:32 to 02:52 UTC 2026-11-25 and none since. That pattern matches the earlier Disk IO pressure; it has not recurred in the last 7 h. Write counts since stats reset: subscription 4952, cart_device_observed 2100, cron job_run_details 1730; nothing heavy. Cron schedules unchanged (live-cycle */2, autoclose */5, consistency and ace-parity */30, stage-next hourly).

## Matrix replay re-measure on g84d (live), silent, 25 to 30 s windows
- Kernels 17, 19, 22 on house_0dB and rock_0dB: longest black 0.0 s on all six runs (earlier 3.4 s, 1.7 s, 1.8 s on g77 are resolved); stillness 0; lum 0.23 to 0.33; render pace 30 to 33 ms.
- Onset F1 (100 ms) / lag ms: k17 house 0.43/95, rock 0.52/95; k19 house 0.26/165, rock 0.35/110; k22 house 0.37/155, rock 0.47/65. Websocket capture rate (11 to 14 fps) is the capture path, not render pace.
- No firmware change made. Novelty threshold 0.12, 20 s vibe spacing, onset coupling and Auto genre calibration still need real music with Andrew present (daytime).
- Files: matrix_tuning/g75/runs/b84_*, b84_scores.json on the Mac.

## Other checks
- Cart Elite up 3.1 h, heap 37.5 KB, UV bar solid and rim following; pin cleared after the replay.
- Mac watchdog (work/watchdog) is not running; last log 2026-11-24 08:40 PT (STALE incident). Restart is a Mac-side step and is not needed for the cart to run.
- hbnf_ace_pots_v1: ace 400, reserve 200 (floor reached), aceTarget null until the next round adds money, then 600 (ace + 200 rounded to $100). Behaves as designed; no change.
- PRs 195, 203, 210 already merged; open in hbnf-site are 244 (glow refresh, Safari lane), 233 and 197 (drafts, other agents). No stale local-roots PRs remain beyond 123 and 201 (other agents).
- hbnf_buy_tag_v1 caller scripts/buy-tag.mjs verified present; both DB functions exist. Not run (needs service key and would write).
- Not deployed: glow unsent-draft queue and live-page defenses. The deploy requires a hand-built runtime patch in hbnf-edge on top of the 28 KB blob with no test harness; hold for a daytime session with rollback copy hbnf-edge-prev7 ready.
- Not changed: hbnf_cart_bridge_report_v1 grants (decision 2026-11-24).
