# Matrix g123 (2026-11-30)

Flashed fw g123 (md5 446f3da4750fbef94e60b5d4e8dd64bf) on the Elite. Rollback: fw_g122g.bin (md5 2193e1d8cc426887e03858e179407034).

## Changes vs g122g
- Plasma_Lava (k19): even columns rendered, odd copied (ANIMartRIX.h).
- Trip_Feedback (k21): hbnf_feedback.h uses polynomial sin/cos for the swirl and skips the hue-rotation pass when drift is ~0.
- Part detection: warm-up 8 s -> 20 s, MIN_GAP 8 -> 14 s, NOV_T 0.12 -> 0.16 (hbnf_layers.h).
- AR squelch set to 5 on the cart (was 12; 1 during troubleshooting). ar_g121.json still says 12; fl.sh restore uses /tmp/ar.json (squelch 5 copy).

## Measured (silent replay, music mode)
k1:30 k19:30 k21:29 k0:31 k5:35 k10:32 k15:32 k20:30 k25:34 fps (g122g: k19 ~19, k21 ~18-20, k1 ~25).

## Live acoustic pass
Mac afplay of work/layers/rec/test_live1.wav reached Charge 6B (3007_play1.sh). Cart left virtual mode, layers moved. Part count hit 6 in under a minute on g122g (reason for the churn change above); vocal level l stayed high (61-99). Not yet retested on g123.

## Backups (Mac)
work/layers/src_g123.tgz, work/layers/fw_g123.bin, *.pre_g123 beside edited sources.

## Open
- Gate vocal lead level; per-look layer weights; retest part churn live on g123.
- Update ar_g121.json squelch if 5 is kept.
