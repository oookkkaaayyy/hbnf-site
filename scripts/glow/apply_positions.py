#!/usr/bin/env python3
"""Point numbered baskets in studio_geo.json at the ACTIVE UDisc target positions.
Input: data/glow/geometry/udisc_positions.json (UDisc Map Manager: tees, targets, active flags),
PROJECT_MEMORY/course_geometry/points_partial.csv (elevation). Modifies data/glow/stats/studio_geo.json
in place: node entries for every tee and target, numbered baskets -> active node (length and prediction
recomputed), 'active' and 'alts' maps. Idempotent. Deletes nothing."""
import json, math, re, csv, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
GP = os.path.join(ROOT, "data/glow/stats/studio_geo.json")
g = json.load(open(GP))
pos = json.load(open(os.path.join(ROOT, "data/glow/geometry/udisc_positions.json")))
elev = {}
for r in csv.DictReader(open(os.path.join(ROOT, "PROJECT_MEMORY/course_geometry/points_partial.csv"))):
    try:
        elev[(r["feature_id"], r["point_id"])] = round(float(r["elevation_m"]), 1)
    except (KeyError, ValueError):
        pass
act, alts = {}, {}
for h in pos["holes"]:
    for t in h["targets"] + h["tees"]:
        k = "%s|%s" % (h["udisc"], t["id"])
        if k not in g["nodes"]:
            g["nodes"][k] = [t["lat"], t["lon"], elev.get((h["udisc"], t["id"]), 0), 0]
    for t in h["targets"]:
        k = "%s|%s" % (h["udisc"], t["id"])
        if t["active"]:
            act[h["n"]] = k
        else:
            alts.setdefault(str(h["n"]), []).append(k)
def m(a, b):
    p1, p2 = math.radians(a[0]), math.radians(b[0]); dl = math.radians(b[1] - a[1]); dp = p2 - p1
    q = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * 6371000 * math.asin(math.sqrt(q))
md = g["meta"]["model"]
for k, v in g["holes"].items():
    mm = re.match(r"H:.+>(\d+)$", k)
    if not mm:
        continue
    n = int(mm.group(1))
    if n in act and (v["b"] != act[n] or v.get("bf") != "v"):
        v["b"] = act[n]; v["bf"] = "v"
        d = m(g["nodes"][v["p"]], g["nodes"][v["b"]]); v["d"] = round(d, 1)
        v["pred"] = round(md["c0"] + md["per100m"] * d / 100 + (md["par4"] if v["par"] >= 4 else 0), 2)
g["active"] = {str(n): k for n, k in act.items()}; g["alts"] = alts
g["meta"]["positions"] = "basket nodes for numbered baskets are the currently active UDisc target positions (read %s); alts lists inactive positions" % pos.get("read_at")
json.dump(g, open(GP, "w"), separators=(",", ":"))
print("positions applied: %d nodes" % len(g["nodes"]))
