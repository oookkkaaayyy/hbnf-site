# Continue: throw-analysis (cart lane, mc_v3/throw_analysis)

Updated: 2026-12-21 PT. Authority: LEDGER section 1, VISION_ROADMAP_20261211.md, PHASE_D_THRESHOLD_SOURCING_20261211.md.

## State
- Goal: reliable cart-mounted on-course analysis. TechDisc is garage-only; no coaching cutoff or personal reference approved.
- AthletePose3D license reviewed for actual use: private noncommercial scientific method validation only; no product use or redistribution. Owner-private source hash verified (#349).
- Open-4 PR #1040 merged (72b318e), no deployment.
- Initial Apple Vision vs official COCO 2D pilot (#349): six images, 78 visible landmarks, all action labels unclassified. Corrected V3 #359 reused cached validation.json without download/inference: 76/78 detected (97.44% coverage); among 76 detections, mean error 16.3858px, median 13.1855px, nearest-rank p90 32.004px, max 60.899px. Frame 6 nose and left wrist have confidence 0 and predicted (0,0); both are missed detections, not >500px coordinate errors. Frames 1–5 coverage 100%; frame 6 11/13 (84.62%). Receipt: https://github.com/oookkkaaayyy/hbnf-mac-bridge/issues/359#issuecomment-7906514528; source SHA-256 ca6f4bb4bccd3c49f733a5ab8486d8e86e3fadc71cc2bd4ff1691b159a33ccb8.
- V3 #357 verified six cached image hashes, 78 rows and COCO IDs 17389, 17534, 17679, 17824, 17969, 18114. Six comparison overlays were rendered on SSD only; human visual grading is open. Next errors: image 2 right elbow 60.899px, right wrist 52.28px; visual causes unknown.
- #351/#352 found flattened 2D COCO records have no motion key. Raw trial JSON has action metadata but no verified link to these image IDs. No rotational or 3D validation.

## Open / constraints
- Resolve raw-trial-to-image linkage before selecting rotational samples; never infer action labels from filenames.
- Human-grade the six existing SSD overlays; investigate visible/occlusion effects. Cross-player and on-course validation and numeric coaching cutoffs remain open.
- No new download, inference, redistribution, deployment or product claim. Do not select another pose model based on the two missing sentinels.

## Artifacts
- Private SSD: /Volumes/T7 1TB - Etc/MacBridgeArtifacts/ap3d-open4-20261220/validation.json; outlier-audit-20261221/audit.json and image_*.audit.jpg (six).
- Receipts: #349 https://github.com/oookkkaaayyy/hbnf-mac-bridge/issues/349#issuecomment-7905366110; #357 https://github.com/oookkkaaayyy/hbnf-mac-bridge/issues/357#issuecomment-7905905128.
