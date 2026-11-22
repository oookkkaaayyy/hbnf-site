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
