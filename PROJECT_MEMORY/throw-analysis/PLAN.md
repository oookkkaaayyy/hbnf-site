# Throw Analysis: Plan v1 (2026-12-24)

Owner: Andrew. Binding direction: see EXPERT_CORPUS_DIRECTION.md. This plan turns that direction into deliverables, gates and a maintenance loop.

## 0. What "done" means
The tool is ready to share when it passes every gate in Section 6 on data it has never seen. Collecting volume is not a milestone. Each phase has a written exit test.

## 1. Product definition
- Input: one throw video, from any phone or cart camera, any angle within a usable range, any lighting a player can record in.
- Output: (a) the form features it measured, each with a confidence score; (b) the expert observations that match them, with source and timestamp; (c) a short, plain-language cue for each match (one fault, one cue, one drill, all sourced).
- Non-goals (v1): distance or spin prediction, live on-course feedback, replacing a coach, medical advice, publishing any player's clip without approval.

## 2. Data
Four layers, kept separate so each can be audited.

| Layer | What | Role | Source |
|---|---|---|---|
| A. Expert corpus | Coach reviews: timestamped observations, the video they refer to, speaker, date, licence | Knowledge (ground truth for "what to look for") | Public coach videos and articles, plus any coach Andrew contacts directly |
| B. Expert labels | Each observation tied to a body feature (plant foot, rounding, release angle...) and a verdict | Training and test labels | Derived from A, then checked by a second reviewer |
| C. Practice samples | Andrew's TechDisc clips with TechDisc metrics (speed, spin, nose angle) | Practice and calibration, never knowledge | Mac harvest, stored on Drive |
| D. Metadata | Camera setup per clip (angle, distance, fps, light), throw ID, player link (private) | Robustness testing | Recorded at capture, plus Drive records |

Rules that stop drift:
- Every item in A carries: source URL, creator, date, licence/terms status, timestamp, and whether a human verified the timestamp.
- Nothing in C is ever treated as a label of what good form looks like. C can only show whether the tool's measurements agree with TechDisc outcomes.

## 3. Collection (real-world sources, checked before use)
- Coach videos are collected for analysis and metadata. Videos are not re-hosted. Transcripts, timestamps, and our own written notes are kept. Confirm YouTube terms and each creator's stated policy before any public use.
- Priority sources, in order: (1) coaches who show a named throw and give timestamped feedback; (2) written coach breakdowns that name a fault and show the frame; (3) forum or community analysis, used only as weak support.
- Target coverage before v1 testing: at least 150 throws from at least 15 distinct throwers, across backhand and forehand, and at least 40 distinct feature labels with two or more independent sources each.
- Discovery is done by a Mac script: search by coach name and by fault term (rounding, plant foot, x-step, release point, nose angle, elbow, hip). It records metadata only. A second pass pulls captions where the creator enabled them.

## 4. Labelling
- Each expert observation becomes: feature, verdict (fault / good / cue), time window, and the frames it refers to.
- Two reviewers label every item independently. Agreement is measured with Cohen's kappa (two raters) and reported per feature. Items below kappa 0.6 go to a third review or are dropped.
- The labelling guide is written before labelling starts, with one example per feature, so reviewers apply the same rule.

## 5. Model and method
- Pose: a published 2D pose estimator (candidates: MediaPipe Pose, RTMPose, ViTPose), chosen by a head-to-head test on our own clips. No custom pose model in v1.
- Camera robustness (the design requirement you set): features are computed in body-relative terms, not pixels. Examples: joint angles, angles relative to the target line (estimated from the player's stance and the throw direction), segment ratios, and timing between events (plant, release). Each feature also carries a confidence score from the pose estimator. Low confidence means the tool says "can't judge this angle" instead of guessing.
- Camera variation is also handled in training: the same clip is augmented with angle, scale, rotation, blur, and light changes, so the tool learns the fault regardless of camera.
- Matching expert feedback to video: the tool finds the frames each expert describes and compares the measured feature with the expert's verdict. Matches are stored with their evidence, so any cue can be traced back to the video and timestamp that produced it.
- Known limits, stated up front: 2D pose cannot measure depth-direction angles reliably from a single camera. Where that matters, the tool reports "unknown from this angle" and says what camera position would resolve it.

## 6. Viability gates (all must pass before sharing)
1. **Pose validity:** on a hand-checked set of frames, joint positions are within an agreed pixel tolerance of a human reference for at least 90% of key frames (plant, release, follow-through).
2. **Expert agreement:** on held-out expert-labelled throws (not used in building the tool), the tool's fault calls agree with the expert verdict at or above a precision of 0.8 and recall of 0.7, reported per feature. Features that fail are switched off, not averaged.
3. **Camera robustness:** the same throws recorded from at least three camera setups give the same main fault call in at least 85% of cases. A throw whose setup gives different calls must show a low-confidence flag.
4. **Coach check:** at least three independent coaches review a sample of tool outputs and rate each cue as accurate, misleading, or unsafe. Target: at least 80% accurate, zero unsafe.
5. **Sample check (TechDisc):** on Andrew's practice clips, the tool's feature measurements agree with the throws' measured outcomes in the expected direction. This is a sanity check, not a proof of quality.
6. **Safety and privacy:** no player clip is shown or published without explicit approval. Every cue says what it's based on and that it isn't medical advice.

Failing any gate means no sharing. A failed gate produces a written note on what to fix, not a relaxed threshold.

## 7. How we judge quality after release
- A live quality log: for each analysis, record confidence, which expert sources supported each cue, and whether the user marked the cue as helpful, unclear, or wrong.
- Monthly review: wrong or unclear rates per feature; any feature above a set error rate is switched off until fixed.
- A fixed held-out test set is never used for training, so scores stay comparable over time.

## 8. Maintenance and growth
- Corpus versioning: every change to the corpus or the model gets a version number and a changelog. Scores are reported per version.
- New expert material is added in batches, each run through the same labelling and gate process.
- Model changes are tested against the held-out set before release, and the previous version is kept for rollback.
- A quarterly coach review keeps the cues aligned with current expert consensus. Where experts disagree, the tool shows both views and does not pick one.

## 9. Phases and exit tests
- **Phase 0 (now):** fix discovery, build a verified list of sources, write the labelling guide. Exit: 150 throws catalogued with licence status and at least 15 throwers.
- **Phase 1:** labelling and pose-validity test on a small set. Exit: gate 1 passed; labelling kappa above 0.6 for the top features.
- **Phase 2:** build the first matching tool on training experts. Exit: gate 2 and gate 3 passed on held-out data.
- **Phase 3:** coach review and TechDisc sanity check. Exit: gates 4, 5 and 6 passed.
- **Phase 4:** limited sharing with reviewers only, then wider release, each step gated.

## 10. Decisions that are Andrew's
- Whether to contact coaches for permission to use their material in a product (recommended, and a cost-free step).
- Whether any published output may cite a coach by name.
- Which players' clips may be used for practice, and what they're told.
- Final approval before anything reaches a player profile.

## 11. Immediate next actions (owned)
1. Diagnose and fix the discovery run (it returned 0 videos). Owner: Claude, via a Mac task.
2. Write the labelling guide (feature list with definitions and examples). Owner: Claude, for Andrew's review.
3. Verify the 10 current expert links and add the 2 blocked ones. Owner: Claude, via Mac task.
4. Run a pose-validity test on 20 throws, choosing among the three pose estimators. Owner: Claude, on the Mac.
