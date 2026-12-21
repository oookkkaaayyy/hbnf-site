# Continue: throw-analysis (cart lane, mc_v3/throw_analysis)

Updated: 2026-12-20 PT (2nd pass, correction). Authority: LEDGER.md section 1; source docs mc_v3/throw_analysis/VISION_ROADMAP_20261211.md, PHASE_D_THRESHOLD_SOURCING_20261211.md.

## State
- Goal: on-course, cart-mounted form analyzer. Not a garage/lab tool; TechDisc is garage/test-only.
- 2026-12-11 research reset (two docs above) stands, not superseded.
- 2026-12-20 pass 1 (read-only) surfaced 3 corrections, recorded, no code run.
- 2026-12-20 pass 2: pass 1's own next step was wrong. AthletePose3D was eliminated over a commercial-use license clause on this personal/noncommercial project (availability-vs-feasibility and hypothetical-future-use errors; see hbnf-mac-bridge/CHAT_BOOT.md rule added this session). Corrected below. No benchmark executed either pass.

## Proven vs open
- Proven: research foundation; native Apple pose extraction; video/TechDisc pairing (reviewed clips); artifact transfer/caching; interval-aware release analysis; reference-integrity safeguards.
- Not validated: landmark accuracy; thresholds; cross-player generalization; on-course capture; reference approval; full coaching experience; no benchmark has run yet.

## Open
1. Must generalize across league players, not just Andrew.
2. Validation dataset (corrected): AthletePose3D is priority candidate - recheck its license against actual personal/noncommercial use, not assumed commercial terms. SportsPose (academic-affiliation license) and AthleticsPose (noncommercial license) are secondary, not eliminated - check real permitted use first. A CC BY 4.0 tennis-pose dataset (Wang et al. 2024, 2D only, not disc-golf-specific) is fallback only.
3. The 7 existing thresholds have no defensible universal cutoff (Phase D audit); exploratory, not coaching fact.
4. Open, nothing executed: validate Apple Vision vs an independent benchmark (order: AthletePose3D -> SportsPose/AthleticsPose -> tennis fallback, each gated on real license check). Fails -> compare an established alternative, not a bespoke one. Camera-visibility limit -> fix geometry, not the model.

## Constraints
No invented thresholds as fact. No new coaching feature before Open-4 resolves. No garage TechDisc as on-course ground truth. Do not eliminate a dataset/tool for a restriction without checking it against actual intended use first.

## Next step
Verify AthletePose3D's license against actual noncommercial use; if clear, run the benchmark. If blocked, apply the same check to SportsPose/AthleticsPose before the tennis fallback. Read this file plus the two source docs before any new pass.
