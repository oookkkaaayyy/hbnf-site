# NEXT SESSION HANDOFF (rewritten 2026-11-24, after g82h)

Read first: START_HERE.md, OWNER_RULES.md, sessions/2026-11-24_a3_a7_baseline_blocked.md.

## State
- Cart 192.168.77.10 runs g82h: work/elite_618wl_prep/src_g27/matrix_elite_g82h_candidate.bin. Rollback g81e (matrix_elite_g81e_candidate.bin) or g79c (sha prefix 94fc5b7457e6) via OTA: `curl -H "Expect:" -F update=@<bin> http://192.168.77.10/update`.
- g82 behaviour: Reactivity slider no longer used; automatic gain (peak-tracked drive, 0.7x to 1.5x on the Auto response) applies in every mode. Speed is 0.75x to 1.25x of the music-derived pace in every mode.
- Structural fps fix: hot render code lives in IRAM (IRAM_ATTR on FoundationAnimartrix::render, writePixel, setPixelColor, pnoise, hbPnNI, render_value, calculate_oscillators and 14 kernels: Module_Experiment10, Deep_Ocean, Nebula_Veil, Aurora_Curtains, Orbit_Petals, RGB_Blobs5, Spiralus2, Scaledemo1, Polar_Waves, Caleido2, Caleido3, Waves, Chasing_Spirals, Center_Field, Distance_Experiment, Complex_Kaleido) and platformio_override.ini slim2 has -mtext-section-literals (required, otherwise the linker reports literal placed after use). Kernel 27 (Module_Experiment10) now renders even columns only and interpolates the hue sum for odd columns.
- Silent fps on g82h, all 28 kernels: min 33 (k1 33, k13 36, k3 38), k27 43, k16 41, k19 42, k21 42, k7 43. Under audio replay: k1 36.7, k27 41.6, k16 42.9, k19 42.9, k7 43.5, k21 42.0. IRAM now about 115 KB of 128 KB used, so little room remains; remaining flash-resident kernels (Ember_Drift, Plasma_Lava, Ripple_Interference and the small ones) run fine today but any added IRAM code needs a size check (pio size, iram0.text).
- Sources durable in work/matrix_tuning/g75/g80_src: usermod_hbnf_foundation_v1.cpp, ANIMartRIX.h, platformio_override_g82h.ini, patch7.py, patch8.py. Binaries g82a..h and g82_pad* in src_g27 (pad* and g82a..g are superseded, safe to delete).
- Build: PATH=$HOME/.local/bin:$PATH pio run -e hbnf_elite_slim2 in $HOME/b/W2 (device_bash VM; run in foreground under 175 s; background jobs are killed). Sweep script $HOME/b/fps.py (not durable; recreate: POST /json/state {"v":true,"HBNF":{"pin":k}} then read /json/info leds.fps).

## Open items in order
1. Remove the Reactivity slider (and narrow Speed) in the cart web UI: firmware ignores Reactivity now. UI sources: HBNF_LOCAL_UI in the firmware tree and mission-control-local controls.js under work/_mc. Not done yet.
2. A5 Auto on real music: needs audible playback. Tell Andrew first: quiet room, normal talk-over level, about 10 minutes, no other audio. Run on g82h.
3. A4 lead alignment (channels within a frame today; none applied).
4. PR 203 (g78) merge; PR 195 conflicts; PR 210 merge.
