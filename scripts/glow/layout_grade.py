#!/usr/bin/env python3
"""Grade layouts in context from hole stats. Pure function of hole_encyclopedia.json (+ geometry when present).
CLI: layout_grade.py                      grade every scored historical layout -> data/glow/stats/layout_grades.json
     layout_grade.py CANDIDATE.json       candidate = {"holes": ["12 main to 5 (par 4)", ...18 items]} or hole_id list
"""
import json, statistics, sys
from pathlib import Path
R = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).parent))
from hole_ids import parse_hole
MIN_N = 4

def load():
    return json.load(open(R / "data/glow/stats/hole_encyclopedia.json"))

def grade(hole_texts, enc, label=None):
    by_id = {h["hole_id"]: h for h in enc["holes"]}
    rows = []
    for i, t in enumerate(hole_texts, 1):
        p = parse_hole(t) if not t.startswith("H:") else {"hole_id": t, "par": None}
        h = by_id.get(p["hole_id"]); st = (h or {}).get("stats") or {}
        par = p["par"] if p["par"] else ((h or {}).get("par") or 3)
        n = st.get("team_holes") or 0
        known = n >= MIN_N
        exp = st["avg_strokes"] if known else par - 0.5
        rows.append({"layout_hole": i, "hole_id": p["hole_id"], "par": par, "n": n, "tested": known,
                     "exp_strokes": round(exp, 3), "exp_rel_par": round(exp - par, 3),
                     "birdie_pct": st.get("birdie_pct") if known else None,
                     "bogey_plus_pct": round(st.get("bogey_pct", 0) + st.get("double_plus_pct", 0), 1) if known else None,
                     "safety": (h or {}).get("safety", {}).get("state", "unknown"),
                     "distance_ft": (h or {}).get("distance_ft")})
    rel = [r["exp_rel_par"] for r in rows]
    half = lambda a: round(sum(a), 2)
    dists = [r["distance_ft"] for r in rows if r["distance_ft"] is not None]
    out = {
        "label": label, "holes": len(rows), "par_total": sum(r["par"] for r in rows),
        "exp_team_score": round(sum(r["exp_strokes"] for r in rows), 1),
        "exp_rel_par": round(sum(rel), 2),
        "birdie_chances": round(sum((r["birdie_pct"] or 0) / 100 for r in rows), 2),
        "difficulty_balance": {"sd_rel_par": round(statistics.pstdev(rel), 3), "front9_rel": half(rel[:9]), "back9_rel": half(rel[9:]),
                               "hard_holes": sum(1 for r in rows if r["bogey_plus_pct"] is not None and r["bogey_plus_pct"] >= 15)},
        "pace": {"strokes": round(sum(r["exp_strokes"] for r in rows), 1), "par4_plus": sum(1 for r in rows if r["par"] >= 4),
                 "walk_ft_known": round(sum(dists)) if dists else None, "walk_ft_coverage": f"{len(dists)}/{len(rows)}"},
        "safety": {"flagged": [r["layout_hole"] for r in rows if r["safety"] not in ("unknown", "ok", "clear")],
                   "unknown": sum(1 for r in rows if r["safety"] == "unknown")},
        "untested_holes": [r["layout_hole"] for r in rows if not r["tested"]],
        "hole_rows": rows}
    return out

def main():
    enc = load()
    if len(sys.argv) > 1:
        c = json.load(open(sys.argv[1])); texts = c["holes"] if isinstance(c, dict) else c
        print(json.dumps(grade(texts, enc, "candidate"), indent=1)); return
    L = json.load(open(R / "data/glow/stats/layouts.json"))["layouts"]
    res = {d: grade(l["holes"], enc, l["name"]) for d, l in L.items() if enc["layouts"][d]["scored"]}
    for k in ("exp_rel_par", "birdie_chances", "exp_team_score"):
        vals = sorted(r[k] for r in res.values())
        for r in res.values():
            r.setdefault("percentile", {})[k] = round(100 * sum(v <= r[k] for v in vals) / len(vals))
    json.dump({"schema_version": 1, "min_team_holes_for_stats": MIN_N, "layouts": res}, open(R / "data/glow/stats/layout_grades.json", "w"), indent=1)
    print("graded", len(res))

if __name__ == "__main__":
    main()
