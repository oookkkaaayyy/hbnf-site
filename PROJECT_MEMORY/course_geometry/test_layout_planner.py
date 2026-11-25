import unittest

from layout_planner import (
    compare_owner_plan,
    build_layout_suggestions,
    evaluate_layout,
    geometric_candidates,
    independently_sorted_inventories,
    pareto_frontier,
    recommend_card_start,
    reused_positions,
    safety_gate,
    two_column_inventory,
    unique_light_tasks,
    validate_layout,
    validate_light_assignments,
)
from light_guide_optimizer import HBNF_GOLDENWEST_START, optimize_light_guide


def sample_layout():
    pads = [
        {"id": "p1", "course_number": 1, "variant": "Main", "label": "Main"},
        {"id": "p7s", "course_number": 7, "variant": "Short", "label": "Short"},
        {"id": "p8", "course_number": 8, "variant": "Main", "label": "Main"},
        {"id": "p9m", "course_number": 9, "variant": "Main", "label": "Main"},
        {"id": "p9s", "course_number": 9, "variant": "Short", "label": "Short"},
        {"id": "p12m", "course_number": 12, "variant": "Main", "label": "Main"},
        {"id": "p12s", "course_number": 12, "variant": "Short", "label": "Short"},
        {"id": "p13s", "course_number": 13, "variant": "Short", "label": "Short"},
        {"id": "p14", "course_number": 14, "variant": "Main", "label": "Main"},
        {"id": "p15s", "course_number": 15, "variant": "Short", "label": "Short"},
        {"id": "p16", "course_number": 16, "variant": "Main", "label": "Main"},
        {"id": "p17s", "course_number": 17, "variant": "Short", "label": "Short"},
        {"id": "p18s", "course_number": 18, "variant": "Short", "label": "Short"},
        {"id": "parking", "label": "Parking lot", "special_name": "Parking lot"},
        {"id": "path16", "label": "Path by 16", "special_name": "Path by 16"},
    ]
    baskets = [
        {"id": "b1", "course_number": 1, "variant": "C", "label": "C"},
        {"id": "b5", "course_number": 5, "variant": "A", "label": "A"},
        {"id": "b6", "course_number": 6, "variant": "B", "label": "B"},
        {"id": "b7", "course_number": 7, "variant": "B", "label": "B"},
        {"id": "b8", "course_number": 8, "variant": "A", "label": "A"},
        {"id": "b9", "course_number": 9, "variant": "D", "label": "D"},
        {"id": "b11", "course_number": 11, "variant": "A", "label": "A"},
        {"id": "b12", "course_number": 12, "variant": "A", "label": "A"},
        {"id": "b15a", "course_number": 15, "variant": "B", "label": "B"},
        {"id": "b15b", "course_number": 15, "variant": "A", "label": "A"},
        {"id": "b17", "course_number": 17, "variant": "C", "label": "C"},
        {"id": "b18", "course_number": 18, "variant": "B", "label": "B"},
        {"id": "practice1", "label": "Practice 1 (shop)", "special_name": "Practice 1 (shop)"},
        {"id": "practice3", "label": "Practice 3 (long)", "special_name": "Practice 3 (long)"},
        {"id": "practice4", "label": "Practice 4 (memorial)", "special_name": "Practice 4 (memorial)"},
    ]
    pairs = [
        ("p1", "practice3"), ("p7s", "b18"), ("parking", "b7"),
        ("path16", "b11"), ("p12m", "b17"), ("p12s", "b15a"),
        ("p16", "b18"), ("p17s", "b8"), ("p9m", "b17"),
        ("p13s", "b12"), ("p16", "b11"), ("p12m", "b5"),
        ("p14", "b15a"), ("p15s", "b6"), ("p18s", "b1"),
        ("p9s", "b9"), ("p8", "practice4"), ("path16", "practice1"),
    ]
    holes = [{"layout_hole": i, "pad_id": pad, "basket_id": basket,
              "note": f"verified note {i}", "distance_ft": 250,
              "pairing_state": "confirmed", "pairing_evidence": f"readback-{i}",
              "safety_state": "verified_clear", "safety_evidence": f"field-{i}"}
             for i, (pad, basket) in enumerate(pairs, 1)]
    # Put hole 2 at a tee farther from parking than its basket. Start logic must use the tee.
    pads[1].update(latitude=33.7000, longitude=-118.0100)
    layout = {"metadata": {"status": "Active", "status_source": "UDisc Layout Manager",
                            "status_checked_at": "2026-11-24T20:00:00-08:00", "status_evidence_id": "screen-1"},
              "positions": {"pads": pads, "baskets": baskets}, "holes": holes,
              "safety_review": {"throw_corridors": {"state": "verified_clear", "evidence_id": "map-a", "checked_at": "2026-11-24"},
                                "walking_connectors": {"state": "verified_clear", "evidence_id": "connector-a", "checked_at": "2026-11-24"},
                                "walk_crossings": {"state": "verified_clear", "evidence_id": "walk-a", "checked_at": "2026-11-24"},
                                "night_conditions": {"state": "verified_clear", "evidence_id": "night-a", "checked_at": "2026-11-24"},
                                "known_conflicts": []}}
    return layout


