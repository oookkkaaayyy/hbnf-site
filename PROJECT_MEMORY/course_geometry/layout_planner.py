"""Evidence-gated HBNF layout and light-guide helpers.

The module uses only the Python standard library. Geometry creates candidates;
it never upgrades a candidate to playable or safe without explicit evidence.
"""
from __future__ import annotations

from collections import defaultdict
import argparse
import json
from math import atan2, cos, radians, sin, sqrt
from pathlib import Path
from typing import Any


def _position_sort_key(position: dict[str, Any]) -> tuple:
    number = position.get("course_number")
    if number is not None:
        variant = str(position.get("variant") or "").casefold()
        variant_order = {"main": 0, "short": 1}.get(variant, 2)
        return (0, int(number), variant_order, str(position.get("label", "")).casefold(), position["id"])
    return (1, 0, 0, str(position.get("special_name") or position.get("label", "")).casefold(), position["id"])


def _position_label(position: dict[str, Any], kind: str) -> str:
    if position.get("course_number") is not None:
        number = str(int(position["course_number"]))
        if kind == "pad" and position.get("variant"):
            return f"{number} {position['variant']}"
        # Basket position letters are intentionally excluded from inventory output.
        return number
    return str(position.get("special_name") or position.get("label", ""))


def _unique_positions(layout: dict[str, Any], kind: str) -> dict[str, dict[str, Any]]:
    key = "pads" if kind == "pad" else "baskets"
    positions = layout.get("positions", {}).get(key, [])
    result = {}
    for position in positions:
        pid = position.get("id")
        if not pid or pid in result:
            raise ValueError(f"Missing or duplicate {kind} position id: {pid!r}")
        result[pid] = position
    return result


def independently_sorted_inventories(layout: dict[str, Any]) -> dict[str, list[str]]:
    """Return two standalone inventories; row index never implies a pairing."""
    output = {}
    for kind, key in (("pad", "pads"), ("basket", "baskets")):
        unique = _unique_positions(layout, kind)
        assignments = [hole[f"{kind}_id"] for hole in layout.get("holes", [])]
        missing = set(assignments) - set(unique)
        if missing:
            raise ValueError(f"Layout references unknown {kind} ids: {sorted(missing)}")
        # Keep one entry per layout hole, including repeated positions. This is
        # an assignment inventory, while the reuse report separately groups IDs.
        rows = [unique[pid] for pid in assignments]
        rows.sort(key=_position_sort_key)
        output[key] = [_position_label(p, kind) for p in rows]
    return output


def two_column_inventory(layout: dict[str, Any]) -> str:
    """Render independent ascending lists, with no basket letters or false row links."""
    inventories = independently_sorted_inventories(layout)
    pads, baskets = inventories["pads"], inventories["baskets"]
    lines = ["| Pads (lowest to highest) | Baskets (lowest to highest) |", "|---|---|"]
    for i in range(max(len(pads), len(baskets))):
        pad = pads[i] if i < len(pads) else ""
        basket = baskets[i] if i < len(baskets) else ""
        lines.append(f"| {pad} | {basket} |")
    return "\n".join(lines)


def reused_positions(layout: dict[str, Any]) -> dict[str, list[dict[str, Any]]]:
    result: dict[str, list[dict[str, Any]]] = {}
    for kind in ("pad", "basket"):
        positions = _unique_positions(layout, kind)
        use: dict[str, list[int]] = defaultdict(list)
        for hole in sorted(layout.get("holes", []), key=lambda h: h["layout_hole"]):
            use[hole[f"{kind}_id"]].append(int(hole["layout_hole"]))
        result[kind] = [
            {"position_id": pid, "label": _position_label(positions[pid], kind), "holes": holes}
            for pid, holes in sorted(use.items(), key=lambda item: _position_sort_key(positions[item[0]]))
            if len(holes) > 1
        ]
    return result


