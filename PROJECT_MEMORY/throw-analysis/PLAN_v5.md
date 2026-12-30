# Throw analysis PLAN v5 (canonical, supersedes THROW_CHARTER, PLAN_v3, PLAN_v4)
Built from Andrew's recorded goal (memory 2026-12-11, 12-24, 12-30) plus research on 2026-12-30. Scope: any camera placement, distance and daytime lighting. Never standardized. No night. Free, no outside parties.

## 1 What exists (researched facts that constrain the design)
- POSE MODEL: MediaPipe Pose Landmarker. 33 landmarks incl. heels and toes, image coordinates plus 3D world coordinates. Runs on iOS (MediaPipeTasksVision) and in a web browser (Tasks Web, GPU). Video mode processes every frame. Already proven by us on coach clips on the Mac (about 78 fps, visibility 0.92). Apple Vision 3D pose (iOS 17+) has only 17 joints, no heels. DECISION: MediaPipe everywhere, so thresholds measured on the Mac are valid on the device.
- EVENT DETECTION has precedent: GolfDB/SwingNet detects 8 golf swing events at 76 percent, mobile-sized; start and finish events are the hardest. Our throw events (reach-back, plant, power pocket, release) are the same names competing apps and the Oklahoma State disc golf phase thesis use. Pose-rule detection of these is what we built (scan, candidates).
- FAULT DETECTION FROM POSE has precedent: golf fault detection from MediaPipe plus hand-built biomechanical features works with about 160 clips; end-to-end learning needs far more. DECISION: feature plus threshold rules, not a trained black box.
- COMPETITORS (Disc.ai, Disc-i, Disc Golf Form Analyzer): they find joints and key moments and compare to pros, from slow-mo side or behind. A user review says every metric shows "WIP" as ideal, so no real verdict. Our gap to fill: verdicts grounded in coach statements, any angle, honest "cannot judge from this angle".
- LIMITS (AthletePose3D, peer reviewed): generic monocular 3D models have large errors on fast athletic motion (214 mm, 65 mm after fine-tuning). Joint ANGLES correlate well; VELOCITIES do not. DECISION: use 2D angles and relative timing only. No absolute speeds, no monocular 3D positions. 3D is optional and only after fine-tuning (AthletePose3D private use).
- MOTION BLUR: 30 fps video degrades pose on fast limbs (baseball study). DECISION: capture spec is slow-motion 120 fps or higher. Coach videos are mostly 30 to 60 fps, so coach-derived timing thresholds need tolerance; TechDisc clips (113 fps) are the cleaner device-like test.
- DISC GOLF BIOMECHANICS RESEARCH IS THIN (a 2024 PhD calls itself the first on proper mechanics). Coach statements are the main source; papers are only sanity checks.

## 2 The core method: how an expert observation becomes visual evidence
For each claim: take coach segments where the coach names a FAULT versus names GOOD form on a visible throw (segments_v1: fault_cue, good_cue, visual_ref). Locate the throw event within plus or minus 3 s of that timestamp in the pose data. Measure the claim's feature on that throw. Compare fault group vs good group. Leave-one-coach-out. A rule ships only if: at least 15 throws per group, at least 3 coaches, separation (AUC) at least 0.75, and the threshold chosen at the group boundary. Otherwise the claim stays TEXT-ONLY (shown as written coach guidance, never flagged).
This replaces the earlier approach of ranges over all coach throws, which cannot tell a fault from good form.
Expected honest outcome: a small set of shippable rules (likely 3 to 10) plus phase breakdown plus text guidance. The count is reported, not promised.

## 3 Capture spec and quality gate (derived from data, not guessed)
- Slow-mo 120 fps or higher, 1080p, mount steady, whole body in frame from reach-back to finish.
- The numbers (minimum player size in frame, minimum landmark confidence, maximum camera shake) are MEASURED in stage P4 from pose success vs those factors on coach and TechDisc clips.
- The app runs the gate first. Fails give a plain reason ("legs cut off", "too far", "too shaky", "frame rate too low") and no feedback. Never a guess.
- Camera view (side, behind, front, diagonal) is classified from the pose. Each rule lists the views where it is valid. The app says "cannot judge this from this angle" instead of flagging.
- Shot type (backhand, forehand, putt) and handedness are detected first; left-handers are mirrored; rules apply only to the matching shot type.

## 4 From test material to real use
1 Coach videos produce the rules (source).
2 TechDisc clips (1,026) are practice samples: check the rules fire rarely on good throws, never on bad data, and pass the gate.
3 PARITY TEST: run the same clips through the Mac Python code and the on-device code. Features must match within a set tolerance. This is the test that the research result carries over to the device.
4 FIELD TEST: Andrew captures a set of throws on the actual device from varied placements. He reviews each note as right, wrong or unclear. Shipped notes need his approval rate recorded. Wrong notes retire the rule.
5 Rules ship as one versioned file (rules.json: feature, threshold, valid views, wording, confidence, evidence count). The app never contains rules that are not in the file.

## 5 Where the code runs (decision gate P0)
Facts to verify first, never assume: iPad mini model and iOS version, slow-mo fps available, Xcode on the Mac, current state of ThrowCaptureApp, how it reaches the iPad.
COST AND UPKEEP CHECK: a native iOS app on a personal iPad needs either a paid Apple developer account (new cost, not allowed) or free signing that expires every 7 days (a recurring manual action, not allowed). If ThrowCaptureApp is not already installed and working, the default is a WEB app (MediaPipe Tasks Web, runs in Safari on the iPad, free, no expiry, matches the existing HBNF web stack). Slow-mo is recorded with the camera app, then the file is opened in the web page and analysed on the device.
If ThrowCaptureApp already runs on his iPad, extend it instead and keep the same rules file.

## 6 Stages and acceptance (measured, fixed in advance)
P0 FACTS: device, OS, fps, Xcode, app state, web vs native decision recorded in DECISIONS. Accept: written facts file in Drive.
P1 OBSERVATION LIBRARY: 46 claims with evidence. DONE.
P2 CORPUS POSE: all coach videos, first 90 min, MediaPipe. RUNNING. Accept: every video scanned or logged unavailable after 4 tries over hours.
P3 FAULT-vs-GOOD MEASUREMENT per claim (section 2). Accept: claim_status_v1.json with every claim SHIP, LOW-DATA or TEXT-ONLY and its numbers. Fix elbow (C014) measure first.
P3b GATE: if fewer than half of the high-value claims are measurable from 2D, evaluate fine-tuned 3D before more building.
P4 CAPTURE GATE and VIEW/SHOT CLASSIFIERS: thresholds derived; classifier accuracy reported on coach videos. Accept: at least 90 percent view accuracy and shot-type accuracy on a held-out set, or those are reported as limits.
P5 DEVICE PIPELINE: MediaPipe, events, features, rules.json, gate, on-device. Accept: parity within tolerance, a throw analysed in under 10 seconds on the device, offline.
P6 FIELD TEST and iteration with Andrew's reviews.

## 7 Standing rules
Nothing lives only in chat: Drive (data and plans), GitHub (code, PROJECT_MEMORY records), memory. One plan, changed only on Andrew's instruction and logged in DECISIONS. Never overclaim. Player data private by default. Test on saved data, not re-downloads. Check bridge limits before queuing (timeout 5 to 3600).
