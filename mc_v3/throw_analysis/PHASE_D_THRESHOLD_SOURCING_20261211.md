# Phase D: threshold sourcing audit (2026-12-11)

Per `VISION_ROADMAP_20261211.md` Phase D: re-source every numeric threshold in
`release_checks.mjs` and `release_checks_3d.mjs` to the disc-golf-specific
literature in that roadmap's Section 3, and log which paper (if any) each one
actually traces to, rather than leaving unsourced numbers uncommented or
silently importing baseball/golf numbers as if they were disc-golf-confirmed.

**Headline finding: no disc-golf-specific or closely-analogous published
source gives a usable numeric cutoff for any of this file's fixed-degree or
fixed-ratio thresholds.** The disc-golf literature that exists (Jackson &
Tanner, Giles, the JYX studies, the Kookmin study) is overwhelmingly
descriptive/comparative (elite vs. novice, correlational), not prescriptive
("good form falls between X and Y degrees"). Real full-text access was
attempted for each (OCR'd conference PDFs, open abstracts, one direct
WebFetch of the Liberty dissertation page) and none publishes a usable cutoff
value; the Giles dissertation abstract explicitly says only that "some torque
measures surpassed the upper limits established by studies in other sports"
without stating either limit or measurement. Per Andrew's standing rule (no
invented metrics, give an informed recommendation), this audit does NOT
invent replacement numbers or silently borrow golf's 42-56 degree X-Factor
figures as a disc-golf cutoff (golf's hip-restricted, shoulder-dominant
swing mechanic is a materially different motion from disc golf's rotational
throw with a full x-step and a single release — the exact overreliance
mistake the roadmap already called out for baseball). Instead, each threshold
below is labeled by what it actually is: literature-grounded direction (a
paper supports *which way* the number should point, even without a cutoff),
self-calibrating/relative (compares a clip to its own baseline, not an
absolute literature number), or bare heuristic (no literature support found,
flagged honestly rather than silently presented as sourced).

## release_checks.mjs (2D)

| Check | Threshold | Status | Note |
|---|---|---|---|
| `forearmAngle` | ±8deg from level | Direction sourced, cutoff not | Ultiworld's "Maintaining Consistent Release Angles" supports disc-parallel-to-forearm as the target (already cited in-code); no paper gives a numeric tolerance band. 8deg is this project's own working tolerance. |
| `torsoLean` | >10deg deviation from upright | Unsourced | No disc-golf or closely-analogous source found stating a lean-angle cutoff for hyzer/anhyzer tendency. Heuristic. |
| `wristStability` | jitter ratio > 1.8x baseline | Self-calibrating | Compares the clip's own release-window jitter to its own earlier-swing baseline; not a literature cutoff by design, and not meant to be one. |
| `rotationState` | shoulder-width ratio <0.75 / >1.15 | Unsourced proxy | A 2D foreshortening proxy standing in for true rotation (see `rotationState3D` below, which is the literature-grounded real version). The specific ratio cutoffs here are this project's own tuning, not sourced. |
| `powerPocket` | elbow angle <60deg / >130deg at reach-back | Direction sourced, cutoff not | Jackson & Tanner (disc golf drives) found elite throwers release at/near the elbow's own peak angular velocity, simultaneous with wrist snap, while novices release before that peak — real disc-golf evidence that reach-back-to-release timing and elbow extension state matter, which is why this check exists. No paper gives a specific degree range for a "collapsed" vs. "overextended" elbow angle at reach-back. 60/130 remain unsourced heuristics. |

## release_checks_3d.mjs (3D)

