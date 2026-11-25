"""Deterministic light-placement route optimizer with checked task coverage."""
from __future__ import annotations

from typing import Any

HBNF_GOLDENWEST_START = "osm_parking:187489243"


def matrix_map(matrix: dict[str, Any]) -> dict[str, dict[str, float | None]]:
    keys = matrix["point_order"]
    rows = matrix.get("durations_min", matrix.get("distances_m"))
    if rows is None or len(rows) != len(keys) or any(len(row) != len(keys) for row in rows):
        raise ValueError("Walking matrix dimensions do not match point_order")
    return {a: {b: rows[i][j] for j, b in enumerate(keys)} for i, a in enumerate(keys)}


def _edge_cost(matrix, a, b):
    if a not in matrix or b not in matrix[a] or matrix[a][b] is None:
        raise ValueError(f"No mapped walking path from {a} to {b}")
    return float(matrix[a][b])


def _cost(matrix, start, tasks, end, by_id, services):
    points = [start, *[by_id[t]["point_id"] for t in tasks], end]
    travel = sum(_edge_cost(matrix, a, b) for a, b in zip(points, points[1:]))
    service = sum(float(services.get(t, 0)) for t in tasks)
    return travel + service, travel, service


def _route(matrix, start, tasks, end, by_id, services):
    remaining = set(tasks)
    if not remaining:
        return [], _cost(matrix, start, [], end, by_id, services)
    best = None
    # Multi-start nearest-neighbor, then 2-opt. Ties are deterministic.
    for first in sorted(remaining):
        left = set(remaining)
        left.remove(first)
        order = [first]
        while left:
            here = by_id[order[-1]]["point_id"]
            next_task = min(left, key=lambda t: (_edge_cost(matrix, here, by_id[t]["point_id"]), t))
            order.append(next_task)
            left.remove(next_task)
        changed = True
        while changed:
            changed = False
            current = _cost(matrix, start, order, end, by_id, services)[0]
            winner = order
            for i in range(len(order)):
                for j in range(i + 1, len(order)):
                    trial = order[:i] + list(reversed(order[i:j + 1])) + order[j + 1:]
                    value = _cost(matrix, start, trial, end, by_id, services)[0]
                    if value + 1e-9 < current:
                        current, winner, changed = value, trial, True
            order = winner
        value = _cost(matrix, start, order, end, by_id, services)
        candidate = (value[0], tuple(order), order, value)
        if best is None or candidate[:2] < best[:2]:
            best = candidate
    return best[2], best[3]


def _two_person_split(matrix, tasks, start, end, by_id, services):
    all_tasks = sorted(tasks)
    full_tour, _ = _route(matrix, start, all_tasks, end, by_id, services)
    partitions = []
    for cut in range(len(full_tour) + 1):
        partitions.append((set(full_tour[:cut]), set(full_tour[cut:])))
    # Farthest-seed partitions explore geographically distinct work areas.
    for i, a in enumerate(all_tasks):
        for b in all_tasks[i + 1:]:
            left, right = {a}, {b}
            pa, pb = by_id[a]["point_id"], by_id[b]["point_id"]
            for task in all_tasks:
                if task in (a, b):
                    continue
                point = by_id[task]["point_id"]
                if _edge_cost(matrix, point, pa) <= _edge_cost(matrix, point, pb):
                    left.add(task)
                else:
                    right.add(task)
            partitions.append((left, right))
    best = None
    for left, right in partitions:
        ra, ca = _route(matrix, start, sorted(left), end, by_id, services)
        rb, cb = _route(matrix, start, sorted(right), end, by_id, services)
        key = (max(ca[0], cb[0]), ca[0] + cb[0], tuple(ra), tuple(rb))
        if best is None or key < best[0]:
            best = (key, [ra, rb], [ca, cb])
    routes, costs = best[1], best[2]
    # A bounded local-move pass improves the worst worker without an unbounded search.
    for _ in range(3):
        current_key = (max(c[0] for c in costs), sum(c[0] for c in costs))
        improved = None
        for source in (0, 1):
            target = 1 - source
            for task in list(routes[source]):
                groups = [set(routes[0]), set(routes[1])]
                groups[source].remove(task)
                groups[target].add(task)
                ordered = [_route(matrix, start, sorted(group), end, by_id, services) for group in groups]
                key = (max(item[1][0] for item in ordered), sum(item[1][0] for item in ordered))
                if key < current_key and (improved is None or key < improved[0]):
                    improved = (key, [item[0] for item in ordered], [item[1] for item in ordered])
        if improved is None:
            break
        _, routes, costs = improved
    return routes, costs


def optimize_light_guide(matrix_json: dict[str, Any], tasks: list[dict[str, Any]], *,
                         people: int, start: str = HBNF_GOLDENWEST_START,
                         end: str | None = None,
                         service_minutes: dict[str, float] | None = None) -> dict[str, Any]:
    """Route every unique placement once; minimize one route or two-person makespan."""
    if people not in (1, 2):
        raise ValueError("people must be 1 or 2")
    if start != HBNF_GOLDENWEST_START:
        raise ValueError("HBNF light routes must start at the owner-approved Goldenwest course lot")
    end = end or start
    ids = [task.get("task_id") for task in tasks]
    if any(not value for value in ids) or len(ids) != len(set(ids)):
        raise ValueError("Placement task IDs must be present and unique")
    by_id = {task["task_id"]: task for task in tasks}
    matrix = matrix_map(matrix_json)
    if start not in matrix or end not in matrix:
        raise ValueError("Route start/end is absent from the walking matrix")
    services = service_minutes or {}
    unknown_services = set(services) - set(by_id)
    if unknown_services:
        raise ValueError(f"Service-time entries reference unknown tasks: {sorted(unknown_services)}")
    for task in tasks:
        if task.get("point_id") not in matrix:
            raise ValueError(f"Placement point missing from walking matrix: {task.get('point_id')}")
        if float(services.get(task["task_id"], 0)) < 0:
            raise ValueError("Placement service times cannot be negative")
    task_ids = list(by_id)
    if people == 1:
        route_ids, cost = _route(matrix, start, task_ids, end, by_id, services)
        route_sets = [route_ids]
        costs = [cost]
    else:
        route_sets, costs = _two_person_split(matrix, task_ids, start, end, by_id, services)
    seen = [task_id for route in route_sets for task_id in route]
    if sorted(seen) != sorted(task_ids) or len(seen) != len(set(seen)):
        raise AssertionError("Internal route coverage check failed")
    out_routes = []
    for route, cost in zip(route_sets, costs):
        out_routes.append({"stops": [{"task_id": task_id, **by_id[task_id]} for task_id in route],
                           "travel_cost": round(cost[1], 2), "placement_service_cost": round(cost[2], 2),
                           "total_estimated_cost": round(cost[0], 2)})
    return {"people": people,
            "objective": "minimize estimated makespan including placement time" if service_minutes else "minimize estimated walking travel; placement time not measured",
            "method": "multi-start nearest-neighbor + 2-opt; two-person farthest-seed partitions + bounded moves" if people == 2 else "multi-start nearest-neighbor + 2-opt",
            "task_count": len(task_ids), "coverage": "each unique placement assigned exactly once",
            "routes": out_routes,
            "estimated_makespan": round(max(c[0] for c in costs), 2) if people == 2 else round(costs[0][0], 2)}
