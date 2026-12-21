# Continue: throw-analysis (cart lane, mc_v3/throw_analysis)

Updated: 2026-12-21 PT. Authority: LEDGER section 1, VISION_ROADMAP_20261211.md, PHASE_D_THRESHOLD_SOURCING_20261211.md.

## State
- Goal: reliable cart-mounted on-course analysis. TechDisc is garage-only; no coaching cutoff or personal reference approved.
- AthletePose3D license checked for actual use: private noncommercial scientific validation only, no product use or redistribution. Owner-private source hash verified (#349). Open-4 PR #1040 merged; no deployment.
- Corrected V3 #359 reused cached validation.json without download/inference: 76/78 detected (97.44% coverage); conditional errors over 76 detections: mean 16.3858px, median 13.1855px, nearest-rank p90 32.004px, max 60.899px. Frame 6 nose/left wrist are missing (confidence 0, pred (0,0)), not coordinate errors; frames 1–5 coverage 100%, frame 6 11/13. Receipt: https://github.com/oookkkaaayyy/hbnf-mac-bridge/issues/359#issuecomment-7906514528; source SHA-256 ca6f4bb4bccd3c49f733a5ab8486d8e86e3fadc71cc2bd4ff1691b159a33ccb8.
- Human visual review of all six existing overlays: each shows an indoor ice rink and figure skater, not a disc-golf throw. Frames 3, 5 and 6 are partly clipped at the left edge. Red Vision and green COCO points show visible limb-level offsets; overlays alone do not establish each discrepancy's cause. Frame 6 has two absent predictions, consistent with its origin sentinels. No rotational disc-golf or 3D validation can be claimed from these samples.
- V3 #357 verified six image hashes, 78 rows, IDs 17389, 17534, 17679, 17824, 17969, 18114. Next coordinate errors: frame 2 right elbow 60.899px, right wrist 52.28px.
- #351/#352: flattened COCO images have numeric names, no motion key; no verified raw-trial association. No action labels assigned.

## Open / constraints
- Rotational disc-golf validation needs a representative throw dataset with verified action labels and image/trial linkage. Do not infer labels from filenames or use this figure-skating sample as a disc-golf proxy.
- Cross-player/on-course validation and numeric coaching cutoffs remain open.
- Do not redownload or rerun inference for these six frames. No redistribution, deployment or product claim.

## Artifacts
- Private SSD: /Volumes/T7 1TB - Etc/MacBridgeArtifacts/ap3d-open4-20261220/validation.json and outlier-audit-20261221/.
- Owner-only Drive visual review folder: https://drive.google.com/drive/folders/11HLSd2cLCfTEyWR7ega9nFA8SFoybzYC (six existing overlays, no source archive).
- Receipts: #349 https://github.com/oookkkaaayyy/hbnf-mac-bridge/issues/349#issuecomment-7905366110; #357 https://github.com/oookkkaaayyy/hbnf-mac-bridge/issues/357#issuecomment-7905905128; #367 https://github.com/oookkkaaayyy/hbnf-mac-bridge/issues/367#issuecomment-7907345531.
