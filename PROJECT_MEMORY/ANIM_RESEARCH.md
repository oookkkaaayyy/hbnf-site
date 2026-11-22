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

## Findings 2 (2026-11-21): lens does NOT fix dim/static kernels; candidates drafted
- Read hbnf_scene_engine.h / _engine2.h (Mac build tree usermods/hbnf_foundation_v1): the lens is audio-driven geometry/brightness/contrast modulation with a per-scene RESPONSE gain (kSceneGain) and a frame-rise photosensitivity limiter. No static auto-exposure exists, so dim kernels (5 Zoom2, 16 RotBlob, 23 Zoom, 7 CK6) stay dim and clipping kernels (27 Exp10 etc.) are not tamed by it. (audio_.modulate and hbnfPaletteColor were not read.)
- Auto-exposure simulation (tools/kernel_preview/auto_expose_sim.py): per-frame p95 of max(rgb), target 150, gain clamp 0.6..3.0, attack 0.3 s (down) / release 3 s (up), soft-knee at 225. Result: all clipping kernels reach 0% clipped; dim ones lift (ParamWater p95 87->138, Zoom2 53->129, Water 108->130) but Zoom (35->86) and RotBlob (65->122) remain thin, confirming they need replacing. Preview: anim_previews/ae_sheet.png.
- New kernels (tools/kernel_preview/hbnf_new_kernels.h, indices 28-31 in h2.cpp): Aurora_Curtains (3 palette-ramp layers, ray structure, threshold whitecaps), Ripple_Interference (3 wandering sources, interference highlights), Ember_Drift (noise-advected rising heat, hot at bottom), Orbit_Petals (morphing 5-7 petal polar rose with rings). Preview: anim_previews/new_sheet.png (t=3,6,9,12 s). Raw colours; the cart palette stage recolours them.
- NOT yet in firmware. Plan: replace kernels 5,16,23,7 with these four, add auto-exposure before ditherOut, build hbnf_elite_slim2 (44 KB headroom), measure frame cost on cart, flash with g55 rollback.

## Landscape survey + owner direction (2026-11-22)
Owner direction: theme = psychedelic/complex, deeply music-responsive, but NOT narrowed: must adapt visuals to the music's vibe automatically. Keep ALL existing kernels (no removals unless space forces it). Building our own is approved. Overhauling the names/behaviours of the existing "vibes" is approved if the replacement is more intuitive.
Survey (web-fetch subagent reports, secondhand): WLED(-MM) built-in 2D/sound effects (Distortion Waves, Soap, Octopus, Frizzles, Black Hole, Metaballs, Julia, GEQ, Akemi...) already ship in WLED 16.0.1 (which slim builds retain is UNVERIFIED); Pixelblaze pattern library needs its closed VM (licence unknown); projectM/Milkdrop is GPU-shader based, LGPL core, not portable but its TECHNIQUE (feedback: warp+fade previous frame, add music-driven emitters) is; FastLED fx2d is plumbing only; NightDriverStrip unrelated (GPL-3). animartrix licence CC BY-NC-SA 4.0 (README) - non-commercial. Subagent claim that classic ESP32 lacks an FPU is believed wrong (ESP32 has a single-precision FPU; kernels already run at 40 fps).
Decision: build a Milkdrop-style feedback-warp engine (tools/kernel_preview/hbnf_feedback.h, host prototype, previews anim_previews/fb_sheet.png), more originals, a music-feature-driven vibe/scene selector, and the auto-exposure stage.
Feedback prototype tuning notes: curve-per-frame (gamma>1) kills the field; use floor subtraction only; out-of-bounds samples must be black (edge clamp makes flat fills); colour emitters by angle/position for multi-hue structure.
