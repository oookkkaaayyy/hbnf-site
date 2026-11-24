# 2026-11-24 matrix audio resume session (Claude.ai, no Claude Code)

## Access
- Andrew explicitly permitted computer control and said NOT to use Claude Code (usage). Folder grant for ~/local-roots obtained on retry; work done through device_bash. Cart 192.168.77.10 reachable (WLED 16.0.1).

## Item 1 RESOLVED (no new test needed)
- Live AudioReactive cfg read from the cart: AGC 0, gain 20, squelch 3, frequency scale 0. This is the g74e config verified with real music at course volume (LEDGER 2026-11-24, DECISIONS "fixed gain + squelch 3 instead of AGC").
- The LEDGER g73 line (AGC 3, gain 200, squelch 0) predates the g74 tilt; with the tilt, AGC 1 to 3 saturate every band. That g73 line is stale. Keep the live config.

## Item 3 measured from existing runs (no new cart runs; pins and feed are silent UDP replay)
- g77 vs g74e baseline (base2) on the same kernels and corpus, from runs g77s_A (kernels 6 to 16) and g77s_B (17 to 26):
  - house onset F1 mean 0.55 vs 0.58 (kernels 6 to 16), 0.53 vs 0.60 (17 to 26)
  - rock onset F1 mean 0.45 vs 0.57 (6 to 16), 0.41 vs 0.60 (17 to 25)
  - lag mean about 135 ms vs 107 to 119 ms (about +20 ms)
- The regression is present in both batches, with no websocket errors and only sub-1.2 s frame gaps, so Wi-Fi drops do not explain it. Conclusion: g77 regressed alignment, most on rock.
- Likely cause (hypothesis from the g77 diff, not yet tested): the 96/256 brightness floor under the subject mask (usermod line 1383) lifts every pixel to at least 37 percent, which flattens the subject contrast the onsets ride on.
- Dropouts still present on g77: house k17 3.4 s black, rock k19 1.7 s, k22 1.8 s, plus rock k8 1.2 s and k11 1.0 s (lum 0.01 to 0.04). A floor on the mask cannot lift kernels whose own output is dark, so these are kernel side, not mask side. Not yet root-caused.

## Item 6
- PR 199 merged (squash 6eeb0cbc). PR 195 has conflicts in DECISIONS.md and WHERE_THINGS_ARE.md.
- Bridge key finding (from PR 195): the Opal bridge (~/local-roots/work/opal_cartbridge/hbnf_cartbridge.lua, /root/hbnf_cartbridge.lua on the Opal) calls hbnf_cart_bridge_report_v1 with the publishable key. Revoke cancelled; SECDEF_AUDIT_20261123.sql revoke must NOT be run as written. This supersedes the DECISIONS 2026-11-24 line that said the key role was unknown.

## Next
- Item 4 root cause for dark kernels (read kernel pixel output at the drop, check drive floor 0.03 path).
- Decide g77 vs g74e: either make the floor beat-modulated or revert to g74e brightness behaviour. Needs one clean A/B on kernels 17, 19, 22, 25 (silent replay, no physical conditions).
- Item 2 needs a real mic capture: quiet room, music from the cart or iPad speaker at normal course volume ("talk over it"), tell Andrew before playing.
