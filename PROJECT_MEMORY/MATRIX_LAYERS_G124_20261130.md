# Matrix g124 (2026-11-30 ~12:00 PT)

Live on the Elite: fw g124, md5 cda344655c3a9725e93f088a6314302c. Rollback: fw_g123.bin (md5 446f3da4750fbef94e60b5d4e8dd64bf), then fw_g122g.bin.

## Change vs g123
Vocal lead gate in hbnf_layers.h: model presence below 0.15 reads 0, full at 0.5 (smoothstep), and the range-normalised level is squared. Before: lead sat at 49-99 nearly always. After (live, test_live1.wav): l ranges 4-73 and drops to ~5 between phrases; parts stable at 2; fps 26-34.

## Backups (Mac)
work/layers/src_g124.tgz, work/layers/fw_g124.bin, hbnf_layers.h.pre_g124.

## Cart state
AR squelch 5, all off, brightness 255, layout 32x16. ar_g121.json squelch 5.

## Open
Per-look layer weights (LayerLook vox/bass/perc/harm still 1.0); LEDGER, DECISIONS, SESSION_LOG, INVENTORY entries for g123 and g124 not yet written; second track of the live clip not examined.
