# Continue: throw-analysis (cart lane, mc_v3/throw_analysis)

Updated: 2026-12-20 PT. Authority: LEDGER.md section 1 (HBNF > Open > Throw Analysis); source docs mc_v3/throw_analysis/VISION_ROADMAP_20261211.md, PHASE_D_THRESHOLD_SOURCING_20261211.md.

## State
- Goal: on-course, cart-mounted form analyzer (record, then research-grounded form feedback). Not a garage/lab tool; TechDisc is garage/test-only.
- 2026-12-11: Andrew rejected the prior build as shallow; required real biomechanics research first. The two docs above are that reset, done, not superseded.
- 2026-12-20 read-only pass re-verified the reset is current and surfaced 3 corrections (Open 1-3). No code/build/deploy/Mac task run.

## Proven vs open
- Proven: research foundation; native Apple pose extraction; video/TechDisc pairing (reviewed clips); artifact transfer/caching; interval-aware release analysis; reference-integrity safeguards.
- Not validated: landmark accuracy; numeric thresholds; cross-player generalization; on-course capture protocol; personal reference approval; full coaching experience.

## Open
1. Must generalize across league players, not just Andrew.
2. AthletePose3D identified as a candidate external validation dataset (synced video + reference joints); license/availability unverified. Stronger than more AI-vs-Apple-Vision self-comparison.
3. The 7 existing thresholds have no defensible universal cutoff (Phase D audit); exploratory only, not coaching fact.
4. Pending decision: validate Apple Vision pose vs an independent benchmark (AthletePose3D if clear) before new coaching features. Fails -> compare an established alternative. Camera-visibility limitation -> fix capture geometry, not the model.

## Constraints
No invented thresholds as fact. No new coaching feature before Open-4 resolves. No garage TechDisc data as on-course ground truth.

## Next step
Resolve Open-4, then proceed. Read this file plus the two source docs before any new pass.
