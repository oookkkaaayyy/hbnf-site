# 2026-11-28 Elite matrix layout loss (blocky matrix, dark underglow)

Symptom: all matrix looks blocky and slow; underglow dark; UV bar dark.
Root cause: Elite live cfg had lost `hw.led.matrix` (32x16, two 8x32 panels, mpc 2). Matrix rendered as 1D strip; companion render (samples canonical matrix perimeter) output zeros.
Fix: POST `hw.led.matrix` + original `ins` (pin16/512, pin12/22, maxpwr 1800/1300) from `work/g102_s57/cfg_before_g103.json`, reboot; reflash `work/g102_s57/fw_g103.bin`; re-post `work/g102_s57/ar.json`. Verified: matrix 32x16, companionLastNonzeroPixels 22.
Reverted: Aux bar bus pin 27 back to 26 (Aux cfg identical to `work/aux_cfg_before_pinmove_20261128.json`). Elite strip pin 4 back to 12. No wire moves were needed or made.
Cart vibe reset to Auto (5): MC hides the Speed slider only when vibe is auto; the reflash left vibe 0.
Open: UV bar (Aux px23 / IO26) dark while Elite sends bar=255 over DDP (offset 66 len 6, packet verified in source); Aux cfg and preset unchanged. Needs physical observation per lamp.
Rule: back up Elite cfg (`/json/cfg`) before and after every flash; a flash/cfg POST must be followed by diffing `hw.led.matrix` and `um.hbnfFoundationV1`.
