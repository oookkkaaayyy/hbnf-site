# Continue: throw-analysis (cart lane, mc_v3/throw_analysis)

Updated: 2026-12-20 PT. Authority: LEDGER.md section 1, VISION_ROADMAP_20261211.md, PHASE_D_THRESHOLD_SOURCING_20261211.md.

## State
- Goal: reliable cart-mounted on-course form analysis across league players. TechDisc is garage/test-only.
- Andrew rejected shallow approach on 2026-12-11; biomechanics research reset stands. CHAT_BOOT.md rule 2a: avoid premature exclusion; checked the license and actual use instead of rejecting datasets for installation friction or hypothetical commercial futures.
- AthletePose3D actual license: **noncommercial scientific research only**; actual use checked: permitted scope here is private scientific method-validation, not data redistribution or product embedding. Publisher Drive quota blocked direct reads (#343-#345). Owner-only private Drive copy verified and downloaded to SSD via isolated gdown 7.0.0 (#348-#349); original SHA-256 matched.
- **Independent 2D benchmark #349 verified:** existing native Apple Vision on 6 AP3D COCO-labeled images, 78 landmarks, median 13.33px, mean 31.30px, p90 33.21px, maximum 634.51px. Confidence >=0.8: 28 mean 12.74px. Confidence <0.5: 12 mean 117.41px. All six action labels **unclassified**; no rotational throw or 3D validation claim. Overlays and full per-joint report private on SSD. #351/#352 proved flattened 2D COCO image filenames are numeric and lack action labels. Rotational action classification requires independent raw trial mapping; do not claim this pilot tested rotational throwing.

## Proven vs open
- Proven: biomechanics research foundation; native pose extraction, garage pairing, event intervals, private cache and reference integrity; licensed source access, hash-verified archive and independent six-image 2D landmark pilot (#349).
- Open: rotational throw sampling and large-error overlay review; visibility vs intrinsic model accuracy; on-course capture, multi-player validation, numerical coaching thresholds, personal reference approval and coaching quality.

## Open
1. Generalization across players and camera occlusion on course.
2. Rotational throwing-motion benchmark on independent AP3D labels (#351 metadata audit).
3. Seven numeric coaching cutoffs remain exploratory unsourced heuristics.
4. If visibility is limiting, improve capture geometry; if model accuracy, compare established alternative on same evidence.

## Constraints
No coaching feature/deploy, dataset redistribution or public footage. TechDisc not body ground truth. 2D pilot does not establish 3D or high-speed accuracy.

## Next step
Determine motion mapping from official raw dataset or metadata before rotational accuracy claims. Review extreme mismatch overlays, and compare an established model if intrinsic accuracy fails. Re-run preflight, wait for hosted PR gate before merging #1040.
