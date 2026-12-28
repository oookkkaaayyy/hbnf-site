# Continue: throw-analysis (cart lane, mc_v3/throw_analysis)

Updated: 2026-12-24 PT. Authority: LEDGER section 1, throw-analysis/PLAN.md, throw-analysis/EXPERT_CORPUS_DIRECTION.md.

## State
- Direction (Andrew 2026-12-24, binding): knowledge comes from real expert/coach reviews with video, each observation mapped to visual evidence. TechDisc clips are practice samples only. Camera is never standardized. Public coach content is usable as foundational truth, non-commercial. No outside contact.
- Goal: the most useful on-cart form analyzer. Plan v2 in throw-analysis/PLAN.md (phases 0 to 4, leave-one-coach-out evaluation).
- Pose: corrected V3 #359 reused cached validation.json: 76/78 detected, median 13.19px, p90 32.0px, max 60.9px. Its six overlays were figure skating, so no disc-golf rotational validation exists. No 3D accuracy claim.
- AthletePose3D licence: private noncommercial validation only. Open-4 #1040 merged, no deployment.
- Corpus (Phase 0 census 2026-12-24, Drive expert-corpus/): 209 videos indexed, 203 captioned, 154 with chapters, 79 channels; 2805 tagged segments (949 with fault cues) over 16 features from 196 videos. Most material: release 125 videos, reach_back 94, run_up 94, elbow 93. Thinnest: chest_path 10, rounding 31. Keyword tagging only, unverified. 67 caption fetches failed, retry pending.

## Open / constraints
- Next: retry failed caption fetches; Phase 1 reviewed claim extraction (AI only on condensed segments, cached); Phase 2 pose grounding with AthletePose3D as private validation reference (Andrew approved 2026-12-24).
- Author contact (Waterloo abstracts, MIT-licensed disc-golf repo) is outside the no-outreach rule; not sent.
- Do not label a motion from a filename or use figure-skating images as a proxy.

## Artifacts
- throw-analysis/PLAN.md, EXPERT_CORPUS_DIRECTION.md, expert_corpus/seed_sources.json, expert_corpus/timestamped_udisc_v0.json.
- Mac Bridge tasks: expert-corpus-discover-20261224-c4, throw-foundation-audit-20261224-e1 (receipts #540, #541).
- 2026-12-28 update: corpus 305 videos indexed, 295 captioned, 124 channels. Tagger v1: 3878 segments, 821 with on-screen reference, 192 ads dropped. Claim batches 1 and 2 of 6 reviewed: 41 candidate claims with body-relative checks (Drive expert-corpus/segments/review_batches/claims_batch_*.json). Mac has 8GB RAM, ollama with no models, no numpy/opencv/mediapipe yet: local LLM review not viable, keep deterministic matcher. Next: matcher k4, batches 3 to 6 by leftover only, Phase 2 pose grounding.
