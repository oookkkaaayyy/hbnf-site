# Continue: throw-analysis (cart lane, mc_v3/throw_analysis)

Updated: 2026-12-21 PT. Authority: LEDGER section 1, VISION_ROADMAP_20261211.md, PHASE_D_THRESHOLD_SOURCING_20261211.md.

## State
- Goal: reliable cart-mounted on-course analysis. TechDisc is garage-only; no coaching cutoff or personal reference approved.
- AthletePose3D license checked for actual use: private noncommercial scientific validation only, no product use or redistribution. Open-4 #1040 merged, no deployment.
- Corrected V3 #359 reused cached validation.json without download/inference: 76/78 detected (97.44% coverage); conditional error over 76: mean 16.3858px, median 13.1855px, nearest-rank p90 32.004px, max 60.899px. Frame 6 nose/left wrist are missing (confidence 0, pred (0,0)), not coordinate errors. Receipt: https://github.com/oookkkaaayyy/hbnf-mac-bridge/issues/359#issuecomment-7906514528.
- Visually reviewed all six #357 overlays from owner-only Drive copies: indoor ice rink and figure skater, not disc golf; frames 3/5/6 partly clipped at left. Red Vision and green COCO points show visible limb offsets, but overlays do not establish each cause. Drive folder: https://drive.google.com/drive/folders/11HLSd2cLCfTEyWR7ega9nFA8SFoybzYC; copy receipt #367.
- #351/#352 verified numeric COCO names with no action/trial key or raw-trial association. A primary-source search found: (a) 2026 University of Waterloo research abstracts describe nine disc-golf backhand participants but offer no data link; (b) an open MIT-licensed repo describes one participant and ~60 throws, but its tree contains videos, code and report, not raw marker/pose ground truth. Neither currently supplies usable frame-level labels for validating video pose estimates. Sources: https://uwaterloo.ca/biomedical-engineering/events/biomedical-engineering-research-day-2026 ; https://github.com/AndreasBjortoft/disc-golf-throw-prediction.
- No rotational disc-golf validation is yet proven. Do not label a motion based on filename, use figure-skating images as a disc-golf proxy, or claim 3D accuracy.

## Open / constraints
- Obtain verified frame-to-motion ground truth access before benchmarking rotational disc-golf pose. Author contact requires owner authorization; no message sent.
- Cross-player/on-course validation and numeric coaching cutoffs remain open. No dataset download, inference, redistribution, deployment or product claim.

## Artifacts
- Private SSD validation.json and six overlay source files remain unchanged.
- V3 #359 corrected metrics; #352 association audit; #367 visual copy receipt.

- test-only: dataset X eliminated, off-limits.
