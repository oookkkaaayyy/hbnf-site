# 2026-11-24 matrix audio resume session (Claude.ai, device_bash on the Mac folder, no Claude Code)

## Access
- Andrew explicitly permitted computer control and said NOT to use Claude Code (usage). Folder grant for ~/local-roots obtained on retry. Denied by the permission classifier: writes into work/agent/mac_inbox (Mac agent) and folder access to ~/g28_build. Consequence: no firmware build from this session (build tree and PlatformIO live in ~/g28_build on the Mac).
- All measurements below are silent UDP replay (no audio played, no physical conditions needed). Cart 192.168.77.10 ran g77 throughout, uptime about 2 h.

## Item 1 RESOLVED
- Live AudioReactive cfg: AGC 0, gain 20, squelch 3, scale 0. This is the g74e config verified with real music at course volume. The LEDGER g73 line (AGC 3, gain 200, squelch 0) predates the g74 tilt and is stale; with the tilt, AGC 1 to 3 saturate every band. Keep live config.

## Item 2 RESOLVED (replay level matches real mic)
- Real mic capture (g63/live7, normal course volume): mean summed 5-band flux 83, p90 155. Replay house/rock 0 dB: mean 85, p90 206. Flux level, which drives onsets, is matched.
- AR volume field differs: real mean 15, p90 36; replay 0 dB mean 87. The real-equivalent volume corpus is house_-12dB. Run results at -12 dB below.
- No band saturation at 0 dB (0 percent of bins at 250 or more); saturation only appears at +6 dB. The earlier note that real music saturates and replay is quieter does not hold for flux.

## Items 3 and 4 RESOLVED as session artifacts
- Earlier g77 sweeps (g77s_A, g77s_B) showed F1 about 0.41 to 0.55 vs baseline 0.57 to 0.60, lag +20 ms, and black runs on kernels 8, 11, 14, 17, 19, 22. They ran during the Opal reboot window.
- Clean re-measure now (10 s windows, kernels 17, 19, 21, 24, 25): house F1 0.54 to 0.71 (mean 0.63), rock 0.50 to 0.79 (mean 0.60), lag 80 to 160 ms (mostly 105 to 125), black 0 s on all 10 runs. At house_-12dB (real volume): F1 0.46 to 0.73, black 0 on all 5. Kernel 27 (not previously measured on g77): house F1 0.66, rock 0.62, lag 85 to 95, no black. Conclusion: g77 does not regress alignment; the earlier numbers were contaminated.
- Dropouts not reproduced in 4 attempts (kernel 19 default, no-subject, house then rock; kernel 22 twice). Scores: ab77_scores.json, runs/ab77_*, q12_*, k22_*.
- Remaining weak spot: kernel 22 (subject arch 3, comets) rock F1 0.37, house 0.52, lum 0.09. Arch 3 kernels (0, 20, 22) carry beat depth 0.15 and have the weakest onset coupling. Fix needs firmware: raise hbnfBeatDepthMul for arch 3 (line 734 of usermod_hbnf_foundation_v1.g77.cpp) or strengthen the comet onset response in hbnf_subjects.h. Not built: no build access.

## Item 5 partial (silent)
- Auto genre pooling checked with silent replay, 130 s each: ambient held kernel 26 (atmospheric pool); edm went 14 then 0 at 50 s (fast/loud pool); rock 25 and house 6 at start (rhythmic). activeVibe stayed 3 in every genre, so vibe does not distinguish genres; kernel pool selection does. Min dwell is 55 s so a 40 s run shows no switch.
- Not done: 30 minute calibration playlist and loud course-volume capture need audible playback (Andrew said no audio out loud).

## Item 6
- PR 199 merged (squash 6eeb0cbc). PR 195 has conflicts in DECISIONS.md and WHERE_THINGS_ARE.md (append-only tails).
- Bridge key finding (from PR 195): the Opal bridge (~/local-roots/work/opal_cartbridge/hbnf_cartbridge.lua, /root/hbnf_cartbridge.lua on the Opal) calls hbnf_cart_bridge_report_v1 with the publishable key. Revoke cancelled; SECDEF_AUDIT_20261123.sql revoke must NOT be run as written. Supersedes the DECISIONS 2026-11-24 line saying the key role was unknown. Apply to DECISIONS and WHERE_THINGS_ARE when merging.
