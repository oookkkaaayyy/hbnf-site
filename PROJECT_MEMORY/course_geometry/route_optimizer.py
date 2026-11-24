#!/usr/bin/env python3
"""Optimize marker routes using a saved walking matrix.

Request JSON:
{
  "points": ["feature_id|point_id", "..."],
  "start": "feature_id|point_id",
  "end": "feature_id|point_id",  // optional, defaults to start
  "people": 1                   // 1 or 2
}

Use walking_time_matrix.json to minimize estimated minutes, or
walking_distance_matrix.json to minimize meters. The deterministic heuristic
returns a best-found route, not a global-optimality proof. Null paths fail
with a clear disconnected-network diagnostic.
"""
import argparse
import json
from pathlib import Path


def load_matrix(path):
    data = json.loads(Path(path).read_text())
    keys = data["point_order"]
    rows = data.get("durations_min", data.get("distances_m"))
    if rows is None:
        raise ValueError("Matrix must contain durations_min or distances_m")
    unit = "estimated_time_min" if "durations_min" in data else "distance_m"
    matrix = {a: {b: rows[i][j] for j, b in enumerate(keys)}
              for i, a in enumerate(keys)}
    return matrix, unit


def cost_between(matrix, a, b):
    value = matrix[a][b]
    if value is None:
        raise ValueError(f"No mapped walking path from {a} to {b}")
    return float(value)


def route_cost(matrix, start, tasks, end):
    path = [start, *tasks, end]
    return sum(cost_between(matrix, a, b) for a, b in zip(path, path[1:]))


def improve_two_opt(matrix, start, tasks, end):
    tasks = list(tasks)
    changed = True
    while changed:
        changed = False
        best_cost = route_cost(matrix, start, tasks, end)
        best = tasks
        for i in range(len(tasks)):
            for j in range(i + 1, len(tasks)):
                trial = tasks[:i] + list(reversed(tasks[i:j + 1])) + tasks[j + 1:]
                cost = route_cost(matrix, start, trial, end)
                if cost + 1e-7 < best_cost:
                    best_cost, best, changed = cost, trial, True
        tasks = best
    return tasks


def best_route(matrix, start, tasks, end):
    tasks = sorted(set(tasks) - {start, end})
    if not tasks:
        return [], route_cost(matrix, start, [], end)
    best = None
    for first in tasks:
        remaining = set(tasks) - {first}
        order = [first]
        here = first
        while remaining:
            nxt = min(remaining, key=lambda x: (cost_between(matrix, here, x), x))
            order.append(nxt)
            remaining.remove(nxt)
            here = nxt
        order = improve_two_opt(matrix, start, order, end)
        cost = route_cost(matrix, start, order, end)
        candidate = (cost, order)
        if best is None or candidate < best:
            best = candidate
    return best[1], best[0]


def split_two_people(matrix, start, tasks, end):
    tasks = sorted(set(tasks) - {start, end})
    if not tasks:
        return [([], 0.0), ([], 0.0)]
    candidates = []

    tour, _ = best_route(matrix, start, tasks, end)
    for cut in range(len(tour) + 1):
        a, ca = best_route(matrix, start, tour[:cut], end)
        b, cb = best_route(matrix, start, tour[cut:], end)
        candidates.append((max(ca, cb), ca + cb, a, b))

    # Farthest-seed partitions explore geographically separated work areas.
    if len(tasks) <= 30:
        for i, seed_a in enumerate(tasks):
            for seed_b in tasks[i + 1:]:
                left, right = [], []
                for point in tasks:
                    if point == seed_a:
                        left.append(point)
                    elif point == seed_b:
                        right.append(point)
                    elif cost_between(matrix, point, seed_a) <= cost_between(matrix, point, seed_b):
                        left.append(point)
                    else:
                        right.append(point)
                a, ca = best_route(matrix, start, left, end)
                b, cb = best_route(matrix, start, right, end)
                candidates.append((max(ca, cb), ca + cb, a, b))

    best = min(candidates, key=lambda c: (c[0], c[1], c[2], c[3]))
    routes = [list(best[2]), list(best[3])]

    # Reassign and swap tasks while the maximum worker cost improves.
    for _ in range(20):
        current = [best_route(matrix, start, route, end)[0] for route in routes]
        costs = [route_cost(matrix, start, route, end) for route in current]
        best_neighbor = (max(costs), sum(costs), current)
        left, right = current
        for source, target, direction in ((left, right, 0), (right, left, 1)):
            for point in source:
                remainder = [x for x in source if x != point]
                moved = target + [point]
                trial = [remainder, moved] if direction == 0 else [moved, remainder]
                ordered = [best_route(matrix, start, group, end) for group in trial]
                score = (max(x[1] for x in ordered), sum(x[1] for x in ordered))
                if score < best_neighbor[:2]:
                    best_neighbor = (*score, [x[0] for x in ordered])
        for p0 in left:
            for p1 in right:
                a = [p1 if x == p0 else x for x in left]
                b = [p0 if x == p1 else x for x in right]
                ordered = [best_route(matrix, start, group, end) for group in (a, b)]
                score = (max(x[1] for x in ordered), sum(x[1] for x in ordered))
                if score < best_neighbor[:2]:
                    best_neighbor = (*score, [x[0] for x in ordered])
        if best_neighbor[2] == current:
            break
        routes = best_neighbor[2]

    return [(route, route_cost(matrix, start, route, end)) for route in routes]


def optimize(matrix, unit, request):
    start = request["start"]
    end = request.get("end", start)
    tasks = list(dict.fromkeys(request["points"]))
    for key in [start, end, *tasks]:
        if key not in matrix:
            raise ValueError(f"Unknown captured point: {key}")
    for key in [end, *tasks]:
        if matrix[start][key] is None:
            raise ValueError(f"Selected point {key} is disconnected from start {start}")

    people = int(request.get("people", 1))
    if people == 1:
        route, cost = best_route(matrix, start, tasks, end)
        return {"people": 1, "objective": unit,
                "method": "multi-start nearest neighbor + 2-opt",
                "route": route, unit: round(cost, 2)}
    if people == 2:
        routes = split_two_people(matrix, start, tasks, end)
        costs = [round(route[1], 2) for route in routes]
        makespan = "estimated_finish_time_min" if unit == "estimated_time_min" else "makespan_m"
        combined = "combined_estimated_time_min" if unit == "estimated_time_min" else "combined_distance_m"
        return {"people": 2, "objective": unit,
                "method": "tour cuts + farthest-seed partitions + local moves/swaps",
                "routes": [{"route": route[0], unit: cost}
                           for route, cost in zip(routes, costs)],
                makespan: max(costs), combined: round(sum(costs), 2)}
    raise ValueError("people must be 1 or 2")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--matrix", required=True,
                        help="walking_time_matrix.json for estimated minutes or walking_distance_matrix.json for meters")
    parser.add_argument("--request", required=True)
    args = parser.parse_args()
    try:
        matrix, unit = load_matrix(args.matrix)
        request = json.loads(Path(args.request).read_text())
        result = optimize(matrix, unit, request)
    except (ValueError, KeyError) as exc:
        parser.error(str(exc))
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
