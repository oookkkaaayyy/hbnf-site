# Continue: throw-analysis (cart lane, mc_v3/throw_analysis)

Updated: 2026-12-21 PT. Authority: LEDGER section 1, VISION_ROADMAP_20261211.md, PHASE_D_THRESHOLD_SOURCING_20261211.md, DECISIONS.md (2026-12-21 scope correction).

## Product goal
Build reliable cart-mounted disc-golf throw analysis for any/all players. The system must give useful video review and feedback from a single phone camera while clearly distinguishing measured evidence from estimates. Andrew's TechDisc throws are one possible reference set, not the target population.

## Verified evidence
- AthletePose3D license was checked for actual use: private noncommercial scientific validation only, no product use or redistribution. Open-4 #1040 merged, no deployment.
- Corrected V3 #359 reused cached validation.json without download/inference: 76/78 detections (97.44% coverage); over the 76 detections, mean 16.3858 px, median 13.1855 px, nearest-rank p90 32.004 px, max 60.899 px. Frame 6 nose/left wrist are absent predictions (confidence 0, (0,0)); count against coverage, not coordinate error. Receipt: https://github.com/oookkkaaayyy/hbnf-mac-bridge/issues/359#issuecomment-7906514528.
- All six #357 overlays were visually inspected from owner-only Drive copies: they show an indoor ice rink and figure skater, not disc golf; frames 3/5/6 are partly clipped at left. Visible landmark offsets do not establish every cause. Drive folder: https://drive.google.com/drive/folders/11HLSd2cLCfTEyWR7ega9nFA8SFoybzYC; copy receipt #367. This evidence is excluded from disc-golf validation.
- Existing TechDisc records and videos are paired by exact throw ID in the record route, embedded video path and local filename for two throws. This proves identity association, not capture-time sync. First existing local clip: H.264, 1920x1080, 120 fps, 360 frames, 3 sec, SHA-256 3a6ab0bde44005c5e7880f1729d53afa9afa1247fe7cd43f8a036dd77affc129. It has no embedded creation timestamp. Second record's live player reports 3840x2160 and 6 sec; reading its local cached file failed with macOS `Resource deadlock avoided`, so local FPS and creation time remain unverified. File birth/mtime reflects cache/copy time and is not throw time.
- The existing cached correlation was recalculated for 13 owner-confirmed Andrew rows after excluding three other-player rows. It is a directional association between TechDisc disc release speed and heuristic pose-derived peak wrist speed only. It is not agreement, calibrated speed accuracy, event timing, synchronization, or evidence for other players. Private detailed rows and metrics are recorded in Mac Bridge PR #383 / BUILD_STATE.
- The existing public Waterloo and MIT-licensed research leads do not supply accessible frame-level joint-position ground truth. #351/#352 show the COCO files have numeric image names but no verified action/trial mapping. Do not use filenames as motion labels.

## Validation status by component
- 2D coordinate accuracy: not validated on disc golf. No disc-golf frame-level landmark ground truth and no independent blinded manual landmark passes with visibility labels yet.
- 3D joint accuracy: not validated. Monocular video and TechDisc disc release metrics are not joint-position ground truth.
- Action recognition: not validated independently. A TechDisc record label is metadata and must not be inferred from a filename.
- Event timing: not validated. Exact throw IDs match records to videos, but video capture timestamps/sync are absent or unverified.
- TechDisc release-metric agreement: not validated. The existing speed correlation is not agreement; spin, nose, hyzer, launch and wobble have no independent video-derived agreement test.
- Cross-player performance: not validated. The existing private sample is one player. The all-player goal requires appropriately varied players, throws, camera views and reference labels before generalization claims.

## Active work and constraints
- V3 #385 is tasked to sample the already cached first TechDisc video at 4 fps into a 12-frame owner-only Drive contact sheet, after checking the known source hash. No download, pose inference, second-file retry, public upload or deployment. Receipt pending.
- If visible footage supports it, next use explicit manual 2D landmarks and visibility categories with independent blinded passes; score 2D only. Do not call this 3D or action validation.
- No numeric coaching cutoff or accuracy claim is approved. Preserve source integrity and private artifacts.

## Artifacts and receipts
- Corrected AP3D cached metrics: V3 #359.
- Numeric filename/action mapping audit: V3 #351/#352.
- Existing six AP3D overlay copies: owner-only Drive folder above; V3 #367.
- Paired TechDisc record/video evidence and exact component limits: private Mac Bridge PR #383.
- First existing TechDisc video contact sheet: private Drive task #385, pending.
