# Cart g105: quiet-room ambient flow (2026-11-29, 00:57 PT)

Owner request: with no music the Matrix must show a smooth, natural, slow-to-medium "screen saver" flow, not a near-static image that only moves after a bump. Asked at least 3 times.

Cause: every pattern amplitude in the kernels is audio-lane driven. g104 raised the clock floor only, so quiet rooms still looked static.

Fix (g105, flashed 00:57 PT): usermod_hbnf_foundation_v1.cpp render() now blends a self-driven domain-warped flow field (own clock, palette hue from the current variant, slow hue drift) over the kernel output when silenceConfidence > 0.6. Fade in 1.2 s, fade out 0.2 s when sound returns. Underglow follows the matrix perimeter automatically. Music path unchanged.

Measured on the live pixel stream (ws://192.168.77.10/ws, work/g102_s57/measure_motion.py), silent room:
- g104: 1 s-apart mean change 5.9/255, 263 of 512 px lit
- g105: 1 s-apart mean change 19.6-21.0/255, 511 of 512 px lit, ~40 fps WLED
Layout (32x16 matrix, 534 LEDs) present after flash.

Files (Mac, ~/local-roots/work/g102_s57): fw_g105.bin (sha256 04273e78a5c97443...), fw_g104.bin and fw_g103.bin are rollbacks, usermod_hbnf_foundation_v1.cpp.pre_g105 = g104 source, ambient_g105_preview.png.
Unverified: handoff to music with real sound (owner could not run a music test before the course). Rollback: OTA fw_g104.bin.