def unique_light_tasks(layout: dict[str, Any]) -> list[dict[str, Any]]:
    """Create one light task per unique tee and basket, retaining every hole served."""
    tasks: dict[str, dict[str, Any]] = {}
    for hole in sorted(layout.get("holes", []), key=lambda h: h["layout_hole"]):
        n = int(hole["layout_hole"])
        for kind in ("pad", "basket"):
            pid = hole[f"{kind}_id"]
            task_id = f"{kind}:{pid}"
            if task_id not in tasks:
                tasks[task_id] = {"task_id": task_id, "kind": kind, "position_id": pid, "holes": []}
            tasks[task_id]["holes"].append(n)
    return list(tasks.values())


def validate_light_assignments(layout: dict[str, Any], workers: dict[str, list[str]]) -> None:
    expected = {task["task_id"] for task in unique_light_tasks(layout)}
    seen: list[str] = [task for group in workers.values() for task in group]
    duplicates = sorted({task for task in seen if seen.count(task) > 1})
    missing = sorted(expected - set(seen))
    unknown = sorted(set(seen) - expected)
    if duplicates or missing or unknown:
        raise ValueError(f"Light task coverage failed: duplicates={duplicates}; missing={missing}; unknown={unknown}")


def validate_layout(layout: dict[str, Any], *, require_active: bool = False,
                    require_playable: bool = False) -> list[str]:
    errors: list[str] = []
    holes = layout.get("holes", [])
    numbers = [int(h.get("layout_hole", -1)) for h in holes]
    expected = list(range(1, len(holes) + 1))
    if numbers != expected:
        errors.append(f"Layout hole numbers must be unique and contiguous from 1: got {numbers}")
    pads, baskets = _unique_positions(layout, "pad"), _unique_positions(layout, "basket")
    for hole in holes:
        n = hole.get("layout_hole")
        if hole.get("pad_id") not in pads:
            errors.append(f"Hole {n}: unknown pad id {hole.get('pad_id')!r}")
        if hole.get("basket_id") not in baskets:
            errors.append(f"Hole {n}: unknown basket id {hole.get('basket_id')!r}")
        if not isinstance(hole.get("note"), str):
            errors.append(f"Hole {n}: note text must be captured as a string, including an intentional blank")
        if require_playable:
            if hole.get("pairing_state") != "confirmed" or not hole.get("pairing_evidence"):
                errors.append(f"Hole {n}: tee-to-basket pairing lacks confirmation evidence")
            if hole.get("safety_state") != "verified_clear" or not hole.get("safety_evidence"):
                errors.append(f"Hole {n}: throw corridor is not verified clear")
            if hole.get("current_state_state") != "confirmed" or not hole.get("current_state_evidence"):
                errors.append(f"Hole {n}: current target/closure state lacks evidence")
            if hole.get("distance_ft") is None or not hole.get("distance_evidence"):
                errors.append(f"Hole {n}: distance lacks a captured source")
    if require_active:
        meta = layout.get("metadata", {})
        if (meta.get("status") != "Active" or meta.get("status_source") != "UDisc Layout Manager"
                or not meta.get("status_checked_at") or not meta.get("status_evidence_id")):
            errors.append("Active status requires a dated readback from UDisc Layout Manager")
    return errors


