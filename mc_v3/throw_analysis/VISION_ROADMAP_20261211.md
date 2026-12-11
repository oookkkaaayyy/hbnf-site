# HBNF Throw Analysis — Vision and Roadmap (2026-12-11)

Supersedes all prior direction in README.md v0.1-v0.7 as a *plan*. Those files are reference material only: the code (`core.mjs`, `calibration.mjs`, `release_checks_3d.mjs`, etc.) is largely reusable and in several places independently correct, but no prior roadmap, phase ordering, or accuracy claim in this folder should be assumed valid going in. Everything below is grounded in sources cited inline, checked 2026-12-11.

## 1. The accuracy ceiling, stated honestly

Every cited figure below is for a *validated, multi-camera, often indoor, often slow-motion* setup. A single cart-mounted phone outdoors will not beat these numbers; it is the floor this project must plan around, not the target to merely reach.

- Markerless mocap generally, dynamic/sports movement: mean joint-angle RMSE **1.9-3.3 degrees** vs. marker-based reference even for a comparatively controlled movement (jumping), with concordance (agreement with ground truth) only moderate (Lin's CCC ~0.51) before bias correction (J Biomech 2026;194:113065).
- Closest real analog to disc golf's whip-like throw, high-speed throwing specifically: Theia3D (portable multi-camera) and Hawk-Eye (in-stadium) baseball pitching validation found **MPJPE 52.0+/-12.3mm and 56.6+/-9.4mm** respectively against marker-based ground truth, on *professional, purpose-built multi-camera rigs* (J Sports Sci 2025, Aguinaldo & Cardinale). A single consumer phone will be worse than this, not comparable.
- Generic (not sport-fine-tuned) monocular models trained on everyday-motion datasets: multiple 2025-2026 benchmark papers (AthletePose3D, AthleticsPose, SportsPose) independently confirm these **perform poorly on genuine athletic/high-acceleration motion** specifically because their training data under-represents it. AthleticsPose's own fine-tuning experiment cut MPJPE by ~75% once trained on real sport-specific motion instead of generic/imitated motion.
- The only known example of sport-fine-tuning closing the gap to near-clinical accuracy is **PitcherNet** (1.8mm joint position error) — but this was reached by training on a large broadcast-video baseball corpus with its own labeling pipeline, not something replicable from scratch for disc golf in this project's timeframe. Its own authors still flag that absolute joint angles referenced to a vertical axis (e.g., anything needing the shoulder joint center under soft tissue) remain unreliable even in their system; only **relative, joint-to-joint angles are robust to viewpoint and the dominant source of error.** This is the most important transferable design constraint from the entire baseball literature.

**Conclusion that follows from this, not an assumption:** this system cannot honestly claim absolute joint-angle precision matching or exceeding a human coach's eye from a single on-course phone. It can honestly claim: consistent, repeatable, session-over-session relative tracking of the same joint relationships on the same person's own throws, plus timing/sequencing checks that are structurally insensitive to absolute-angle bias (see Section 3). That is also exactly the claim Sportsbox AI actually makes (Section 2), and it is the right one to copy, not the "exceeds a human coach" framing.

## 2. What the closest real product actually does (Sportsbox AI)

- Single locked slow-motion phone video, not live/multi-angle. Reconstructs a 3D avatar and reports metrics (e.g. "Pelvis Turn," "Chest Bend") as **color-coded ranges relative to a "generally acceptable range,"** not as certified absolute lab values (GolfLink review, golficity.com, GOLF.com's "exposed flaws" piece — which, read in full, is actually about the author's *own swing faults*, not any disclosed software failure mode; Sportsbox does not publicly disclose accuracy failure modes, and no credible third-party accuracy audit was found — this is an honest gap, not a finding to paper over).
- Backed by real teaching pros (Sean Foley, David Leadbetter) and used by elite players as a diagnostic aid *alongside* human coaching, not a replacement for one (Fast Company, GOLF.com reporting on Bryson DeChambeau's use).
- The lesson for this project is the product framing, not a specific number: single stationary camera, comparative/relative output, explicit "generally acceptable range" language instead of a false-precision single number. Andrew's own "no invented metrics, never overstate" rule (OWNER_RULES) already independently converges on this.

## 3. Biomechanics grounding: disc-golf-specific first, adjacent sports only to fill real gaps

Prior session over-relied on baseball/javelin as the primary source. Real disc-golf-specific biomechanics research exists and should lead:

- **OSU 8-phase model** (Approach, Preload, Transition, Load, Cross Over, Pull, Plant, Release) from 15 advanced-division male drivers, video-analysis derived (OSU thesis, ShareOK 11244/9746) — the phase vocabulary this project already uses is correctly sourced.
- **Jackson & Tanner (UNC Charlotte)**, elite vs. novice disc golfers: elite throwers show the elbow reaching **peak angular velocity at/near release**, and documents the proximodistal (shoulder-then-elbow-then-wrist) sequencing directly in disc golf, not inferred from baseball.
- **Liberty University PhD dissertation (Giles, 2024)**: first systematic study of elbow torque/kinetics across forehand and backhand throws, 41 competitive players; directly relevant to any elbow-load or injury-risk framing (over 81% of surveyed players report overuse injury — PubMed 26665099).
- **JYX/Jyvaskyla study**: lead-leg ground reaction forces and knee kinematics in the backhand drive, 10 international-to-hobby-level throwers, force-plate measured — gives real numeric targets for brace/plant-leg mechanics instead of a qualitative description.
- **University of Waterloo Motion Research Group, ISEA 2026 conference paper** (Simone, Webster, Dickerson, McPhee, "Biomechanical Analysis of the Backhand Drive in Disc Golf Players," DOI 10.7273/000008157) — brand-new (2026), the field's most current dedicated disc-golf biomechanics output; worth fetching the full text/poster once available, not yet indexed with abstract text at the time of this search.
- **AIP/Lindsey et al. 2024 grip study**: thumb position vs. launch speed/spin, PDGA-rated players — real, numeric grip research (useful since grip is the single most common fault by frequency per Overthrow's data and is currently unmeasurable from pose alone, per the existing README's own honest gap note).
- **Putnam 1993 / kinetic link theory**: proximodistal summation-of-speed is real and supported for whip-like throws, but Putnam's own later work is explicit that **it does not hold universally** — it applies when the task's intent is maximum endpoint speed (true for a disc golf drive) but breaks down for tasks with a different intent. This project's existing `kineticChainSequencing3D` check is the correct operationalization of this principle: check *order* of each segment's own peak velocity, not a fixed universal timing template.

**Net effect:** keep the OSU phase model and the proximodistal-order check (both already correctly built), add the disc-golf-specific numeric literature above as the actual source for what "good" ranges look like (replacing any baseball-derived thresholds), and keep grip explicitly unmeasured-but-flagged rather than invented.

## 4. Ground-truth dataset: honest answer

No labeled 3D disc-golf ground-truth dataset exists anywhere, confirmed by direct search (nothing on Roboflow, arXiv, or any sports-pose benchmark paper). This is a real gap, not a thing to assume around.

- **What does exist and is the directly transferable blueprint**: GolfPose/GolfSwing (ICPR 2024, Lee et al.) built a *small* Vicon-synced 2D+3D ground-truth dataset for golf swings specifically (17 body keypoints + 5 club keypoints, multiple synchronized RGB cameras calibrated against the marker system) and used it to fine-tune off-the-shelf pose models, with a documented accuracy win from doing so. This is the realistic path for disc golf: not thousands of labeled throws, but a **small, deliberately-captured, multi-camera (or camera+known-reference) calibration session** that gives a true-position anchor for fine-tuning or at minimum for calibrating this project's own error bars.
- **What Andrew already has**: 3 real 3D pose JSON extracts and TechDisc flight-data CSV exports, currently uncorrelated by throw ID (confirmed by prior session, not re-investigated here). The realistic near-term ground truth isn't a new large dataset — it's **fixing that correlation** (e.g., clap-sync or a visible TechDisc on-screen timestamp overlay at capture time going forward) so every future garage session yields a paired (video, pose, true launch/spin/angle) record. That is a far smaller, immediately actionable lift than building a labeled corpus from scratch.
- **Public YouTube coaching footage (Seabass22, Overthrow, Lindahl, Sexton, Stokely) has no ground truth and cannot validate accuracy.** It is usable only for: (a) internal-consistency checks (does the pipeline produce coherent, non-degenerate output across many real bodies/cameras), and (b) broadening what the *disc detector/tracker* sees (backgrounds, release styles, camera framings) — never for claiming measured accuracy. Do not let this footage be cited as "data" in any accuracy claim.
- **Phase/event labels are cheaper ground truth than joint angles** and should be prioritized first: a human (Andrew, or any reviewer) manually marking plant-frame and release-frame on a modest number of real clips is a legitimate, attainable ground-truth signal for timing-based checks (already partially how `review_render.mjs`'s human-review gate works) even before any 3D-angle ground truth exists.

## 5. Revised roadmap

**Phase A — Capture discipline (immediate, cheapest, highest leverage).** Lock the cart-mount camera position/framing/exposure protocol the same way every validated study and Sportsbox both require: stationary, consistent side-on framing, known distance/field of view, daylight-first. This is pure protocol work, no new ML, and the existing `calibration.mjs` homography-fit approach is methodologically sound per the Pose2Sim validation literature (concurrently validated against marker-based reference for lower-body kinematics) — keep it, don't rebuild it.

**Phase B — Fix the garage ground-truth pairing. DONE 2026-12-11, and the prior "IDs don't correlate" finding was wrong.** The video/pose filenames already are the TechDisc throw IDs (`<id>_coordinator_video_shared.mp4/json`, `pose3d_<id>.json`). Joined `throws-2.csv` against every clip: all 6 usable 2D pose clips have a real matching TechDisc row (speed/spin/launch/nose/hyzer angle) — a genuine small paired dataset already existed, it just was never joined. 4 recorded videos are 0-byte (recording failures, unusable). The 3 newest 3D pose clips have no CSV row only because `throws-2.csv` predates them. Full join in `garage_data/pose_techdisc_correlation_20261211.json`. Only remaining action: Andrew exports a fresh TechDisc CSV covering 2026-12-11's throws to pair the 3 pose3d clips too.

**Phase C — Replace any residual absolute-angle framing with relative/order-based metrics.** Audit `release_checks_3d.mjs` for any check that reports an absolute angle as if it were ground truth rather than a within-session relative/ordinal signal; convert to color-coded relative ranges (Sportsbox-style) or peak-order checks (already correct for kinetic chain) everywhere. This is a scoping change to existing code, not new research.

**Phase D — Re-source every numeric threshold from the disc-golf-specific literature in Section 3**, not from baseball/javelin extrapolation, and explicitly log which specific paper each threshold traces to (mirrors the existing README's good habit of citing real sources, just pointed at better sources).

**Phase E — Small deliberate fine-tuning/calibration session**, modeled directly on GolfPose's method: one session with an inexpensive secondary reference (a second phone for stereo triangulation, or known markers/measured distances in frame) to get a true-position anchor for Andrew's own throwing motion and camera setup, used to bias-correct the Apple Vision output specifically for this project rather than attempting a general-purpose model improvement.

**Phase F — Field validation pass**, methodologically modeled on Bissas & Cronin's 2026 PLoS ONE real-world-competition markerless validation study (the closest published precedent for "does this hold up outdoors, in-situ, not just in a lab"): define the acceptance thresholds *before* collecting data, run them against a real course session, and report honestly against those pre-registered thresholds rather than after-the-fact narrative.

Only after Phases A-F does a "matches or exceeds a human coach" claim become something this project could actually attempt to earn — and even then, the honest target per Section 1 is a Sportsbox-grade diagnostic aid used alongside real coaching, not a replacement for one.

## Sources (checked 2026-12-11)
- Bissas & Cronin, "Evaluating markerless biomechanical analysis in a real-world pole vault competition setting," PLoS ONE 21(3):e0329987, 2026.
- Aguinaldo & Cardinale, "Assessing the accuracy of in-stadium and portable multi-camera markerless motion capture for baseball pitching kinematics and kinetics," J Sports Sci, 2025.
- J Biomech 2026;194:113065, markerless vs marker-based jumping kinematics agreement study.
- AthletePose3D (arXiv 2503.07499), AthleticsPose (arXiv 2507.12905), SportsPose (arXiv 2304.01865).
- PitcherNet (arXiv 2405.07407) and its injury-risk follow-on (arXiv 2603.04864/2603.04874).
- Pose2Sim Part 1 (Sensors 2021, 21, 6530) and Part 2 (Sensors 2022, 22, 2712).
- Giles, "Physiological and Biomechanical Perspectives on Elbow Function During Forehand and Backhand Disc Golf Throws," Liberty University PhD dissertation, 2024 (digitalcommons.liberty.edu/doctoral/6286).
- Jackson & Tanner, "Analysis of Elite and Novice Disc Golfers Performing Drives," UNC Charlotte (ojs.ub.uni-konstanz.de/cpa/article/view/1747, /1748).
- OSU thesis, "Biomechanical Analysis of the Backhand Disc Golf Drive for Distance" (ShareOK 11244/9746) — 8-phase model source.
- Lead-leg GRF/knee kinematics in disc golf backhand throw, JYX Jyvaskyla.
- Lindsey et al., thumb-position/grip study, AIP 2024.
- Simone, Webster, Dickerson, McPhee, "Biomechanical Analysis of the Backhand Drive in Disc Golf Players," ISEA 2026, DOI 10.7273/000008157.
- Putnam, kinetic link/summation-of-speed literature (core.ac.uk/download/388704471.pdf and related).
- GolfPose/GolfSwing dataset, ICPR 2024 (Lee et al.) — fine-tuning blueprint.
- Sportsbox AI product research: GolfLink, golficity.com, Fast Company, GOLF.com, GlobalGolfPost, App Store listing/reviews.
