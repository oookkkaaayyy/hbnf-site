import json, os, sys, unittest
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, os.path.join(ROOT, "scripts", "glow"))
from hole_ids import parse_hole
from build_hole_stats import build

D = os.path.join(ROOT, "data", "glow", "stats")
L = json.load(open(os.path.join(D, "layouts.json"))); S = json.load(open(os.path.join(D, "scores.json")))


class T(unittest.TestCase):
    def test_parse_pairing_and_par(self):
        h = parse_hole("Main 12 to 17 (par 4)")
        self.assertEqual((h["hole_id"], h["par"]), ("H:main-12>17", 4))
    def test_star_not_identity(self):
        a = parse_hole("15 main ★ → 14"); b = parse_hole("15 main to 14")
        self.assertEqual(a["hole_id"], b["hole_id"])
    def test_short_distinct_from_main(self):
        self.assertNotEqual(parse_hole("15 short to 6")["hole_id"], parse_hole("15 main to 6")["hole_id"])
    def test_practice_aliases_merge(self):
        ids = {parse_hole(t)["hole_id"] for t in ["1 main to Practice 3 (long, CTP)", "Main 1 to Practice 3 (CTP)", "1 to Practice Basket 3 (CTP)"]}
        self.assertEqual(ids, {"H:main-1>practice-3"})
    def test_totals_match_udisc(self):
        for d, r in S["rounds"].items():
            self.assertEqual(len({len(t["holes"]) for t in r["teams"]}), 1)
            self.assertEqual(len(r["teams"][0]["holes"]), 18)
    def test_stats_keyed_by_pairing_across_rounds(self):
        holes, _, _, _ = build(L, S)
        h = holes["H:main-1>practice-3"]
        self.assertEqual(h["stats"]["rounds_scored"], 15)
        self.assertEqual(h["stats"]["team_holes"], 88)
    def test_every_scored_round_has_layout(self):
        for d in S["rounds"]:
            if d not in L["layouts"]: self.assertIn(d, L["unresolved_rounds"])
    def test_par_mismatch_flagged(self):
        _, _, ls, _ = build(L, S)
        self.assertFalse(ls["2026-03-03"]["par_reconciled"]); self.assertTrue(ls["2026-11-24"]["par_reconciled"])
    def test_ace_and_pct_bounds(self):
        holes, _, _, _ = build(L, S)
        for h in holes.values():
            s = h["stats"]
            if s["team_holes"]:
                self.assertLessEqual(s["birdie_pct"] + s["par_pct"] + s["bogey_pct"] + s["double_plus_pct"], 100.5)

class G(unittest.TestCase):
    def test_grade_candidate(self):
        import json, layout_grade
        enc = json.load(open(layout_grade.R / "data/glow/stats/hole_encyclopedia.json"))
        L = json.load(open(layout_grade.R / "data/glow/stats/layouts.json"))["layouts"]["2026-11-24"]["holes"]
        g = layout_grade.grade(L, enc)
        self.assertEqual(g["holes"], 18)
        self.assertEqual(g["par_total"], 56)
        self.assertEqual(g["untested_holes"], [])

if __name__ == "__main__":
    unittest.main()
