# Controls redesign (owner-delegated 2026-11-22)
Owner feedback: Moods/Vibes/Scenes are layered "words" he cannot picture; he always ends up on Glow + League; UI -> output relationship is not explicit, so every tap feels random and out of his control. He is attached to NOTHING in the current UI; I own the redesign.

## Diagnosis
- 4 overlapping word-based controls (Mood sets Vibe+Scene+Palette+Tune; Vibe; Scene; Palette) with names that describe an occasion, not an appearance.
- No visible link between a tap and its effect (no preview on the control, unclear what each does).
- Settings interact (a mood overwrites four others), so state is hard to reason about.

## Principles
1. See, don't read: every choice is a live thumbnail/colour chip, plus a live mirror of the cart (matrix + underglow + UV) at the top so every tap shows its effect at once.
2. One decision per control; no control silently overwrites another. Presets are just saved positions you can see move the controls.
3. Auto is a first-class default: the music director picks looks; the owner can steer (Calm<->Wild, colour) or pin a look.
4. Five controls on the main screen; everything else in an Advanced drawer.
5. Names describe what you see or what it does.

## Main screen
1. Live mirror (exists as renderMatrix; add underglow strip + UV dots).
2. LOOK: tiles with moving thumbnails: Auto (follows the music) | Flow | Kaleido | Ripples | Aurora | Embers | Trip (feedback tunnel). Tap = pin that family; Auto = director chooses and switches with the music.
3. COLOR: gradient chips for the 8 palettes + "Shifting" (slow auto drift) + custom. Chips show the actual gradient.
4. FEEL: one slider Calm <-> Wild that drives reaction strength, motion speed, and flash/zoom amount together (curve below). Replaces Vibe, Motion, Music sensitivity.
5. BRIGHTNESS: one slider (matrix + underglow linked); Advanced unlinks them.
Underglow (one row): Follow the screen | Colour match | Solid. UV (one row): Off | On the beat | Always.
Keep: Celebrate, Text, Scores, Round, Arcade, Guests, All off (own tab "Message").

## Mapping today (no firmware change needed)
- FEEL: 0-25 -> vibe chill, 25-50 groove, 50-75 psychedelic, 75-100 heavy; motion = 25+0.5*feel; audioResponse = 30+0.5*feel (to be tuned by viewing).
- COLOR chips -> PALETTE profile-0..7 / solid; "Shifting" needs firmware (hue drift exists in the feedback engine).
- LOOK pins need a firmware command (LOOK family id / pin kernel list); until g57, tiles map to the four scenes. Moods and the Vibe/Scene words are removed from the main screen.
## Firmware needed (g57)
LOOK command + director with families; FEEL as a single float; palette drift flag. Candidate build lives in the P1/P2 roadmap in VISION.md.
## Delivery plan
v2 UI served at /mission-control-local/v2/ on the Opal (old UI untouched, backed up) -> use for a week -> swap in if it wins. Never pushed to the live cart without readback tests.
