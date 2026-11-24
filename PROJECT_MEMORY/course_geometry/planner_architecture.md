# HBNF course planner architecture

## Separate data layers

1. Course geometry: stable UDisc point IDs, labels, coordinates, point type, source precision, and public elevation context. Current capture is partial.
2. Layout definitions: per-round selection of eligible tee and target positions. Store chosen combinations separately from physical geometry.
3. Round state: current basket placements and temporary changes, with dates and provenance. Do not fold frequent changes into the stable geometry layer.
4. Walking network: dated pedestrian graph, point connectors, route distances, and unresolved access/crossing flags.

## Available computations

- 86 observed same-feature tee/target combinations have direct horizontal distance and EPQS elevation delta.
- For any selected set of marker positions, the route optimizer computes one-person shortest visitation order and a two-person split minimizing the longer worker route using deterministic multi-start heuristics.
- The walking matrix is graph-based. Null distances expose disconnected components. Straight connectors are flagged and are not proof of safe access.

## Layout recommendation inputs

Before a recommendation can be treated as playable, the planner needs UDisc point activity/status and valid tee-to-target pairing constraints. It should then compute throw length, elevation delta, transitions between holes, reuse, and route cost. Safety and obstacle scores require verified physical features and throw corridors; no score should be fabricated where those data are absent.

## Default optimization behavior

- Reject inactive or invalid point combinations when status is known.
- Penalize long or disconnected walking transitions, excessive reuse, and unusual throw lengths.
- Reward variation and a reasonable spread of distances/elevation while preserving safe flow.
- Keep component scores, input provenance, and warnings visible in the generated planning record.
- For route guides, use the actual chosen tee/target set plus a specified start/end location. The two-person objective is the minimum makespan: minimize the larger of the two workers' total walking distances.
- Route orders are heuristic best-found results, not a proof of global optimality. Every unmapped connector and disconnected transition stays visible as a diagnostic.

Weights and safety constraints remain unset rather than inventing owner preferences.
