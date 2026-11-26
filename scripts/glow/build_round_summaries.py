#!/usr/bin/env python3
"""Per-round team results for the Layout Builder history view. Aggregates only (no player names).
Input: data/glow/stats/scores.json. Output: data/glow/stats/round_summaries.json"""
import json, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
D = os.path.join(ROOT, "data", "glow", "stats")
s = json.load(open(os.path.join(D, "scores.json")))
enc = {}
try:
    for h in json.load(open(os.path.join(D, "hole_encyclopedia.json")))["holes"]:
        for o in h["occurrences"]:
            if o.get("par"):
                enc.setdefault(o["event_date"], {})[o["layout_hole"]] = o["par"]
except OSError:
    pass
lay = {}
try:
    lay = json.load(open(os.path.join(D, "layouts.json")))["layouts"]
except OSError:
    pass
out = {}
for date, r in sorted(s["rounds"].items()):
    pars = r.get("udisc_hole_pars") or []
    if not pars and len(enc.get(date, {})) == 18:
        pars = [enc[date][i] for i in sorted(enc[date])]
    tot = []
    bird = []
    for t in r.get("teams", []):
        h = t.get("holes") or []
        if len(h) != len(pars) or not pars:
            continue
        tot.append(sum(h) - sum(pars))
        bird.append(sum(1 for a, b in zip(h, pars) if a < b))
    if not tot:
        continue
    out[date] = {"name": r.get("udisc_layout_name") or (lay.get(date) or {}).get("name"), "par": sum(pars) if pars else r.get("udisc_total_par"), "teams": len(tot),
                 "avg_rel": round(sum(tot) / len(tot), 2), "best_rel": min(tot), "birdies": round(sum(bird) / len(bird), 1)}
json.dump({"schema_version": 1, "unit": "two-player team strokes", "rounds": out}, open(os.path.join(D, "round_summaries.json"), "w"), indent=1)
print("rounds", len(out))
