#!/usr/bin/env python3
"""Position-weighted hole statistics.
A basket moves between UDisc target positions every few weeks, so a hole's scores are split by the
position active in each round (data/glow/stats/round_positions.json). The estimate for the CURRENT
position uses every score: same position weight 1, other positions 0.25 to 0.75 by basket distance
(0.25 + 0.5*exp(-metres/20)), scores shifted by the length difference (1.0153 strokes per 100 m), and
positions that were estimated rather than verified count at 0.5 to 1.0 of their weight. A round with
no resolved position counts at 0.5. A hole therefore always has an estimate when it has any score.
Output: data/glow/stats/position_stats.json {hole_id: {pos:{letter:[n,avg]}, cur, a:{n,ne,same,avg,rel,bird,bog}, pl:{player:[n,rel]}}}
Also rewrites the history block of udisc_positions.json from round_positions.json. Deterministic."""
import json, math, collections, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
S = os.path.join(ROOT, "data/glow/stats")
rp = json.load(open(os.path.join(S, "round_positions.json")))["rounds"]
PP = os.path.join(ROOT, "data/glow/geometry/udisc_positions.json")
P = json.load(open(PP)); enc = json.load(open(os.path.join(S, "hole_encyclopedia.json"))); G = json.load(open(os.path.join(S, "studio_geo.json")))
tg = {h["n"]: {t["id"]: t for t in h["targets"]} for h in P["holes"]}
ACT = {int(k): v for k, v in P["active"].items()}
pid2L = {(n, p): t["letter"] for n in tg for p, t in tg[n].items()}
hist = {}
for n in range(1, 19):
    seq = []
    for d in sorted(rp):
        pids = {v["pid"] for v in rp[d].values() if v.get("hn") == n and v.get("pid")}
        if len(pids) == 1:
            p = next(iter(pids))
            if not seq or seq[-1][1] != p:
                seq.append((d, p))
    hist[str(n)] = [{"from": d, "id": p, "letter": pid2L[(n, p)]} for d, p in seq]
P["history"] = hist
json.dump(P, open(PP, "w"), separators=(",", ":"))
def hv(a, b):
    la, lb = math.radians(a[0]), math.radians(b[0]); dl = math.radians(b[1] - a[1]); dp = lb - la
    x = math.sin(dp / 2) ** 2 + math.cos(la) * math.cos(lb) * math.sin(dl / 2) ** 2
    return 2 * 6371000 * math.asin(math.sqrt(x))
SLOPE = 1.0153 / 328.084
out = {}
for h in enc["holes"]:
    hid = h["hole_id"]; occ = [o for o in h["occurrences"] if o.get("scored") and o.get("scores")]
    if not occ:
        continue
    hn = None; rec = {}
    for i, o in enumerate(occ):
        r = rp.get(o["event_date"], {}).get(str(o["layout_hole"]))
        if r and r.get("hn") and r.get("pid"):
            hn = r["hn"]; rec[i] = r
    if not hn:
        continue
    g = G["holes"].get(hid); pn = G["nodes"].get(g["p"]) if g else None
    c = ACT[hn]; ct = tg[hn][c]
    ln = lambda t: hv(pn[:2], (t["lat"], t["lon"])) * 3.28084 if pn else None
    lc = ln(ct)
    pl = collections.defaultdict(lambda: [0, 0.0, 0.0])
    per = collections.defaultdict(lambda: [0, 0.0]); W = A = Bd = Bg = same = 0.0; Wn = 0
    for i, o in enumerate(occ):
        r = rec.get(i); par = o["par"]
        for si, s in enumerate(o["scores"]):
            if r:
                q = r["pid"]; qt = tg[hn][q]; per[r["letter"]][0] += 1; per[r["letter"]][1] += s
                if q == c:
                    w = 1.0
                else:
                    w = 0.25 + 0.5 * math.exp(-hv((qt["lat"], qt["lon"]), (ct["lat"], ct["lon"])) / 20)
                if r["st"] in ("timeline", "unclear"):
                    w *= 0.5 + 0.5 * r.get("prob", 0.5)
                sa = s + (SLOPE * (lc - ln(qt)) if pn and q != c else 0)
            else:
                w = 0.5; sa = s
            if r and r["pid"] == c:
                same += w
            for nm in (o.get("players") or [[]] * (si + 1))[si] if si < len(o.get("players") or []) else []:
                pl[nm][0] += 1; pl[nm][1] += w * (sa - par); pl[nm][2] += w
            W += w; A += w * sa; Bd += w * (s < par); Bg += w * (s > par); Wn += 1
    if W <= 0:
        continue
    par = collections.Counter(o["par"] for o in occ).most_common(1)[0][0]
    out[hid] = {"pos": {L: [v[0], round(v[1] / v[0], 3)] for L, v in per.items()}, "cur": pid2L[(hn, c)],
                "a": {"n": Wn, "ne": round(W, 1), "same": round(same / W, 2), "avg": round(A / W, 3), "rel": round(A / W - par, 3),
                      "bird": round(100 * Bd / W, 1), "bog": round(100 * Bg / W, 1)},
                "pl": {k: [v[0], round(v[1] / v[2], 2)] for k, v in sorted(pl.items()) if v[2] > 0}}
json.dump(out, open(os.path.join(S, "position_stats.json"), "w"), separators=(",", ":"))
print("position stats: %d holes" % len(out))
