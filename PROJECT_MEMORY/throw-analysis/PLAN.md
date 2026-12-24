# Throw Analysis Plan v2 (2026-12-24)

Lane: cart. Code: `mc_v3/throw_analysis` (existing). State: `continue/throw-analysis.md`. Binding direction: `EXPERT_CORPUS_DIRECTION.md`. This plan replaces plan v1 and extends the existing lane. It does not start a new project.

## 1. Goal
The most useful possible on-cart form analyzer: a player records a throw from whatever camera position the cart gives, and gets a few ranked, plain-language cues. Every cue is traceable to the expert sources that taught it and to the measurements taken from the player's own video.

## 2. Method (why this design)
Established practice for building expert systems from published expertise is knowledge elicitation with provenance: capture each expert claim as a structured record, keep its source, calibrate it against evidence, and keep conflicts visible. We apply it to video:

1. Source registry. Every expert video or article gets a record: creator, URL, date, throw type, terms note, status.
2. Harvest (local scripts, no AI). Captions, chapter markers and metadata are pulled by `yt-dlp` on the Mac. Derived data goes to Drive. Video files are used only to extract pose and are deleted after; nothing is re-hosted.
3. Claim extraction. A controlled vocabulary (Section 3) is matched against caption text by deterministic rules to find candidate segments. AI reads only those short candidate segments, in batches, and results are cached by content hash, so each segment is read once. Every AI batch is logged with its size.
4. Visual grounding. For each claim's time window, the lane's existing pose extractor (cached, see `native/cached_extract.py`) measures the named feature on the frames the expert is showing. Camera viewpoint is estimated per clip.
5. Knowledge base. Each record: feature, verdict (fault, good, cue), source, time window, measured values, viewpoint, confidence. Disagreements between experts are stored side by side and flagged, not averaged.
6. Calibration. Thresholds come from the distribution of measured values over expert-labelled examples (faults vs good form), not from invented numbers. This also gives the lane the numeric coaching cutoffs it lists as open.
7. Analyzer. On-cart video goes through pose, features and view gating. Rules fire only when the view can support them, otherwise the tool says what it cannot judge and why.
8. Practice. Andrew's TechDisc clips are run through the analyzer to exercise it and to check that measurements move in the expected direction against TechDisc metrics. They are not a source of knowledge.

## 3. Feature vocabulary (draft v0, extended by the corpus)
Drawn from sources already collected: reach-back path and rounding; plant-foot timing and angle; x-step size and rear-foot angle; hips closed until plant; shoulder-hip separation (lag); weight transfer and door-hinging; disc path along the chest (power pocket); elbow position; release point and nose angle; wrist and supination; follow-through; forehand grip and wrist action. Each term gets a definition, a measurable proxy and the views it needs.

## 4. Measurement limits (stated, not hidden)
- Single-camera 2D pose cannot measure depth-direction angles reliably. Each feature lists the views that support it; others return "unknown from this view".
- Lane constraints stay: no 3D accuracy claim, no figure-skating or filename shortcuts, AthletePose3D only for private non-commercial validation.
- Camera is never standardized. Features are body-relative (joint angles, ratios, timing between events), checked across viewpoints, with pose confidence gating.

## 5. Evaluation
- Hold out whole sources: leave-one-coach-out. A claim learned from one coach is tested on others.
- Agreement of tool verdicts with expert verdicts, reported per feature, with precision and recall. Features that fail are switched off.
- Pose quality is checked on hand-reviewed frames, building on the corrected result (76 of 78 frames detected, median error about 13 px).
- Viewpoint robustness: the same throw seen from several views should give the same main call, or a low-confidence flag.
- Targets are set after the Phase 0 census gives real counts, then recorded in DECISIONS before use. No thresholds are fixed before data exists.

## 6. Phases and exit tests
- Phase 0, census. Harvest captions and metadata for candidate videos; count throwers, throws, features and sources; fix targets. Exit: census report in Drive, targets recorded.
- Phase 1, extraction. Deterministic tagging plus cached AI review of candidate segments. Exit: claim records for the top features, with a spot check of a random sample.
- Phase 2, grounding. Pose measurements on the labelled windows; viewpoint estimate. Exit: calibrated thresholds with distributions.
- Phase 3, analyzer. Rules engine and cue wording from the sources. Exit: leave-one-coach-out results per feature.
- Phase 4, practice and cart. Run on TechDisc clips, then on-cart footage. Exit: robustness test across views.
- Ongoing. Add sources in batches; version the knowledge base; re-run held-out tests before any release.

## 7. Integration with the backend
- Records: LEDGER (cart), DECISIONS, SESSION_LOG, INVENTORY, `continue/throw-analysis.md`, one line in TOOLS.md per reusable script.
- Compute: Mac Bridge tasks. AI is used only on condensed candidates.
- Storage: Drive `MacBridgeArtifacts/expert-corpus/`. T7 only as a short-lived staging step with verified upload, then delete.
- Rules: no cost, no external messages, nothing published to a player profile without approval. Non-commercial intent is recorded in DECISIONS.

## 8. Risks
- Caption quality varies (auto captions miss terms). Mitigation: chapter markers, manual review of sampled segments.
- Coaches show faults without naming them, or name them off-screen. Mitigation: only windows where claim and visual both occur are kept.
- Download friction (rate limits, blocked videos). Mitigation: paced requests, per-video status, resumable runs.
- Over-trusting a single expert on a contested point. Mitigation: conflicts stay flagged until reconciled from data.
