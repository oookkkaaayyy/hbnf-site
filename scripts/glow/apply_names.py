#!/usr/bin/env python3
"""Rename players in stored scores to the canonical names in data/glow/player_aliases.json (snapshot of live glow.playerAliases,
written by ingest_round.py). Names only: no score, round or team is added, changed or removed. Run first by refresh.py."""
import json, os, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sp = os.path.join(ROOT, "data", "glow", "stats", "scores.json")
al = json.load(open(os.path.join(ROOT, "data", "glow", "player_aliases.json")))["aliases"]
S = json.load(open(sp))
n = 0
for r in S["rounds"].values():
    for t in r.get("teams", []):
        new = [al.get(re.sub(r"\s+", " ", x).strip().lower(), x) for x in t["players"]]
        if new != t["players"]:
            n += 1
            t["players"] = new
if n:
    json.dump(S, open(sp, "w"), indent=1)
print("apply_names: teams renamed", n)
