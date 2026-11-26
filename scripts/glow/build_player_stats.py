#!/usr/bin/env python3
"""Per-player round and hole records from team scores. A player's score on a hole is the team's score
(two-player team format); figures describe a player as part of a team, never alone.
Input: data/glow/stats/scores.json, hole_encyclopedia.json. Output (private, not mirrored to the public site):
data/glow/stats/player_rounds.json, player_summary.json. Deterministic; deletes nothing."""
import json, os, collections
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
D = os.path.join(ROOT, "data", "glow", "stats")
scores = json.load(open(os.path.join(D, "scores.json")))["rounds"]
enc = json.load(open(os.path.join(D, "hole_encyclopedia.json")))
occ = {}
for h in enc["holes"]:
    for o in h["occurrences"]:
        occ.setdefault(o["event_date"], {})[o["layout_hole"]] = (h["hole_id"], o.get("par"))
rounds = collections.defaultdict(list)
for date, r in sorted(scores.items()):
    o = occ.get(date, {})
    pars = r.get("hole_pars") or r.get("udisc_hole_pars") or ([o[i][1] for i in sorted(o)] if len(o) == 18 else [])
    for t in r.get("teams", []):
        hs = t.get("holes") or []
        if len(hs) != 18:
            continue
        holes = []
        for i, st in enumerate(hs, 1):
            par = pars[i - 1] if len(pars) == 18 else None
            holes.append({"n": i, "hole_id": o.get(i, (None,))[0], "par": par, "strokes": st, "rel": (st - par) if par else None})
        rel = sum(x["rel"] for x in holes) if all(x["rel"] is not None for x in holes) else None
        pl = t.get("players") or []
        for p in pl:
            rounds[p].append({"date": date, "team_id": t.get("id"), "partner": [q for q in pl if q != p][0] if len(pl) > 1 else None,
                              "layout": r.get("udisc_layout_name"), "team_total": sum(hs), "to_par": rel, "holes": holes})
summ = {}
for p, rs in sorted(rounds.items()):
    scored = [x for x in rs if x["to_par"] is not None]
    hl = [h for x in scored for h in x["holes"]]
    summ[p] = {"rounds": len(rs), "scored_rounds": len(scored), "team_holes": len(hl),
               "to_par_total": sum(x["to_par"] for x in scored),
               "avg_to_par_per_round": round(sum(x["to_par"] for x in scored) / len(scored), 2) if scored else None,
               "best_round_to_par": min((x["to_par"] for x in scored), default=None),
               "birdies": sum(1 for h in hl if h["rel"] < 0), "pars": sum(1 for h in hl if h["rel"] == 0),
               "bogeys_or_worse": sum(1 for h in hl if h["rel"] > 0), "first": rs[0]["date"], "last": rs[-1]["date"],
               "partners": dict(collections.Counter(x["partner"] for x in rs if x["partner"]).most_common())}
first = collections.defaultdict(list)
for p in summ:
    first[p.split()[0].lower()].append(p)
ok = {frozenset(x) for x in json.load(open(os.path.join(ROOT, "data", "glow", "player_aliases.json"))).get("distinct", [])}
review = sorted([v for v in first.values() if len(v) > 1 and frozenset(v) not in ok])
note = "Each score is a two-player team score; a player's figures reflect the team. name_review lists names sharing a first name that may be one person; pairs the owner confirmed as different people (data/glow/player_aliases.json distinct) are excluded."
json.dump({"schema_version": 1, "note": note, "players": {p: rs for p, rs in sorted(rounds.items())}}, open(os.path.join(D, "player_rounds.json"), "w"), indent=1)
json.dump({"schema_version": 1, "note": note, "name_review": review, "players": summ}, open(os.path.join(D, "player_summary.json"), "w"), indent=1)
print("players", len(summ), "name_review", review)
