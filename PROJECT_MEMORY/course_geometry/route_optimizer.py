#!/usr/bin/env python3
"""Optimize walking routes over walking_distance_matrix.json.

Request JSON:
{
  "points": ["feature_id|point_id", "..."],
  "start": "feature_id|point_id",
  "end": "feature_id|point_id",  # optional, defaults to start
  "people": 1                   # 1 or 2
}

Distances are meters. The solver returns a deterministic heuristic best-found
route, not a global-optimality guarantee. Null graph distances are rejected.
"""
import argparse
import json
from pathlib import Path


def load_matrix(path):
    data = json.loads(Path(path).read_text())
    keys = data["point_order"]
    rows = data["distances_m"]
    return {a: {b: rows[i][j] for j, b in enumerate(keys)}
            for i, a in enumerate(keys)}


def distance(matrix, a, b):
    value = matrix[a][b]
    if value is None:
        raise ValueError(f"No mapped walking path from {a} to {b}")
    return float(value)


def route_cost(matrix, start, tasks, end):
    path = [start, *tasks, end]
    return sum(distance(matrix, a, b) for a, b in zip(path, path[1:]))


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
            nxt = min(remaining, key=lambda x: (distance(matrix, here, x), x))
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
        a, da = best_route(matrix, start, tour[:cut], end)
        b, db = best_route(matrix, start, tour[cut:], end)
        candidates.append((max(da, db), da + db, a, b))

    if len(tasks) <= 30:
        for i, seed_a in enumerate(tasks):
            for seed_b in tasks[i + 1:]:
                left, right = [], []
                for point in tasks:
                    if point == seed_a:
                        left.append(point)
                    elif point == seed_b:
                        right.append(point)
                    elif distance(matrix, point, seed_a) <= distance(matrix, point, seed_b):
                        left.append(point)
                    else:
                        right.append(point)
                a, da = best_route(matrix, start, left, end)
                b, db = best_route(matrix, start, right, end)
                candidates.append((max(da, db), da + db, a, b))

    best = min(candidates, key=lambda c: (c[0], c[1], c[2], c[3]))
    routes = [list(best[2]), list(best[3])]

    for _ in range(20):
        current = [best_route(matrix, start, route, end)[0] for route in routes]
        costs = [route_cost(matrix, start, route, end) for route in current]
        best_neighbor = (max(costs), sum(costs), current)
        left, right = current
        for source, target, direction in ((left, right, 0), (right, left, 1)):
            for point in source:
                a = [x for x in source if x != point]
                b = target + [point]
                trial = [a, b] if direction == 0 else [b, a]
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


def optimize(matrix, request):
    start = request["start"]
    end = request.get("end", start)
    tasks = list(dict.fromkeys(request["points"]))
    for key in [start, end, *tasks]:
        if key not in matrix:
            raise ValueError(f"Unknown captured point: {key}")
    people = int(request.get("people", 1))
    for key in [end, *tasks]:
        if matrix[start][key] is None:
            raise ValueError(f"Selected point {key} is disconnected from start {start}")
    if people == 1:
        route, cost = best_route(matrix, start, tasks, end)
        return {"people": 1, "method": "multi-start nearest neighbor + 2-opt",
                "route": route, "distance_m": round(cost, 1)}
    if people == 2:
        routes = split_two_people(matrix, start, tasks, end)
        distances = [round(route[1], 1) for route in routes]
        return {"people": 2,
                "method": "tour cuts + farthest-seed partitions + local moves/swaps",
                "routes": [{"route": route[0], "distance_m": dist}
                           for route, dist in zip(routes, distances)],
                "makespan_m": max(distances),
                "combined_distance_m": round(sum(distances), 1)}
    raise ValueError("people must be 1 or 2")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--matrix", required=True)
    parser.add_argument("--request", required=True)
    args = parser.parse_args()
    matrix = load_matrix(args.matrix)
    request = json.loads(Path(args.request).read_text())
    try:
        result = optimize(matrix, request)
    except ValueError as exc:
        parser.error(str(exc))
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
