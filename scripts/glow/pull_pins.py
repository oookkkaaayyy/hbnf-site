#!/usr/bin/env python3
"""Pull owner-placed pins from the Studio table into PROJECT_MEMORY/course_geometry.
point pins -> owner_pins.json {id: [lat, lon]} (read by build_studio_geo.py)
marks (tree/ob/overlap/note) -> course_marks.json
Never deletes existing entries."""
import json, os, urllib.request
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(ROOT, "PROJECT_MEMORY", "course_geometry")
URL = "https://phcpbvuqibyarpfrftgx.supabase.co/rest/v1/hbnf_studio_pins?select=id,kind,lat,lon,updated_at"
KEY = "sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC"
req = urllib.request.Request(URL, headers={"apikey": KEY})
rows = json.load(urllib.request.urlopen(req, timeout=30))
def load(n, d):
    p = os.path.join(D, n)
    return json.load(open(p)) if os.path.exists(p) else d
pins = load("owner_pins.json", {}); marks = load("course_marks.json", [])
seen = {m["id"] for m in marks}
for r in rows:
    if r["kind"] == "point":
        pins[r["id"]] = [r["lat"], r["lon"]]
    elif r["id"] not in seen:
        marks.append({k: r[k] for k in ("id", "kind", "lat", "lon")})
json.dump(pins, open(os.path.join(D, "owner_pins.json"), "w"), indent=1, sort_keys=True)
json.dump(marks, open(os.path.join(D, "course_marks.json"), "w"), indent=1)
print("pins", len(pins), "marks", len(marks))