def compare_owner_plan(live_layout: dict[str, Any], owner_plan: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Return every hole-level mismatch; never silently prefer one source."""
    live = {int(h["layout_hole"]): h for h in live_layout.get("holes", [])}
    desired = {int(h["layout_hole"]): h for h in owner_plan}
    mismatches = []
    for n in sorted(set(live) | set(desired)):
        a, b = live.get(n), desired.get(n)
        compared = ("pad_id", "basket_id", "par", "note")
        different = a is None or b is None
        if not different:
            different = any(field in b and a.get(field) != b.get(field) for field in compared)
        if different:
            mismatches.append({"layout_hole": n, "live": a, "owner_plan": b})
    return mismatches


def safety_gate(layout: dict[str, Any]) -> list[str]:
    """Fail closed for safety claims unless throw and walking conflicts are evidenced."""
    errors = []
    safety = layout.get("safety_review", {})
    for field, label in (("throw_corridors", "throw corridors"), ("walking_connectors", "walking connectors"),
                         ("walk_crossings", "walking crossings"), ("night_conditions", "night conditions")):
        item = safety.get(field, {})
        if item.get("state") != "verified_clear" or not item.get("evidence_id") or not item.get("checked_at"):
            errors.append(f"{label} lack dated clear evidence")
    if safety.get("known_conflicts"):
        errors.append("Known play-area or route conflicts remain")
    return errors


def recommend_card_start(layout: dict[str, Any], *, parking: dict[str, float],
                         available_holes: list[int], other_card_holes: list[int],
                         conflict_reviews: dict[str, dict[str, dict[str, Any]]]) -> dict[str, Any]:
    """Rank starts by tee-to-parking distance only after pairwise safety is verified."""
    errors = safety_gate(layout)
    if errors:
        return {"status": "blocked_no_safety_recommendation", "reasons": errors, "candidates": []}
    if not other_card_holes:
        return {"status": "blocked_no_safety_recommendation",
                "reasons": ["Other card's active holes were not supplied for pairwise conflict review"], "candidates": []}
    pads = _unique_positions(layout, "pad")
    by_hole = {int(h["layout_hole"]): h for h in layout.get("holes", [])}
    other_pad_ids = {by_hole[n]["pad_id"] for n in other_card_holes if n in by_hole}
    candidates = []
    for n in available_holes:
        hole = by_hole.get(int(n))
        if not hole:
            continue
        pad = pads[hole["pad_id"]]
        if not all(k in pad for k in ("latitude", "longitude")):
            continue
        if pad["id"] in other_pad_ids:
            continue
        pair_reviews = conflict_reviews.get(str(n), {})
        if any(pair_reviews.get(str(other), {}).get("state") != "verified_clear"
               or not pair_reviews.get(str(other), {}).get("evidence_id") for other in other_card_holes):
            continue
        candidates.append({"layout_hole": int(n), "pad_id": pad["id"],
                           "pad_label": _position_label(pad, "pad"),
                           "tee_to_parking_m": round(haversine_m(pad, parking), 1),
                           "safety_evidence": [pair_reviews[str(other)]["evidence_id"] for other in other_card_holes]})
    if not candidates:
        return {"status": "blocked_no_safety_recommendation",
                "reasons": ["No candidate has verified clearance against every active hole of the other card"], "candidates": []}
    candidates.sort(key=lambda c: (c["tee_to_parking_m"], c["layout_hole"]))
    return {"status": "evidence_ranked_candidates", "candidates": candidates}


def haversine_m(a: dict[str, float], b: dict[str, float]) -> float:
    lat1, lon1, lat2, lon2 = map(radians, (float(a["latitude"]), float(a["longitude"]),
                                          float(b["latitude"]), float(b["longitude"])))
    dlat, dlon = lat2 - lat1, lon2 - lon1
    h = sin(dlat / 2) ** 2 + cos(lat1) * cos(lat2) * sin(dlon / 2) ** 2
    return 6_371_000 * 2 * atan2(sqrt(h), sqrt(1 - h))


def geometric_candidates(tees: list[dict[str, Any]], baskets: list[dict[str, Any]], *,
                        min_distance_ft: float = 100, max_distance_ft: float = 900) -> list[dict[str, Any]]:
    """Enumerate creative cross-course geometry ideas, explicitly non-playable."""
    result = []
    for tee in tees:
        for basket in baskets:
            meters = haversine_m(tee, basket)
            feet = meters * 3.280839895
            if min_distance_ft <= feet <= max_distance_ft:
                result.append({"pad_id": tee["id"], "basket_id": basket["id"],
                               "pad_label": tee.get("label"), "basket_label": basket.get("label"),
                               "straight_line_distance_ft": round(feet),
                               "pairing_state": "unverified", "safety_state": "unknown",
                               "recommendation_state": "geometric_candidate_only"})
    return sorted(result, key=lambda c: (c["straight_line_distance_ft"], c["pad_id"], c["basket_id"]))


def pareto_frontier(options: list[dict[str, Any]], *, minimize: tuple[str, ...],
                    maximize: tuple[str, ...] = ()) -> list[dict[str, Any]]:
    """Keep non-dominated options; does not invent weights or a single winner."""
    def dominates(a: dict[str, Any], b: dict[str, Any]) -> bool:
        no_worse = all(a[k] <= b[k] for k in minimize) and all(a[k] >= b[k] for k in maximize)
        strictly_better = any(a[k] < b[k] for k in minimize) or any(a[k] > b[k] for k in maximize)
        return no_worse and strictly_better
    return [candidate for candidate in options
            if not any(dominates(other, candidate) for other in options if other is not candidate)]


EXPLORATORY_PROFILES = {
    "flow_first": {"transition": 0.55, "reuse": 0.20, "distance_variety": 0.15, "shot_variety": 0.10},
    "balanced": {"transition": 0.30, "reuse": 0.20, "distance_variety": 0.25, "shot_variety": 0.25},
    "variety_first": {"transition": 0.15, "reuse": 0.15, "distance_variety": 0.35, "shot_variety": 0.35},
}


def _matrix_cost(matrix: dict[str, Any] | None, origin: str | None, destination: str | None) -> float | None:
    if not matrix or not origin or not destination:
        return None
    order = matrix.get("point_order", [])
    if origin not in order or destination not in order:
        return None
    rows = matrix.get("durations_min", matrix.get("distances_m", []))
    value = rows[order.index(origin)][order.index(destination)]
    return None if value is None else float(value)


def _layout_metrics(holes: list[dict[str, Any]], matrix: dict[str, Any] | None) -> dict[str, Any]:
    pads = [h["pad_id"] for h in holes]
    baskets = [h["basket_id"] for h in holes]
    distances = [float(h["distance_ft"]) for h in holes]
    # Bands are transparent comparison bins, not difficulty ratings.
    distance_bins = {"short" if d < 200 else "medium" if d < 350 else "long" for d in distances}
    shapes = {h.get("shot_shape") for h in holes if h.get("shot_shape")}
    edges = []
    missing_edges = []
    for prior, nxt in zip(holes, holes[1:]):
        cost = _matrix_cost(matrix, prior.get("basket_matrix_id"), nxt.get("pad_matrix_id"))
        if cost is None:
            missing_edges.append((prior["layout_hole"], nxt["layout_hole"]))
        else:
            edges.append(cost)
    return {
        "transition_cost": round(sum(edges), 2) if edges else None,
        "transition_edges_known": len(edges),
        "transition_edges_missing": missing_edges,
        "pad_reuse": len(pads) - len(set(pads)),
        "basket_reuse": len(baskets) - len(set(baskets)),
        "distance_band_variety": len(distance_bins),
        "shot_shape_variety": len(shapes) if shapes else None,
        "distance_ft_range": [min(distances), max(distances)] if distances else None,
        "distance_ft_mean": round(sum(distances) / len(distances), 1) if distances else None,
    }


def _profile_score(metrics: dict[str, Any], profile: dict[str, float]) -> float:
    # Scores are only for comparing options under a named exploratory profile.
    values = {
        "transition": 1 / (1 + (metrics["transition_cost"] or 0)) if metrics["transition_cost"] is not None else None,
        "reuse": 1 / (1 + metrics["pad_reuse"] + metrics["basket_reuse"]),
        "distance_variety": metrics["distance_band_variety"] / 3,
        "shot_variety": min(metrics["shot_shape_variety"] / 4, 1) if metrics["shot_shape_variety"] is not None else None,
    }
    available = [(profile[k], values[k]) for k in profile if values.get(k) is not None]
    weight = sum(w for w, _ in available)
    return sum(w * v for w, v in available) / weight if weight else 0.0


def build_layout_suggestions(slots: list[dict[str, Any]], candidates: list[dict[str, Any]], *,
                             walking_matrix: dict[str, Any] | None = None,
                             require_verified: bool = True, beam_width: int = 600,
                             limit_per_profile: int = 2) -> dict[str, Any]:
    """Build whole-round alternatives from hard-constrained hole slots.

    Without owner-approved weights it returns alternatives under three explicit,
    exploratory profiles. Pairing and throw safety are hard filters by default.
    """
    if not slots:
        raise ValueError("At least one hole slot is required")
    ordered_slots = sorted(slots, key=lambda x: int(x["layout_hole"]))
    if [int(x["layout_hole"]) for x in ordered_slots] != list(range(1, len(ordered_slots) + 1)):
        raise ValueError("Hole slots must be unique and contiguous from 1")
    options_by_hole = {}
    diagnostics = {}
    for slot in ordered_slots:
        n = int(slot["layout_hole"])
        accepted, rejected = [], {"unconfirmed_pairing": 0, "unverified_safety": 0, "constraint_mismatch": 0}
        for candidate in candidates:
            if candidate.get("layout_hole") not in (None, n):
                continue
            if slot.get("required_pad_id") and candidate.get("pad_id") != slot["required_pad_id"]:
                rejected["constraint_mismatch"] += 1
                continue
            if slot.get("required_basket_id") and candidate.get("basket_id") != slot["required_basket_id"]:
                rejected["constraint_mismatch"] += 1
                continue
            if slot.get("allowed_pad_ids") and candidate.get("pad_id") not in slot["allowed_pad_ids"]:
                rejected["constraint_mismatch"] += 1
                continue
            if slot.get("allowed_basket_ids") and candidate.get("basket_id") not in slot["allowed_basket_ids"]:
                rejected["constraint_mismatch"] += 1
                continue
            if require_verified and (candidate.get("pairing_state") != "confirmed" or not candidate.get("pairing_evidence")):
                rejected["unconfirmed_pairing"] += 1
                continue
            if require_verified and (candidate.get("safety_state") != "verified_clear" or not candidate.get("safety_evidence")):
                rejected["unverified_safety"] += 1
                continue
            if candidate.get("distance_ft") is None:
                continue
            accepted.append({**candidate, "layout_hole": n})
        options_by_hole[n] = accepted
        if not accepted:
            diagnostics[n] = rejected
    if diagnostics:
        return {"status": "no_verified_full_layout", "blocked_holes": diagnostics,
                "alternatives": [], "note": "Geometric candidates remain exploratory; no partial round was promoted."}

    alternatives = []
    profiles = EXPLORATORY_PROFILES
    for name, profile in profiles.items():
        beam: list[list[dict[str, Any]]] = [[]]
        for slot in ordered_slots:
            n = int(slot["layout_hole"])
            expanded = [state + [candidate] for state in beam for candidate in options_by_hole[n]]
            expanded.sort(key=lambda state: (-_profile_score(_layout_metrics(state, walking_matrix), profile),
                                               tuple((h["pad_id"], h["basket_id"]) for h in state)))
            beam = expanded[:max(1, beam_width)]
        ranked = []
        for state in beam:
            metrics = _layout_metrics(state, walking_matrix)
            ranked.append({"profile": name, "profile_status": "exploratory_unapproved_weights",
                           "score": round(_profile_score(metrics, profile), 5),
                           "metrics": metrics, "holes": state})
        ranked.sort(key=lambda x: (-x["score"], tuple((h["pad_id"], h["basket_id"]) for h in x["holes"])))
        alternatives.extend(ranked[:limit_per_profile])
    # A repeated sequence across profiles is one option with profile stability recorded.
    merged: dict[tuple, dict[str, Any]] = {}
    for option in alternatives:
        key = tuple((h["pad_id"], h["basket_id"]) for h in option["holes"])
        if key not in merged:
            merged[key] = {**option, "profiles": [option["profile"]]}
        else:
            merged[key]["profiles"].append(option["profile"])
    return {"status": "exploratory_alternatives", "recommendation": None,
            "weight_source": "No owner-approved weights found; all returned profiles are explicit exploratory scenarios.",
            "alternatives": list(merged.values())}


def validate_route_matrix(matrix: dict[str, Any], point_ids: list[str]) -> list[str]:
    """Reject incomplete, asymmetric, or null route evidence for selected tasks."""
    errors = []
    order = matrix.get("point_order", [])
    values = matrix.get("durations_min", matrix.get("distances_m"))
    if values is None or len(values) != len(order) or any(len(row) != len(order) for row in values):
        return ["Walking matrix dimensions do not match point_order"]
    indexes = {point: i for i, point in enumerate(order)}
    for point in point_ids:
        if point not in indexes:
            errors.append(f"No walking matrix entry for {point}")
    known = [p for p in point_ids if p in indexes]
    for a in known:
        for b in known:
            i, j = indexes[a], indexes[b]
            if values[i][j] is None:
                errors.append(f"No mapped walking path from {a} to {b}")
    return errors


def evaluate_layout(layout: dict[str, Any], *, walking_matrix: dict[str, Any] | None = None) -> dict[str, Any]:
    """Produce evidence metrics for comparison, not an ungrounded difficulty claim."""
    holes = sorted(layout.get("holes", []), key=lambda h: h["layout_hole"])
    distances = [float(h["distance_ft"]) for h in holes if h.get("distance_ft") is not None]
    pads = [h.get("pad_id") for h in holes]
    baskets = [h.get("basket_id") for h in holes]
    metrics: dict[str, Any] = {
        "hole_count": len(holes),
        "distance_coverage": f"{len(distances)}/{len(holes)}",
        "distance_ft_min": min(distances) if distances else None,
        "distance_ft_max": max(distances) if distances else None,
        "distance_ft_mean": round(sum(distances) / len(distances), 1) if distances else None,
        "unique_pads": len(set(pads)),
        "unique_baskets": len(set(baskets)),
        "pad_reuse_count": len(pads) - len(set(pads)),
        "basket_reuse_count": len(baskets) - len(set(baskets)),
        "known_shot_shapes": sorted({h["shot_shape"] for h in holes if h.get("shot_shape")}),
        "safety_gate": safety_gate(layout),
        "playable_gate": validate_layout(layout, require_playable=True),
        "status": "comparison_only",
    }
    if walking_matrix:
        selected = [x for h in holes for x in (h.get("basket_matrix_id"), h.get("next_pad_matrix_id")) if x]
        metrics["walking_gate"] = validate_route_matrix(walking_matrix, selected)
    else:
        metrics["walking_gate"] = ["No walking matrix supplied"]
    if metrics["hole_count"] and not metrics["playable_gate"] and not metrics["safety_gate"] and not metrics["walking_gate"]:
        metrics["status"] = "evidence_eligible_for_owner_review"
    return metrics


def main() -> None:
    parser = argparse.ArgumentParser(description="Evidence-gated HBNF layout utilities")
    sub = parser.add_subparsers(dest="command", required=True)
    for name in ("validate", "inventory", "reuse", "tasks", "evaluate"):
        command = sub.add_parser(name)
        command.add_argument("layout_json")
        if name == "validate":
            command.add_argument("--require-active", action="store_true")
            command.add_argument("--require-playable", action="store_true")
        if name == "evaluate":
            command.add_argument("--walking-matrix")
    diff = sub.add_parser("compare")
    diff.add_argument("comparison_json", help="JSON object with live_layout and owner_plan")
    suggest = sub.add_parser("suggest")
    suggest.add_argument("input_json", help="JSON object with slots, candidates, optional walking_matrix")
    suggest.add_argument("--allow-unverified", action="store_true", help="Keep geometric ideas exploratory")
    args = parser.parse_args()

    if args.command == "compare":
        data = json.loads(Path(args.comparison_json).read_text())
        result = compare_owner_plan(data["live_layout"], data["owner_plan"])
    elif args.command == "suggest":
        data = json.loads(Path(args.input_json).read_text())
        result = build_layout_suggestions(data["slots"], data["candidates"],
                                          walking_matrix=data.get("walking_matrix"),
                                          require_verified=not args.allow_unverified)
    else:
        layout = json.loads(Path(args.layout_json).read_text())
        if args.command == "validate":
            result = validate_layout(layout, require_active=args.require_active,
                                     require_playable=args.require_playable)
        elif args.command == "inventory":
            result = two_column_inventory(layout)
        elif args.command == "reuse":
            result = reused_positions(layout)
        elif args.command == "tasks":
            result = unique_light_tasks(layout)
        else:
            matrix = json.loads(Path(args.walking_matrix).read_text()) if args.walking_matrix else None
            result = evaluate_layout(layout, walking_matrix=matrix)
    if isinstance(result, str):
        print(result)
    else:
        print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