class LayoutPlannerRegressionTests(unittest.TestCase):
    def test_two_independent_numeric_inventories_never_pair_rows(self):
        layout = sample_layout()
        inv = independently_sorted_inventories(layout)
        self.assertEqual(inv["pads"], ["1 Main", "7 Short", "8 Main", "9 Main", "9 Short",
                                       "12 Main", "12 Main", "12 Short", "13 Short", "14 Main",
                                       "15 Short", "16 Main", "16 Main", "17 Short", "18 Short",
                                       "Parking lot", "Path by 16", "Path by 16"])
        self.assertEqual(inv["baskets"], ["1", "5", "6", "7", "8", "9", "11", "11", "12",
                                          "15", "15", "17", "17", "18", "18",
                                          "Practice 1 (shop)", "Practice 3 (long)", "Practice 4 (memorial)"])
        rendered = two_column_inventory(layout)
        self.assertNotIn("  B", rendered)
        self.assertNotIn("15 B", rendered)
        self.assertNotIn("17 C", rendered)
        # Inventory output has no hole numbers, so a row cannot be misread as a hole pairing.
        self.assertNotIn("Hole", rendered)
        self.assertTrue(rendered.startswith("| Pads (lowest to highest) | Baskets (lowest to highest) |"))

    def test_reuse_is_computed_from_hole_rows_and_preserves_ids(self):
        reuse = reused_positions(sample_layout())
        self.assertEqual({(r["label"], tuple(r["holes"])) for r in reuse["pad"]},
                         {("12 Main", (5, 12)), ("16 Main", (7, 11)),
                          ("Path by 16", (4, 18))})
        self.assertEqual({(r["label"], tuple(r["holes"])) for r in reuse["basket"]},
                         {("18", (2, 7)), ("17", (5, 9)),
                          ("11", (4, 11)), ("15", (6, 13))})

    def test_layout_note_and_live_status_are_not_assumed(self):
        layout = sample_layout()
        self.assertEqual(validate_layout(layout, require_active=True), [])
        layout["metadata"]["status"] = "Deactivated"
        self.assertTrue(any("Active status" in e for e in validate_layout(layout, require_active=True)))

    def test_owner_plan_vs_live_layout_reports_each_mismatched_hole(self):
        layout = sample_layout()
        intended = [{"layout_hole": h["layout_hole"], "pad_id": h["pad_id"], "basket_id": h["basket_id"]}
                    for h in layout["holes"]]
        intended[1] = {"layout_hole": 2, "pad_id": "parking", "basket_id": "b7"}
        intended[2] = {"layout_hole": 3, "pad_id": "p8", "basket_id": "b16"}
        intended[7]["note"] = "stale note"
        mismatches = compare_owner_plan(layout, intended)
        self.assertEqual([m["layout_hole"] for m in mismatches], [2, 3, 8])

    def test_unknown_safety_blocks_start_recommendation(self):
        layout = sample_layout()
        layout["safety_review"]["throw_corridors"]["state"] = "unknown"
        result = recommend_card_start(layout, parking={"latitude": 33.699, "longitude": -118.007},
                                     available_holes=[2, 3], other_card_holes=[1],
                                     conflict_reviews={"2": {"1": {"state": "verified_clear", "evidence_id": "x"}}})
        self.assertEqual(result["status"], "blocked_no_safety_recommendation")

    def test_start_proximity_uses_tee_coordinates_not_basket_endpoint(self):
        layout = sample_layout()
        layout["positions"]["pads"][2].update(latitude=33.69901, longitude=-118.00701)
        layout["positions"]["pads"][13].update(latitude=33.69902, longitude=-118.00702)
        reviews = {"2": {"1": {"state": "verified_clear", "evidence_id": "corridor-2-1"}},
                   "3": {"1": {"state": "verified_clear", "evidence_id": "corridor-3-1"}}}
        result = recommend_card_start(layout, parking={"latitude": 33.699, "longitude": -118.007},
                                      available_holes=[2, 3], other_card_holes=[1], conflict_reviews=reviews)
        self.assertEqual(result["status"], "evidence_ranked_candidates")
        self.assertEqual(result["candidates"][0]["layout_hole"], 3)

    def test_light_tasks_are_unique_and_two_person_assignment_is_exact(self):
        layout = sample_layout()
        tasks = unique_light_tasks(layout)
        self.assertEqual(len(tasks), len({t["task_id"] for t in tasks}))
        all_ids = [t["task_id"] for t in tasks]
        validate_light_assignments(layout, {"A": all_ids[:10], "B": all_ids[10:]})
        with self.assertRaisesRegex(ValueError, "duplicates=.*missing="):
            validate_light_assignments(layout, {"A": all_ids, "B": all_ids[:1]})

    def test_geometric_pairs_are_never_promoted_to_playable(self):
        pairs = geometric_candidates([{"id": "tee", "latitude": 33.699, "longitude": -118.007}],
                                     [{"id": "basket", "label": "A", "latitude": 33.6995, "longitude": -118.007}],
                                     min_distance_ft=0, max_distance_ft=1000)
        self.assertEqual(len(pairs), 1)
        self.assertEqual(pairs[0]["pairing_state"], "unverified")
        self.assertEqual(pairs[0]["safety_state"], "unknown")

    def test_pareto_frontier_keeps_tradeoffs_without_a_fake_single_score(self):
        options = [{"id": "flow", "walk": 10, "variety": 3},
                   {"id": "variety", "walk": 20, "variety": 5},
                   {"id": "dominated", "walk": 25, "variety": 2}]
        front = pareto_frontier(options, minimize=("walk",), maximize=("variety",))
        self.assertEqual({x["id"] for x in front}, {"flow", "variety"})

    def test_whole_round_suggestions_respect_required_pairs_and_return_tradeoffs(self):
        slots = [{"layout_hole": 1}, {"layout_hole": 2, "required_pad_id": "locked-pad"}]
        candidates = [
            {"layout_hole": 1, "pad_id": "p1", "basket_id": "b1", "distance_ft": 180,
             "pairing_state": "confirmed", "pairing_evidence": "u1", "safety_state": "verified_clear",
             "safety_evidence": "s1", "shot_shape": "open"},
            {"layout_hole": 1, "pad_id": "p2", "basket_id": "b2", "distance_ft": 360,
             "pairing_state": "confirmed", "pairing_evidence": "u2", "safety_state": "verified_clear",
             "safety_evidence": "s2", "shot_shape": "wooded"},
            {"layout_hole": 2, "pad_id": "locked-pad", "basket_id": "b3", "distance_ft": 250,
             "pairing_state": "confirmed", "pairing_evidence": "u3", "safety_state": "verified_clear",
             "safety_evidence": "s3", "shot_shape": "technical"},
            {"layout_hole": 2, "pad_id": "wrong-pad", "basket_id": "b4", "distance_ft": 250,
             "pairing_state": "confirmed", "pairing_evidence": "u4", "safety_state": "verified_clear",
             "safety_evidence": "s4", "shot_shape": "technical"},
        ]
        result = build_layout_suggestions(slots, candidates, require_verified=True)
        self.assertEqual(result["status"], "exploratory_alternatives")
        self.assertIsNone(result["recommendation"])
        self.assertTrue(all(option["holes"][1]["pad_id"] == "locked-pad" for option in result["alternatives"]))
        self.assertTrue(all(option["profile_status"] == "exploratory_unapproved_weights" for option in result["alternatives"]))

    def test_whole_round_suggestions_block_when_a_hole_has_no_verified_pair(self):
        slots = [{"layout_hole": 1}, {"layout_hole": 2}]
        candidates = [{"layout_hole": 1, "pad_id": "p", "basket_id": "b", "distance_ft": 200,
                       "pairing_state": "confirmed", "pairing_evidence": "u", "safety_state": "verified_clear",
                       "safety_evidence": "s"},
                      {"layout_hole": 2, "pad_id": "p", "basket_id": "b", "distance_ft": 200,
                       "pairing_state": "unverified", "safety_state": "unknown"}]
        result = build_layout_suggestions(slots, candidates, require_verified=True)
        self.assertEqual(result["status"], "no_verified_full_layout")
        self.assertIn(2, result["blocked_holes"])

    def test_evaluation_keeps_unknowns_visible(self):
        layout = sample_layout()
        layout["safety_review"]["throw_corridors"]["state"] = "unknown"
        result = evaluate_layout(layout)
        self.assertEqual(result["status"], "comparison_only")
        self.assertIn("throw corridors lack dated clear evidence", result["safety_gate"])

    def test_light_route_assigns_each_unique_placement_once_and_counts_service_time(self):
        keys = [HBNF_GOLDENWEST_START, "a", "b", "c", "d"]
        rows = [[abs(i - j) * 2.0 for j in range(5)] for i in range(5)]
        matrix = {"point_order": keys, "durations_min": rows}
        tasks = [{"task_id": f"basket:{p}", "point_id": p, "holes_served": [i]}
                 for i, p in enumerate(("a", "b", "c", "d"), 1)]
        result = optimize_light_guide(matrix, tasks, people=2,
                                      service_minutes={t["task_id"]: 1.0 for t in tasks})
        stops = [s["task_id"] for route in result["routes"] for s in route["stops"]]
        self.assertEqual(sorted(stops), sorted(t["task_id"] for t in tasks))
        self.assertEqual(len(stops), len(set(stops)))
        self.assertEqual(result["task_count"], 4)
        self.assertIn("including placement time", result["objective"])
        self.assertEqual(sum(r["placement_service_cost"] for r in result["routes"]), 4.0)

    def test_light_route_refuses_non_owner_approved_start_and_disconnected_points(self):
        keys = [HBNF_GOLDENWEST_START, "a"]
        matrix = {"point_order": keys, "durations_min": [[0, None], [None, 0]]}
        task = [{"task_id": "tee:a", "point_id": "a", "holes_served": [1]}]
        with self.assertRaisesRegex(ValueError, "owner-approved Goldenwest"):
            optimize_light_guide(matrix, task, people=1, start="other-lot")
        with self.assertRaisesRegex(ValueError, "No mapped walking path"):
            optimize_light_guide(matrix, task, people=1)


if __name__ == "__main__":
    unittest.main()
