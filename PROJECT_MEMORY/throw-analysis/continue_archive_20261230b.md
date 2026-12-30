# Throw analysis continuation
Updated: 2026-12-30 PT. Authority: LEDGER section 1, throw-analysis/PLAN_v5.md (Drive expert-corpus/THROW_PLAN_v5_grounded.md), DECISIONS 2026-12-24 and 2026-12-30. Older continue text: throw-analysis/continue_archive_20261230.md.

## State
- Goal (Andrew): form analyzer built from expert/coach videos, each observation mapped to visual evidence; TechDisc clips are practice samples only; any camera placement, distance and daytime lighting; night is out of scope; free, no outside parties.
- Done: 305 coach videos indexed, 3878 segments, 46 candidate claims (C001 to C046). MediaPipe PoseLandmarker (Tasks API, 33 landmarks, heels) proven on coach and TechDisc clips; Apple Vision extractor rejected (no heels, 20 s limit).
- First measuring pass (33 side-view throws, 9 coaches): head position C034 steady; elbow C014 measurement still wrong; C001 timing low data.
- Running on the Mac: unattended corpus scan (launchd com.hbnf.pipeline, approved by Andrew 2026-12-29), 197 videos were wrongly skipped and are being rescanned (first 90 min of each video, retries over hours). Status: Drive expert-corpus/pipeline_status.json, failures: pipeline_failed.json.

## Artifacts
- Drive MacBridgeArtifacts/expert-corpus/: segments/, claims/, scan/, scan_lm/, hi_lm/, hi_done/, analysis/ (rules_v1.json, events_v1.json, stage345_report.json), pipeline_status.json, THROW_PLAN_v5_grounded.md.
- Mac Bridge tasks throw-*.sh and expert-corpus-*.sh in oookkkaaayyy/hbnf-mac-bridge; worker and stages in Mac ~/hbnf-tools (state in ~/hbnf-tools/state).

## Constraints
- Nothing lives only in chat. No new cost, no outside contact, no vendor contact. Player data private by default; nothing published to a profile without approval. AthletePose3D private use only.
- Native iPad app needs a paid Apple account or 7-day signing: default is a web app unless ThrowCaptureApp already runs on the iPad.

## Next step
P0 device facts (Drive analysis/P0_facts_e1.txt), then fault-vs-good measurement per claim, coach-agreement gate, view and shot gates, device pipeline with Mac-vs-device parity test, field test. A rule ships only with at least 15 throws per group, 3 coaches and AUC 0.75 (proposed thresholds, not yet approved by Andrew).
