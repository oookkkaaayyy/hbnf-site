# Animation overhaul: grounded research (2026-11-21)
Sources (read via web-fetch subagent; secondhand summaries, verify before relying):
- Kriegsman Pacifica gist; StefanPetrick/animartrix (rendering.ino, oscillators.ino); atuline WLED Programming Notes
- Scott Lawson "Audio Reactive LED Strips Are Diabolically Hard"; applied-ee LED color/gamma pages; Make "Move Beyond the Rainbow"; Adafruit image-correction guide

## Principles and how g56 compares
1. Gamma LUT applied last, math in linear, 16-bit + dither for dim levels: ALREADY in g56 (ditherOut). Keep; do not double-correct.
2. Palettes over raw hue wheels, brightness applied at lookup; layered waves on different slow time bases, summed: partly present. Opportunity: per-layer palettes + beat-drifting ranges so layers never sync.
3. Threshold highlights where layers constructively interfere (Pacifica whitecaps) + lifted black floor: NOT present. Candidate "sparkle-at-interference" post stage.
4. Frame-rate independence via per-frame delta time (Pacifica) vs raw millis (animartrix): check kernels at 40-42 fps and pacing guard.
5. Contrast stretch between low/high limits then clamp (animartrix): candidate normalizer so dim kernels use full range.
6. Audio: mel/perceptual band mapping, per-bin exponential smoothing, different time constants per band, AGC, log brightness: AGC/limiter/rise-fall present; verify band mapping is perceptual and per-band constants differ.
7. Color: avoid pure primaries (mix a little second primary), complementary pairs for punch, analogous for calm; calibrate by eye on real hardware.
8. Licence: animartrix is CC BY-NC (SA per README); keep non-commercial/attribution.

## Plan
a) extend tools/kernel_preview harness with palette, lens, gen, dither stages; b) score all 28 kernels (motion, contrast, dim-pixel behaviour, frame cost); c) add interference highlights + contrast normalize; d) build on hbnf_elite_slim2 (44 KB headroom); e) show previews to Andrew BEFORE any flash; rollback g55.

## Kernel metrics, RAW (no lens/palette/dither), 90 frames @33 ms (2026-11-21, tools/kernel_preview/metrics.py, run with ALL=1)
Weak/near-empty (coverage<=0.12 or mean luma<=8, little motion): 2 ParamWater, 5 Zoom2 (cov .04, motion .03), 7 CK6, 16 RotBlob (mean 2.6), 19 Lava1, 21 Yves, 23 Zoom (mean 2.0, motion .03), 12 HotBlob (dark .71).
Over-saturated/clipping: 27 Module_Experiment10 (the DEFAULT kernel): 100% of pixels clipped >=250 raw, mean 152; 24 CK (clip .29), 10 CK5 (.19), 26 SM5, 6 CK4.
Strong baselines: 1 BigCal, 3 Blobs5, 9 Blobs4, 17 CenterField, 18 DistExp, 20 Cal2.
Frame cost on host is <0.25 ms for all (Exp10 slowest); on the ESP32 expect ~20x, measure on cart.
CAVEAT: lens/contrast stages in firmware may already compensate; confirm by adding them to the harness before replacing anything.
Next: replace/boost 5,16,23,7 (dim static); tame 27's clipping; keep strong ones.
