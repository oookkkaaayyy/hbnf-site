#!/usr/bin/env python3
"""Add newly synced Glow rounds to data/glow/stats/scores.json from the live league_state (read-only, public key).
Adds rounds only; never edits or deletes an existing round (differences are reported). Skips excluded weeks.
Usage: ingest_round.py [--from-file league_state_row.json] [--dry-run]
Source: league_state id 1, state_json.glow.weeks.<date>.udiscSync.latest.rows (UDisc leaderboard rows)."""
import json, os, re, sys, urllib.request
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
D = os.path.join(ROOT, "data", "glow", "stats")
URL = "https://phcpbvuqibyarpfrftgx.supabase.co/rest/v1/league_state?id=eq.1&select=state_json"
KEY = os.environ.get("SUPABASE_ANON_KEY", "sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC")
args = sys.argv[1:]
if "--from-file" in args:
    row = json.load(open(args[args.index("--from-file") + 1]))
    row = row[0] if isinstance(row, list) else row
else:
    req = urllib.request.Request(URL, headers={"apikey": KEY, "Authorization": "Bearer " + KEY})
    row = json.load(urllib.request.urlopen(req, timeout=30))[0]
glow = row["state_json"]["glow"]
alias = {k.lower(): v for k, v in (glow.get("playerAliases") or {}).items()}
if "--dry-run" not in args:  # snapshot of the live alias table; apply_names.py and every builder read this one file
    ap = os.path.join(ROOT, "data", "glow", "player_aliases.json")
    cur = json.load(open(ap)) if os.path.exists(ap) else {}
    cur["aliases"] = dict(sorted(alias.items()))
    json.dump(cur, open(ap, "w"), indent=1)
sp = os.path.join(D, "scores.json")
S = json.load(open(sp))
enc = json.load(open(os.path.join(D, "hole_encyclopedia.json")))
pars_by = {}
for h in enc["holes"]:
    for o in h["occurrences"]:
        if o.get("par"):
            pars_by.setdefault(o["event_date"], {})[o["layout_hole"]] = o["par"]

def name(n):
    n = re.sub(r"\s+", " ", n).strip()
    return alias.get(n.lower(), n)

added, notes = [], []
for date, wk in sorted((glow.get("weeks") or {}).items()):
    rows = (((wk.get("udiscSync") or {}).get("latest") or {}).get("rows")) or []
    if not rows or date in S["excluded"]:
        continue
    teams, bad = [], False
    for r in rows:
        hs = r.get("acceptedHoleScores") or r.get("holeScores") or []
        try:
            hs = [int(x) for x in hs]
        except (TypeError, ValueError):
            bad = True
            break
        if len(hs) != 18 or sum(hs) != r.get("strokeTotal"):
            bad = True
            break
        teams.append({"id": r.get("glowTeamId"), "players": [name(x) for x in re.split(r"\s*&\s*", r.get("sourceTeam", "")) if x.strip()], "holes": hs})
    if bad or not teams:
        notes.append(f"{date}: rows incomplete or totals mismatch; not added")
        continue
    par_total = rows[0]["strokeTotal"] - rows[0]["relativeScore"]
    if date in S["rounds"]:
        old = {t["id"]: t["holes"] for t in S["rounds"][date]["teams"]}
        diff = [t["id"] for t in teams if old.get(t["id"]) not in (None, t["holes"])]
        if diff or len(old) != len(teams):
            notes.append(f"{date}: stored round differs from live ({len(old)} vs {len(teams)} teams, changed {diff}); left unchanged")
        continue
    rnd = {"udisc_total_par": par_total, "teams": teams}
    p = pars_by.get(date, {})
    if len(p) == 18 and sum(p.values()) == par_total:
        rnd["hole_pars"] = [p[i] for i in range(1, 19)]
        rnd["hole_pars_source"] = "layout guide; sum equals UDisc total"
    else:
        notes.append(f"{date}: no layout guide pars matching total {par_total}; add the guide to layouts.json then rerun")
    S["rounds"][date] = rnd
    added.append(date)
if added and "--dry-run" not in args:
    S["rounds"] = dict(sorted(S["rounds"].items()))
    json.dump(S, open(sp, "w"), indent=1)
print("added", added)
for n in notes:
    print("note", n)
