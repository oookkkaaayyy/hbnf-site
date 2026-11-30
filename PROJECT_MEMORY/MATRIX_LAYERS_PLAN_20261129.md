# Matrix layered response and song parts (2026-11-29 22:46 PT)

## Owner requirement (DECISION, Andrew, this date)
- Quiet-room to music pickup: acceptable for now; not the priority.
- Course-volume response is the best yet but follows one layer (bass or drums) loosely; vocal melody and rhythm are barely visible. Required: the display reflects the several layers present at each moment (drums, bass, vocal/lead, texture, harmony), tightly and with nuance.
- Song movement: verse, chorus and other parts must each have a visibly distinct feel; transitions shown in real time; a returning part returns to its own feel. Reflect moments, changes and mood, not "basically fits".
- This is the DEFAULT behavior for all 28 looks, not a few.

## Facts from the live source (work/g102_s57, g120)
- AudioReactive: 22 kHz sampling, 512-point FFT every 21 ms (43 Hz bins), collapsed to 16 bands; the full spectrum is discarded.
- Mic hears little above about 1.4 kHz (measured g74; tilt compensates partly). Vocal body (about 150 Hz to 1.4 kHz) is heard; hats and sibilants are weak.
- Usermod reduces sound to bass/mid/treble, one onset score (Flux16 5 bands), tempo, and one combined drive that sets each look's clock. Vocals share the "mid" band with keys, guitar and snare, so they have no channel of their own.
- Auto changes looks on novelty and vibe change; no memory of song parts, so a returning verse gets a new look.
- Measured lag sound to light 115 to 195 ms (g77 replay).
- Constraints: heap about 22 to 24 KB, fast-code (IRAM) area nearly full; new analysis must be small, in normal flash, on the audio task.

## Plan (default for every look)
A. Listening: tap the full spectrum inside AudioReactive; derive six layer signals each 21 ms: kick, bass line (level and up/down), snare/clap, percussion texture, vocal/lead (pitched sustained energy 150 Hz to 1.4 kHz: syllable onsets, sustain, rough pitch contour), harmonic bed (slow mid shape, chord-change events). Cut lag to 60 ms or less. Expose layers in /json/state for telemetry.
B. Visual grammar in the shared render stage: kick = subject punch/size; bass = subject travel and background warp; snare = shape event per look family; texture = fine motion grain inside the animation (no white sparkle layer); vocal/lead = a second distinct motion (sway, position, hue/brightness contour following syllables and pitch, settles when the voice stops); harmony = background color temperature/saturation, chord change = color shift. Per-look weights, every look carries all roles. Keep 33 fps or better on all 28.
C. Song parts: rolling 8 s fingerprint (layer levels, onset density, brightness, tempo, loudness); boundary on large change aligned to the bar; up to 6 part memories per song, matched on return; each part owns an identity (look, palette, motion character, layer emphasis). Builds anticipated, drops switch on the downbeat, other changes blend over one bar. New song (gap or full change) clears memory. Mood = energy, brightness and density mapped to palette and motion speed.
D. Measurement: capture course-playlist tracks from Mac playback (BlackHole route used for the tempo test), separate into stems offline, label parts; replay through the cart (UDP 21400 harness) and score per layer (stem-to-visual-role correlation, onset hit rate), lag, boundary accuracy, part re-identification. Targets: vocal-role onset hits 0.7+, lag 60 ms or less, boundaries within one bar 80%+, part re-identification 75%+. Audio captures stay private (not committed).
E. Live check at course volume (Mac 25%), run unattended; owner judges by eye once. Rollback g120 (fw_g120.bin) before every flash; Opal matrix guard stays.

## Honest limits
- No true source separation on the ESP32; layers are inferred from frequency, timing and pitch character, as pro visualizers do.
- Vocal tracking follows syllable rhythm and rough pitch movement, not words or exact notes; weak where the mic loses highs.
- 32x16 behind diffusers: about 4 to 6 roles can read as distinct at once.
- Part recognition learns during the song from its sound; clear-sectioned songs work best; subtle songs may stay in one part.
