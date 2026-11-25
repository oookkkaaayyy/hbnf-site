#!/usr/bin/env python3
"""CI-free Glow geometry and stats reference validator; standard library only."""
import json
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GEOM = ROOT / "data" / "glow" / "geometry"
STATS = ROOT / "data" / "glow" / "stats"
errors = []

def load(path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception as exc:
        errors.append(f"{path}: invalid JSON: {exc}")
        return None

positions_doc = load(GEOM / "positions.json")
if positions_doc and positions_doc.get("schema_version") != 2:
    errors.append("positions.json: schema_version must be 2")
positions = (positions_doc or {}).get("positions", [])
ids = {}
allowed_variants = {"main", "short", "short-mod", "long", "glo", "practice", "hanging", "path", "near", "parking", "sidewalk", None}
for position in positions:
    pid = position.get("position_id")
    if not pid:
        errors.append("position record missing position_id")
        continue
    if pid in ids:
        errors.append(f"duplicate position_id: {pid}")
    ids[pid] = position
    lat, lon = position.get("latitude"), position.get("longitude")
    if (lat is None) != (lon is None):
        errors.append(f"{pid}: latitude/longitude must both be set or both null")
    if lat is not None and not (-90 <= lat <= 90 and -180 <= lon <= 180):
        errors.append(f"{pid}: coordinate out of bounds")
    if (position.get("variant") or "").lower() not in {v or "" for v in allowed_variants}:
        errors.append(f"{pid}: invalid variant")

layout_by_key = {}
for path in sorted((GEOM / "layouts").glob("*.json")):
    doc = load(path)
    if not doc:
        continue
    if doc.get("schema_version") != 2:
        errors.append(f"{path}: schema_version must be 2")
    event_date = doc.get("event_date")
    if not isinstance(event_date, str) or not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", event_date):
        errors.append(f"{path}: event_date must use YYYY-MM-DD")
    else:
        try:
            date.fromisoformat(event_date)
        except ValueError:
            errors.append(f"{path}: event_date is not a valid calendar date")
    if path.stem != event_date:
        errors.append(f"{path}: filename must equal event_date")
    seen = set()
    for hole in doc.get("holes", []):
        number = hole.get("layout_hole")
        key = (event_date, number)
        if number in seen:
            errors.append(f"{path}: duplicate layout_hole {number}")
        seen.add(number)
        layout_by_key[key] = hole
        if "hole" in hole or "hole_number" in hole:
            errors.append(f"{path}: use layout_hole and physical_* fields, never a bare hole number")
        if "physical_pad_number" not in hole or "physical_basket_number" not in hole:
            errors.append(f"{path} layout_hole {number}: physical_* fields required")
        for field in ("pad_position_id", "basket_position_id"):
            if hole.get(field) not in ids:
                errors.append(f"{path} layout_hole {number}: unresolved {field} {hole.get(field)!r}")
        if hole.get("pairing_state") not in {"confirmed", "unverified", "rejected"}:
            errors.append(f"{path} layout_hole {number}: invalid pairing_state")
    if seen and seen != set(range(1, max(seen) + 1)):
        errors.append(f"{path}: layout_hole sequence has gaps")

stats_files = sorted(STATS.rglob("*.json")) if STATS.exists() else []
stats_records = 0
for path in stats_files:
    doc = load(path)
    if not doc:
        continue
    if "records" not in doc:
        continue
    if doc.get("schema_version") != 1:
        errors.append(f"{path}: stats schema_version must be 1")
    for record in doc.get("records", []):
        stats_records += 1
        event_date, number = record.get("event_date"), record.get("layout_hole")
        key = (event_date, number)
        geometry_hole = layout_by_key.get(key)
        if geometry_hole is None:
            errors.append(f"{path}: stats key {key} has no geometry layout record")
            continue
        for field in ("pad_position_id", "basket_position_id"):
            pid = record.get(field)
            if pid not in ids:
                errors.append(f"{path}: stats key {key} has unknown {field} {pid!r}")
            elif pid != geometry_hole.get(field):
                errors.append(f"{path}: stats key {key} {field} disagrees with geometry")

if errors:
    print("\n".join("ERROR: " + error for error in errors))
    sys.exit(1)
print(f"PASS: {len(ids)} unique geometry position IDs; {len(layout_by_key)} layout-hole keys.")
if stats_files:
    print(f"PASS: {stats_records} stats records resolve by event_date + layout_hole and pad/basket IDs.")
else:
    print("NO_STATS_FILES: no Claude-owned stats records exist yet; geometry validation completed.")