| Check | Threshold | Status | Note |
|---|---|---|---|
| `rotationState3D` | collapsedFraction >0.6 / <0.15 | Direction sourced, cutoff not | This is disc golf's analog of golf's "X-Factor" (hip-shoulder separation). Golf literature gives real numeric X-Factor values (TPI average ~42deg; NISMAT proficient golfers 56±6deg at top of backswing vs. 36±5deg at impact; McLean 1992 long-hitters 38deg vs. short-hitters 24deg) and discus throwing (Leigh & Yu, ISBS 2005) found hip-shoulder/shoulder-arm leading angles correlate with throw performance — real evidence that the underlying mechanic (separation collapsing toward release = power already spent) is real and matters for rotational throws generally. But golf's stance-rooted swing and discus's different release geometry are adjacent analogs, not disc-golf-confirmed numbers, and importing them directly would repeat the baseball-overreliance mistake the roadmap flagged. This check already avoids that trap by using a relative collapsed-fraction (own-clip early-vs-release ratio) rather than an absolute degree cutoff; the 0.6/0.15 fraction cutoffs themselves are this project's own tuning, not literature-sourced. |
| `wristStability3D` | angular jitter ratio > 1.8x baseline | Self-calibrating | Same as the 2D version: own-clip baseline comparison by design, not a literature cutoff. |
| `kineticChainSequencing3D` | hip→shoulder→elbow→wrist peak-timing *order* | Literature-sourced (no cutoff needed) | This is the one check whose core logic is directly disc-golf-literature-grounded: Jackson & Tanner document proximodistal (shoulder-then-elbow-then-wrist) sequencing directly in disc golf drives, and Putnam's proximodistal summation-of-speed principle (cited in the roadmap) is the general mechanical basis. The check tests *order*, not a magnitude cutoff, so there is no number to source here — this is the correctly-built case Phase C already flagged as needing no fix. |
| `bracePlantTiming3D` | settleFloor = 0.15x peak ankle speed; onsetFloor = 0.3x peak wrist accel; gapSec >= 0.02 "braced correctly" | Direction sourced, cutoffs not | Overthrow's review-dataset fault ranking (cited in the roadmap, #4 most common fault: "throwing before the foot is planted") confirms plant-before-throw-acceleration is the right thing to check and that violating it is common and real. No source gives a numeric settle-floor, onset-floor, or minimum-gap value; all three are this project's own signal-processing tuning, not literature-sourced. |
| `xStepGeometry3D` | deadband = 0.08x signal range | Not a coaching threshold | This is a noise-floor parameter for the cross-product zero-crossing detector, not a biomechanical cutoff — there is nothing in the literature to source here; flagged for completeness only. The underlying check (crossover-step presence/count) is grounded in Overthrow's #3 fault ranking (cited in the roadmap). |
| `headStability3D` | shiftRatio > 1.5; lateRange/earlyRange > 2.5 | Direction sourced, cutoffs not | Overthrow's #5 fault ("standing up out of posture") is the real, cited basis for checking head-height stability. No source gives a numeric shift-ratio or range-ratio cutoff; both are this project's own tuning. |

## What this means going forward

None of the above numeric cutoffs are changed in this pass. Replacing an
unsourced heuristic with a different invented number would not be an
improvement — it would just be a different unsourced number with a false
paper trail. The honest fix is Phase E's own plan: validate/calibrate these
specific cutoffs against (a) the AthletePose3D fine-tune for the general
pose-accuracy ceiling, and (b) Andrew's own ~1000-throw TechDisc-paired
garage library (Phase B/E), which is real, disc-golf-specific, paired
ground truth large enough to actually fit a cutoff empirically rather than
guess one from an adjacent sport. Each unsourced threshold above is now a
concrete, named candidate for that calibration pass rather than a silent
unknown.

Every check's `source` field already states what it measures; nothing here
changes a check's behavior or output. This pass only corrects/adds the
sourcing commentary so a future reader (human or AI) does not mistake "this
project cites real research" for "this specific cutoff number is
research-backed" — those are different claims and the code previously
conflated them in the `powerPocket` 60/130 case (already flagged in the
2026-12-11 BUGFIX comment) without doing the same audit for the other six
thresholds.
