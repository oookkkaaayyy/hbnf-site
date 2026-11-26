import json, os, subprocess, sys
R = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

def test_player_equals_team():
    subprocess.run([sys.executable, os.path.join(R, "scripts/glow/build_player_stats.py")], check=True, cwd=R)
    D = os.path.join(R, "data/glow/stats")
    pr = json.load(open(os.path.join(D, "player_rounds.json")))["players"]
    sc = json.load(open(os.path.join(D, "scores.json")))["rounds"]
    for date, r in sc.items():
        for t in r["teams"]:
            for p in t["players"]:
                rec = [x for x in pr[p] if x["date"] == date and x["team_id"] == t["id"]]
                assert len(rec) == 1
                assert [h["strokes"] for h in rec[0]["holes"]] == t["holes"]

def test_recent_rounds_have_pars():
    sc = json.load(open(os.path.join(R, "data/glow/stats/scores.json")))["rounds"]
    for d in ("2026-11-17", "2026-11-24"):
        assert len(sc[d]["hole_pars"]) == 18
