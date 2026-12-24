# Throw analysis: binding direction (set 2026-12-24 by Andrew)

Read this before any throw-analysis work. It supersedes any plan that builds knowledge from scratch.

## Structure
1. **Source of knowledge = real expert/coach reviews with corresponding video.** Coach analyses that show real throws and give feedback tied to timestamps (for example "rounding", "weight falls over plant foot") are the knowledge base. The tool learns each expert observation and maps it to the visual evidence in the matching video.
2. **TechDisc clips = samples.** The ~1,026 harvested TechDisc clips are practice material. The tool applies what it learned from experts to them. They are not the source of knowledge.
3. **Camera is never standardized** (garage or course). Design for varied angle, distance, frame rate and lighting. The tool must not depend on a fixed camera.
4. **Every action must advance this structure.** No drift toward generic or scratch-built knowledge bases.

## Working rules
- Expert corpus first: source, licence/terms and timestamps recorded for every item.
- Mac Bridge (V3 tasks) or other local scripts for bulk processing, to conserve cloud usage.
- Storage: Google Drive by default; T7 for necessarily local working files; internal drive only where it genuinely must be installed.
- Player data: private by default; nothing published to a profile without Andrew's approval.

## Status
- Expert corpus build: starting (discovery of coach analyses that use TechDisc or comparable throw video).
- TechDisc harvest: running on the Mac (samples only).
