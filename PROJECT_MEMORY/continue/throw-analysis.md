# Continue: throw-analysis (cart lane, mc_v3/throw_analysis)

Updated: 2026-12-21 PT. Authority: LEDGER section 1, VISION_ROADMAP_20261211.md, PHASE_D_THRESHOLD_SOURCING_20261211.md.

## State
- Goal: reliable cart-mounted on-course analysis across league players. TechDisc garage-only. No coaching cutoff or personal reference approved.
- AthletePose3D actual license checked: private noncommercial scientific method validation only; no redistribution or product embedding. Owner-private ZIP downloaded, source hash verified (#349).
- Open-4 PR #1040 merged (72b318e), native preflight and hosted gate passed, no deployment.
- Apple Vision versus official independent 2D COCO labels (#349): 6 images, 78 COCO-visible landmarks. Initial max/mean were distorted by two zero-coordinate absent predictions. Corrected V3 #359 used existing `validation.json`, with no download or inference: 76/78 detected (97.44% coverage); conditional errors on 76 detections: mean 16.3858px, median 13.1855px, nearest-rank p90 32.004px, max 60.899px. Frame 6 nose and left wrist (confidence 0; predicted `(0,0)`) count as two missed detections, not coordinate errors. Frame coverage: 1.0 for frames 1–5 and 11/13 (84.62%) for frame 6. All six action labels remain unclassified. No rotational-action or 3D validation.

## Audit receipt #357
- Six cached source image SHA-256s and 78 saved per-joint rows verified. Six full-size green-GT/red-Vision comparison overlays created **only on external SSD**. Render verified; direct visual grading still open. No new download or inference.
- Two >500px reported errors are **missing Vision predictions** in image 6: left wrist GT (42.13,633.11), apparent 634.51px, and nose GT (55.84,558.42), apparent 561.205px. Both Vision outputs (0,0) with confidence 0, despite COCO visibility=2. Counting them as valid localization errors inflated the original mean. Need distinct abstention/coverage and conditional coordinate-error metrics; absent joints cannot be silently disregarded for reliability.
- Next largest actual measured errors: image 2 right elbow 60.899px (confidence .53516), right wrist 52.28px (.53076). Underlying visual cause not established.
- SHA-matched COCO valid_set image IDs: 17389, 17534, 17679, 17824, 17969, 18114. `images` entries contain only ID, filename, width, height; no action/trial key. Official raw `pose_3d/gendb.py` reads action `type`, `source_file`, camera and subject from raw trial JSON, but no demonstrated raw-to-2D ID bridge. Never invent motion labels.

## Proven versus open
- Proven: source integrity, native extraction, six-image 2D pilot, saved-coordinate and local overlay audit.
- Open: actual human visual grading, raw trial linkage, representative rotational throws, visibility/occlusion versus model error, cross-player/on-course validation, numeric coaching cutoffs.
- V3 #359 receipt: https://github.com/oookkkaaayyy/hbnf-mac-bridge/issues/359#issuecomment-7906514528 (exit 0, source SHA-256 ca6f4bb4bccd3c49f733a5ab8486d8e86e3fadc71cc2bd4ff1691b159a33ccb8, noInference=true). Do not select another pose model merely due to the two missing-coordinate sentinels. Separate coverage and conditional accuracy.

## Artifacts / constraints
- Receipt: https://github.com/oookkkaaayyy/hbnf-mac-bridge/issues/357#issuecomment-7905905128
- Private SSD `/Volumes/T7 1TB - Etc/MacBridgeArtifacts/ap3d-open4-20261220/validation.json`; `outlier-audit-20261221/audit.json` and `image_*.audit.jpg` (6). No redistribution, new dataset transfer or deployment.
