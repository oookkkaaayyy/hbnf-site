#!/usr/bin/env python3
"""Build the Safari hole encyclopedia and the public hole log from layouts.json + scores.json.

Inputs : data/glow/stats/layouts.json, data/glow/stats/scores.json
Outputs: data/glow/stats/hole_encyclopedia.json, data/glow/stats/hole_log_public.json
Pure function of the inputs: no network, no database. Safe to run in CI after a round.
Stats are keyed by hole_id (pad>basket pairing) and by event_date+layout_hole, never by date alone.
"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hole_ids import parse_hole

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
D = os.path.join(ROOT, "data", "glow", "stats")


def mean(xs): return sum(xs) / len(xs) if xs else None
def sd(xs):
    if len(xs) < 2: return None
    m = mean(xs); return math.sqrt(sum((x - m) ** 2 for x in xs) / (len(xs) - 1))
def corr(a, b):
    if len(a) < 4: return None
    ma, mb = mean(a), mean(b)
    da = math.sqrt(sum((x - ma) ** 2 for x in a)); db = math.sqrt(sum((x - mb) ** 2 for x in b))
    if da == 0 or db == 0: return None
    return sum((x - ma) * (y - mb) for x, y in zip(a, b)) / (da * db)
def r(x, n=3): return None if x is None else round(x, n)


def load_aliases():
    f = os.path.join(ROOT, "data", "glow", "geometry", "aliases.json")
    return json.load(open(f))["m"] if os.path.exists(f) else {}


def build(layouts, scores):
    holes, positions = {}, {}
    layout_summ = {}
    AL = load_aliases(); merged_ids = {}
    def canon(i):
        seen = set()
        while i in AL and i not in seen:
            seen.add(i); i = AL[i]
        return i
    allp = {}
    for lay in layouts["layouts"].values():
        for t in lay["holes"]:
            q = parse_hole(t); allp[q["pad"]["id"]] = q["pad"]; allp[q["basket"]["id"]] = q["basket"]
    def merge(p):
        old = p["hole_id"]
        for side in ("pad", "basket"):
            q = p[side]; c = canon(q["id"])
            if c != q["id"]:
                p[side] = allp.get(c) or dict(q, id=c)
        p["hole_id"] = "H:" + p["pad"]["id"][4:] + ">" + p["basket"]["id"][4:]
        if p["hole_id"] != old:
            merged_ids[old] = p["hole_id"]
        return p
    for date, lay in layouts["layouts"].items():
        parsed = [merge(parse_hole(t)) for t in lay["holes"]]
        guide_par = sum(p["par"] for p in parsed)
        rnd = scores["rounds"].get(date)
        udisc_par = rnd["udisc_total_par"] if rnd else None
        par_ok = (udisc_par is None) or (udisc_par == guide_par) or bool(lay.get("owner_par_confirmed"))
        layout_summ[date] = {"name": lay["name"], "source": lay["source"], "holes": len(parsed), "guide_par_total": guide_par,
                             "udisc_par_total": udisc_par, "par_reconciled": par_ok, "scored": bool(rnd), "notes": lay.get("notes")}
        for idx, p in enumerate(parsed, 1):
            for side in ("pad", "basket"):
                q = p[side]; e = positions.setdefault(q["id"], {"position_id": q["id"], "side": side, "kind": q["kind"], "label": q["label"],
                    "number": q["number"], "variant": q.get("variant"), "flags": sorted(q["flags"]), "layouts": [], "udisc_ref": None})
                if date not in e["layouts"]: e["layouts"].append(date)
            h = holes.setdefault(p["hole_id"], {"hole_id": p["hole_id"], "pad_id": p["pad"]["id"], "basket_id": p["basket"]["id"],
                "label": f'{p["pad"]["label"]} to {p["basket"]["label"]}', "variant": p["pad"]["variant"], "pars_seen": {},
                "distance_ft": None, "elevation_change_m": None, "geometry_status": "pending_geometry_contract",
                "safety": {"state": "unknown", "crossfire": None}, "notes": [], "occurrences": [], "identity_flags": set()})
            h["pars_seen"][str(p["par"])] = h["pars_seen"].get(str(p["par"]), 0) + 1
            h["identity_flags"].update(p["pad"]["flags"] + p["basket"]["flags"])
            note = p["source_text"]
            occ = {"event_date": date, "layout_hole": idx, "par": p["par"], "par_state": "guide" if (par_ok or p["par"] == 3) else "guide_round_total_mismatch",
                   "star": bool(p["pad"]["star"] or p["basket"]["star"]), "source_text": note, "scored": False}
            if rnd:
                col = [t["holes"][idx - 1] for t in rnd["teams"]]
                occ.update(scored=True, n=len(col), scores=col, avg=r(mean(col)), players=[t["players"] for t in rnd["teams"]])
            h["occurrences"].append(occ)
    # per-team round means for par-independent difficulty and discrimination
    team_mean = {d: [mean(t["holes"]) for t in rd["teams"]] for d, rd in scores["rounds"].items()}
    for h in holes.values():
        vals, rels, vs_team, zs_h, zs_rest, by_player = [], [], [], [], [], {}
        rounds = 0
        for o in h["occurrences"]:
            if not o["scored"]: continue
            rounds += 1
            rd = scores["rounds"][o["event_date"]]; i = o["layout_hole"] - 1
            hs = [t["holes"][i] for t in rd["teams"]]
            rest = [(sum(t["holes"]) - t["holes"][i]) / 17 for t in rd["teams"]]
            mh, mr, sh, sr = mean(hs), mean(rest), sd(hs), sd(rest)
            for t, s, rs, tm in zip(rd["teams"], hs, rest, team_mean[o["event_date"]]):
                vals.append(s); rels.append(s - o["par"]); vs_team.append(s - tm)
                if sh and sr: zs_h.append((s - mh) / sh); zs_rest.append((rs - mr) / sr)
                for pl in t["players"]:
                    b = by_player.setdefault(pl, {"n": 0, "rel_sum": 0.0}); b["n"] += 1; b["rel_sum"] += s - o["par"]
        n = len(vals)
        h["pars_seen"] = h["pars_seen"]
        h["par"] = int(max(h["pars_seen"], key=lambda k: (h["pars_seen"][k], k)))
        h["times_in_layouts"] = len(h["occurrences"])
        h["identity_flags"] = sorted(h["identity_flags"])
        h["stats"] = {"rounds_scored": rounds, "team_holes": n,
            "avg_strokes": r(mean(vals)), "avg_rel_par": r(mean(rels)), "sd": r(sd(vals)),
            "birdie_pct": r(100 * sum(1 for x in rels if x < 0) / n, 1) if n else None,
            "par_pct": r(100 * sum(1 for x in rels if x == 0) / n, 1) if n else None,
            "bogey_pct": r(100 * sum(1 for x in rels if x == 1) / n, 1) if n else None,
            "double_plus_pct": r(100 * sum(1 for x in rels if x >= 2) / n, 1) if n else None,
            "aces": sum(1 for x in vals if x == 1),
            "vs_team_avg": r(mean(vs_team)),
            "discrimination_item_rest_r": r(corr(zs_h, zs_rest)) if n >= 8 else None,
            "by_player_avg_rel_par_team_based": {k: {"n": v["n"], "avg": r(v["rel_sum"] / v["n"], 2)} for k, v in sorted(by_player.items())},
            "par_uncertain_team_holes": sum(o["n"] for o in h["occurrences"] if o["scored"] and o["par_state"] != "guide")}
    ranked = sorted([h for h in holes.values() if h["stats"]["team_holes"] >= 4], key=lambda h: -h["stats"]["vs_team_avg"])
    for i, h in enumerate(ranked, 1): h["stats"]["difficulty_rank"] = i; h["stats"]["difficulty_of"] = len(ranked)
    for h in holes.values(): h["stats"].setdefault("difficulty_rank", None)
    return holes, positions, layout_summ, merged_ids


def main():
    layouts = json.load(open(os.path.join(D, "layouts.json")))
    scores = json.load(open(os.path.join(D, "scores.json")))
    holes, positions, layout_summ, merged_ids = build(layouts, scores)
    hl = sorted(holes.values(), key=lambda h: (-h["stats"]["team_holes"], h["hole_id"]))
    enc = {"schema_version": 1, "owner": "claude", "contract": "data/glow/CONTRACT.md",
           "generated_from": ["layouts.json", "scores.json"],
           "scope": "Safari (custom Glow) holes. Skins rounds and standard Main-layout rounds excluded.",
           "merged_ids": merged_ids, "layouts": layout_summ, "unresolved_rounds": layouts.get("unresolved_rounds", {}),
           "positions": sorted(positions.values(), key=lambda p: p["position_id"]), "holes": hl}
    json.dump(enc, open(os.path.join(D, "hole_encyclopedia.json"), "w"), indent=1, ensure_ascii=False)
    pub = {"v": 1, "rounds": sorted(d for d in scores["rounds"]),
           "holes": [[h["hole_id"], h["label"], h["par"], h["times_in_layouts"], h["stats"]["rounds_scored"], h["stats"]["team_holes"],
                      h["stats"]["avg_strokes"], h["stats"]["avg_rel_par"], h["stats"]["birdie_pct"], h["stats"]["bogey_pct"],
                      h["stats"]["aces"], h["stats"]["sd"], h["stats"]["difficulty_rank"], h["stats"]["discrimination_item_rest_r"],
                      1 if h["stats"]["par_uncertain_team_holes"] else 0] for h in hl],
           "cols": ["id", "label", "par", "layouts", "rounds", "n", "avg", "rel", "birdie", "bogey", "ace", "sd", "rank", "disc", "parq"]}
    json.dump(pub, open(os.path.join(D, "hole_log_public.json"), "w"), separators=(",", ":"), ensure_ascii=False)
    played = [h for h in hl if h["stats"]["team_holes"]]
    print(f"holes={len(hl)} scored_holes={len(played)} positions={len(positions)} layouts={len(layout_summ)}")


if __name__ == "__main__":
    main()
