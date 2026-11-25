# Glow geometry and results contract

schema_version: 2

## Ownership and stable identity

- `data/glow/geometry/` is the canonical source for physical positions and dated layout records. Position IDs are permanent; use a UDisc point/feature ID when verified. Never renumber or recycle an ID. If the exact feature is not yet identified, use a stable `legacy:` or `unresolved:` ID and keep `identity_resolution` explicit.
- Geometry owner: Codex maintains `data/glow/geometry/`. Statistics owner: Claude maintains `data/glow/stats/`. Claude must not edit geometry; Codex must not edit stats. This is a CODEOWNERS-style ownership convention, not a GitHub CODEOWNERS file.
- A hole is identified only by `event_date + layout_hole`. Include `physical_pad_number` and `physical_basket_number` separately; never rely on a bare “hole N”. Position references use `pad_position_id` and `basket_position_id`.
- Historical guide pairings can be `confirmed` from their source document while current UDisc state, exact physical identity, safety, and measured distance remain unknown. Null is preferable to an invented value.

## Position records

`positions.json` is a JSON object with `schema_version: 2` and a `positions` array. Each record carries a permanent `position_id`, `position_type`, source label, `physical_number` (nullable), `variant` (Main, Short, Glo, Practice, Hanging, Path, or null), `latitude`, `longitude` (both nullable together), `source`, `precision`, and `identity_resolution`. UDisc source IDs and feature IDs are retained where available.

## Historical layout records

Each `layouts/YYYY-MM-DD.json` has `schema_version: 2`, matching `event_date`, source evidence, and holes with `layout_hole`, both physical number fields, position IDs, `par`, `distance_ft`, `note`, and source-backed pairing state. Unknown par and distance are null. Safety and current-state claims require separate evidence.

## Statistics contract (Claude-owned)

Stats files should use `schema_version: 1` and a `records` array. Each record is keyed by `event_date + layout_hole` and includes `pad_position_id` and `basket_position_id`, plus scoring or player-result fields. Every key and both position IDs must resolve to a geometry record and the date/hole pairing must agree with that layout. Run the standalone validator with:

```sh
python3 PROJECT_MEMORY/course_geometry/validate_glow_geometry.py
```

The validator is deliberately CI-free. No statistics files existed when this contract was added; it reports that state without treating missing stats as a validation pass. Any contract change requires a PR and a `schema_version` bump. The existing workflow files were left unchanged because this task's allowed paths exclude `.github/workflows/`; path filtering and docs-only skips need a separately scoped workflow change.
