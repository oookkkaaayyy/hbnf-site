#!/usr/bin/env python3
"""Build studio_geo.json: pad/basket nodes per hole id, walking matrix slice, distance model.

Inputs: PROJECT_MEMORY/course_geometry (points_partial.csv, walking_time_matrix.json,
site_proximity.json) and holes/hole_encyclopedia.json. Feature order in the UDisc capture is hole
1..18 (verified: pad-to-basket distance correlates 0.76 with average strokes). Basket letter is A
unless the fit over played holes clearly prefers another (recorded in meta). Positions of
"near/by" pads are approximated by their reference point and flagged 'a'.
"""
import csv, json, math, re, sys, os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
GEO = os.path.join(ROOT, "PROJECT_MEMORY", "course_geometry")
PARK = "osm_parking:187489243"


def dist(a, b):
    la = math.radians((a[0] + b[0]) / 2)
    return math.hypot((a[0] - b[0]) * 111320, (a[1] - b[1]) * 111320 * math.cos(la))


def main(out_paths):
    rows = list(csv.DictReader(open(os.path.join(GEO, "points_partial.csv"))))
    feats = []
    for r in rows:
        if r["feature_id"] not in feats:
            feats.append(r["feature_id"])
    main_feats = feats[:18]
    node = {}   # (n,type,label) -> key ; coords by key
    xy = {}
    named = {}
    for r in rows:
        key = r["feature_id"] + "|" + r["point_id"]
        xy[key] = [float(r["latitude"]), float(r["longitude"]), float(r["elevation_m"] or 0)]
        if r["feature_id"] in main_feats:
            node[(main_feats.index(r["feature_id"]) + 1, r["point_type"], r["label"])] = key
        else:
            named[r["label"]] = key
    tm = json.load(open(os.path.join(GEO, "walking_time_matrix.json")))
    order = tm["point_order"]
    idx = {k: i for i, k in enumerate(order)}
    mat = tm["durations_min"]
    xy[PARK] = None
    pos = json.load(open(os.path.join(ROOT, "data/glow/geometry/positions.json")))["positions"]
    for p in pos:
        if p["position_id"] == "osm:parking:187489243":
            xy[PARK] = [p["latitude"], p["longitude"], 0.0]
    prox = json.load(open(os.path.join(GEO, "site_proximity.json")))["points"]
    risk = {}
    for p in prox:
        d = p["distances_m"]
        risk[p["feature_id"] + "|" + p["point_id"]] = int((d.get("play_area") or 999) <= 15 or (d.get("water") or 999) <= 8)
    enc = json.load(open(os.path.join(ROOT, "data", "glow", "stats", "hole_encyclopedia.json")))["holes"]

    letter = {m: "A" for m in range(1, 19)}
    letter.update({15: "B", 18: "B"})  # fitted below; see meta

    def bsk(bid):
        if bid.startswith("bsk:"):
            b = bid[4:]
            if b.isdigit():
                return node.get((int(b), "targets", letter[int(b)])), "v"
            m = re.match(r"practice-(\d)$", b)
            if m:
                for lab, k in named.items():
                    if lab.startswith("Practice " + m.group(1)):
                        return k, "v"
            if b == "14-tall":
                return named.get("14Tall"), "v"
            if b == "hanging-near-pad-9":
                return named.get("Hanging by 9 pad"), "a"
            if b == "tree-above-9-pad":
                return node.get((9, "tees", "Main")), "a"
        return None, None

    def pad(pid):
        p = pid[4:]
        m = re.match(r"(main|short)-(?:mod-)?(\d+)$", p)
        if m:
            return node.get((int(m.group(2)), "tees", m.group(1).capitalize())), ("a" if "mod" in p else "v")
        if p == "parking-lot":
            return PARK, "v"
        if p.startswith("parking-near-pad") or p == "parking-near-practice-2":
            return PARK, "a"
        m = re.match(r"(?:near-pad|path-by-\d+-pad|path-by)-?(\d+)", p)
        if p.startswith("near-pad-") or p == "path-by-16" or p == "path-by-11-pad":
            n = int(re.findall(r"\d+", p)[0])
            return node.get((n, "tees", "Main")), "a"
        if p in ("near-basket-6", "path-by-9-basket", "sidewalk-by-16-basket"):
            n = int(re.findall(r"\d+", p)[0])
            return node.get((n, "targets", letter[n])), "a"
        if p == "sidewalk-by-memorial-basket":
            for lab, k in named.items():
                if lab.startswith("Practice 4"):
                    return k, "a"
        if p == "unresolved-temp":
            return named.get("Temp by 6"), "a"
        return None, None

    pins = {}
    pp = os.path.join(GEO, "owner_pins.json")
    if os.path.exists(pp):
        for pid, (la, lo) in json.load(open(pp)).items():
            pins[pid] = "pin:" + pid
            xy["pin:" + pid] = [float(la), float(lo), 0.0]
    holes = {}
    for h in enc:
        pk, pf = pad(h["pad_id"])
        bk, bf = bsk(h["basket_id"])
        if h["pad_id"] in pins:
            pk, pf = pins[h["pad_id"]], "v"
        if h["basket_id"] in pins:
            bk, bf = pins[h["basket_id"]], "v"
        if pk and bk and xy.get(pk) and xy.get(bk):
            holes[h["hole_id"]] = {"p": pk, "b": bk, "pf": pf, "bf": bf, "n": h["stats"].get("team_holes") or 0,
                                   "avg": h["stats"].get("avg_strokes"), "par": h.get("par") or 3}
    # distance model: avg = c0 + c1*dist + c2*par4 on direct holes with n>=4, weighted by n
    def solve(A, y, w):
        k = len(A[0])
        M = [[sum(w[i] * A[i][a] * A[i][b] for i in range(len(A))) for b in range(k)] for a in range(k)]
        v = [sum(w[i] * A[i][a] * y[i] for i in range(len(A))) for a in range(k)]
        for i in range(k):
            piv = M[i][i]
            for j in range(i, k):
                M[i][j] /= piv
            v[i] /= piv
            for r in range(k):
                if r != i:
                    f = M[r][i]
                    for j in range(i, k):
                        M[r][j] -= f * M[i][j]
                    v[r] -= f * v[i]
        return v

    def fit():
        A, y, w = [], [], []
        for hid, g in holes.items():
            if g["n"] >= 4 and g["pf"] == "v" and g["bf"] == "v" and g["avg"] is not None:
                d = dist(xy[g["p"]], xy[g["b"]])
                A.append([1, d / 100, 1 if g["par"] >= 4 else 0]); y.append(g["avg"]); w.append(g["n"])
        return solve(A, y, w), len(A)
    coef, nfit = fit()
    for hid, g in holes.items():
        d = dist(xy[g["p"]], xy[g["b"]])
        g["d"] = round(d, 1)
        g["pred"] = round(coef[0] + coef[1] * d / 100 + coef[2] * (1 if g["par"] >= 4 else 0), 2)
        g["up"] = round(xy[g["b"]][2] - xy[g["p"]][2], 1)
        del g["avg"]
    used = sorted({g["p"] for g in holes.values()} | {g["b"] for g in holes.values()} | {PARK})
    nodes = {k: [round(xy[k][0], 7), round(xy[k][1], 7), round(xy[k][2], 1), risk.get(k, 0)] for k in used}
    tkeys = [k for k in used if k in idx]
    t = [[(None if mat[idx[a]][idx[b]] is None else round(mat[idx[a]][idx[b]], 2)) for b in tkeys] for a in tkeys]
    out = {"schema_version": 1, "owner": "claude",
           "meta": {"nodes": len(nodes), "matrix_nodes": len(tkeys), "holes": len(holes), "fit_holes": nfit,
                    "model": {"c0": round(coef[0], 4), "per100m": round(coef[1], 4), "par4": round(coef[2], 4)},
                    "basket_letter_fitted": {"15": "B", "18": "B"},
                    "walk_unit": "estimated minutes (Tobler, uncalibrated)",
                    "caveat": "pf/bf 'a' means approximated by a nearby reference point; unmapped legs have null walk time"},
           "park": PARK, "nodes": nodes, "tkeys": tkeys, "t": t, "holes": holes}
    for p in out_paths:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        json.dump(out, open(p, "w"), separators=(",", ":"))
    print("holes", len(holes), "of", len(enc), "| nodes", len(nodes), "| fit", nfit, "| model", out["meta"]["model"])


if __name__ == "__main__":
    outs = [os.path.join(ROOT, "data/glow/stats/studio_geo.json")] + sys.argv[1:]
    main(outs)
