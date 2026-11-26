# Glow data contract (schema v1)

Owners: Claude owns data/glow/stats and holes/. ChatGPT/Codex owns data/glow/geometry and PROJECT_MEMORY/course_geometry. Neither edits the other's files. Handoff by PR or issue only. Changes to this file need a PR reviewed by both sides.

## IDs
- position_id: `pad:<variant>-<n>` (variant main|short|short-mod), `pad:parking-lot`, `pad:path-by-16`, `pad:path-by-stairs`, `pad:parking-near-practice-2`, `pad:parking-near-pad-<n>`, `pad:sidewalk-by-memorial-basket`, `pad:sidewalk-by-16-basket`, `pad:near-pad-<n>`, `pad:near-basket-<n>`, `bsk:<n>`, `bsk:14-tall`, `bsk:practice-<1..4>` (1 shop, 2 tall, 3 long CTP, 4 memorial), `bsk:tree-above-9-pad`.
- hole_id: `H:<pad id without prefix>><basket id without prefix>`, for example `H:main-12>5`. Identity is the pad to basket pairing only. Par, star markers and layout position are occurrence attributes.
- Authoritative list: positions[] in data/glow/stats/hole_encyclopedia.json (produced by scripts/glow/build_hole_stats.py). Geometry must reuse these ids and add `udisc_ref` (UDisc point id) and coordinates in data/glow/geometry/positions.json. New positions get new ids by the same grammar; ids are never reused or renamed.
- Occurrence key: event_date + layout_hole (index 1..18 in the guide). Physical numbers (as written by the owner) live in the pad and basket ids.

## Files
- data/glow/stats/layouts.json: guide transcriptions per event_date (Claude).
- data/glow/stats/scores.json: per-team per-hole strokes for scored Safari rounds (Claude; regenerated after each Glow round).
- data/glow/stats/hole_encyclopedia.json and hole_log_public.json: derived (Claude).
- data/glow/geometry/positions.json, data/glow/geometry/layouts/<event_date>.json: Codex. layouts validate against PROJECT_MEMORY/course_geometry/layout_record.schema.json; pad_id and basket_id must equal position_ids above; layout_hole equals the encyclopedia occurrence layout_hole.
- Geometry fields Claude reads: distance_ft, elevation_change_m, walk_time_s from previous hole, safety state and crossfire pairs per hole_id. Stats fields Codex reads: stats.* per hole_id (avg_strokes, avg_rel_par, birdie_pct, bogey_pct, sd, difficulty_rank, vs_team_avg).
- Deprecated: data/glow/stats/hole_log.json (round-position form, superseded by hole_encyclopedia.json).

## Rules
- Safari rounds only. Skins rounds and the standard Main layout (2026-11-10, UDisc 14840) are excluded from hole stats.
- Par is 3 unless the guide marks par 4. When the guide par total disagrees with the UDisc total par for the round, par 4 holes of that round are flagged par_state=guide_round_total_mismatch.
- Scores are two-player team scores; per-player figures are team-based.
- No automated step deletes data. Aggregates are rebuilt from inputs.

## Per-player data and round intake (2026-11-26)
- data/glow/stats/player_rounds.json and player_summary.json (private, never mirrored to the public site): each player's per-hole record for every round, equal to the team score and par; partner named; name_review lists names that share a first name and may be one person (merge only on owner confirmation).
- scripts/glow/ingest_round.py adds newly synced rounds from league_state udiscSync rows (read-only, adds only, reports differences, skips excluded weeks) and stores hole_pars from the layout guide when they match the UDisc total. Workflow glow-ingest.yml runs it weekly then refresh.py and opens a PR.
