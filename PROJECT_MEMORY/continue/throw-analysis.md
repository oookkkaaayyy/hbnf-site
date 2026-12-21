# Continue: throw-analysis (cart lane, mc_v3/throw_analysis)

Updated: 2026-12-20 PT. Authority: PROJECT_MEMORY/LEDGER.md section 1 (HBNF > Open > Throw Analysis); source docs mc_v3/throw_analysis/VISION_ROADMAP_20261211.md and PHASE_D_THRESHOLD_SOURCING_20261211.md.

## State
- Goal: on-course, cart-mounted form analyzer (open app, position cart/camera, record, see research-grounded form feedback). Not a garage/lab calibration tool; TechDisc is garage/test-only.
- 2026-12-11: Andrew rejected the prior build as shallow/under-expert; required real biomechanics/coaching research before any new build. VISION_ROADMAP_20261211.md and PHASE_D_THRESHOLD_SOURCING_20261211.md are that research-grounded reset, done, not yet superseded.
- 2026-12-20 read-only pass (this entry) re-verified the above is current and surfaced three corrections to direction (see Open 1-3 below). No code, build, deploy or Mac task was run in this pass.

## Proven vs open (2026-12-20 pass)
- Proven: disc golf-specific research foundation; native Apple pose extraction operational; video/TechDisc record pairing (reviewed clips); private artifact transfer/caching; interval-aware release analysis (built/tested); reference-integrity safeguards (built/tested).
- Not validated: landmark accuracy; numeric coaching thresholds (no defensible universal cutoff per audit); generalization across league players; on-course capture protocol; personal reference approval (pending); complete coaching experience (not accepted).

## Open
1. System must generalize across league players, not just Andrew; account-history dataset includes other players by design, so his mechanics cannot be the implicit baseline.
2. AthletePose3D identified as a candidate external validation dataset (synchronized video + reference joint positions, rotational throwing movements) — stronger validation path than repeated AI-vs-Apple-Vision self-comparison. License/availability not yet verified.
3. The 7 existing mechanical-check thresholds have no defensible universal numeric cutoff (per the Phase D audit). Do not present them as authoritative coaching values; they remain exploratory.
4. Decision pending (not yet made by Andrew): validate Apple Vision pose output against an independently labeled benchmark (AthletePose3D if licensing clears) before building further coaching features. If validation fails, compare an established alternative against the same evidence. If the limitation is camera visibility rather than model performance, address capture geometry instead of the model.

## Constraints
- No invented/placeholder numeric thresholds presented as coaching fact. No new coaching-feature build before the validation decision above is resolved. No garage TechDisc data presented as on-course ground truth.

## Next step
Resolve the validation decision in Open-4 (owner input or AthletePose3D licensing check), then proceed accordingly. Read this file plus VISION_ROADMAP_20261211.md and PHASE_D_THRESHOLD_SOURCING_20261211.md before any new Throw Analysis pass.
