# HBNF Cart: vision and roadmap (owner-delegated 2026-11-22)
Owner delegated full ownership of the cart system (matrix animations, underglow, UV, router UI, firmware, tooling). Standing limits still apply: no spending, no outside contact without express permission, no live-worker deploy of hbnf-site, rollbacks before any flash, keep variety and nuance at least as high as today, nothing removed unless clearly superseded.

## Vision: "one instrument, not a playlist"
The cart should look like it is LISTENING. Same hardware, but every surface (matrix, underglow, UV) is one coordinated instrument that reads the music (tempo, bass/mid/treble, brightness of sound, how fast it changes, build/drop) and composes in real time. Psychedelic, evolving, never the same twice, never random clutter. Quiet passages breathe; drops hit.

## Pillars
1. Understand the music: tempo/phase, section (build, drop, break), timbre (spectral brightness, flux), energy contour. Already partly in the lens (SceneEngine2); extend, do not replace.
2. Choose the look: replace the 5 hand-picked vibes with a music-aware director that picks a "family" (flowing, geometric, organic, hard-edged, cosmic) from features, with hysteresis so it never flaps. Keep user-facing moods (League, Glow, Party, Show, Mellow) as intent presets on top; rename vibes to plain words after review.
3. Better material: keep all 28 Petrick kernels; add originals (4 drafted: Aurora_Curtains, Ripple_Interference, Ember_Drift, Orbit_Petals); add the feedback-warp engine (Milkdrop technique) as the flagship psychedelic family.
4. Finishing stage for everything: auto-exposure (no clipping, no dead-dim scenes), palette discipline, dithering (exists), limiter (exists).
5. One conductor for all surfaces: underglow samples the matrix perimeter (exists); UV follows bass/transient only (exists); add shared beat phase and section state so all three move together.
6. Verify like an engineer: host preview harness with real audio features (fed from recorded tracks), per-kernel metrics, frame-cost budget on the cart, soak tests, rollback ready.

## Phases (each ends with preview + rollback + PR log)
P0 DONE: research, metrics, 4 original kernels, feedback prototype, auto-exposure sim.
P1: put FeedbackField + 4 kernels + auto-exposure into firmware on hbnf_elite_slim2 (44 KB headroom; check size), measure frame cost, build candidate g57 (NOT flashed until previews approved by metrics: no clipping, fps >= 40).
P2: music-aware director (feature-driven family selection with hysteresis), vibe/mood renaming proposal.
P3: host harness fed with real audio (recordings supplied by owner or generated) to tune responsiveness and latency.
P4: underglow/UV coordination upgrades (shared beat phase, section state).
P5: more originals (target 10-12), pruned only if flash space forces it.
Owner-gated: purchases, outside contact, business items.
