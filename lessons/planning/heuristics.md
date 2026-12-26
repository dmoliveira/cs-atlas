# How can a search use a guess and still guarantee a shortest route?

A robot must navigate a warehouse grid. A blind search explores every direction, including aisles leading away from the target. A second program aims straight at the goal and gets trapped behind a long wall. Can a planner use a distance estimate to prioritize work while keeping a proof that the returned route costs as little as possible?

## Add a lower bound to the path already paid for

For a state s, let g(s) be the cost of a route found from the start and h(s) an estimate of the remaining cost. A* prioritizes the smallest f(s) = g(s) + h(s) among its frontier entries. When a route improves the known cost to a state, record the new g and parent and put the improved candidate on the frontier. Ignore obsolete entries with worse stored costs.

A heuristic is **admissible** if it never exceeds the true minimum cost still required. An especially useful construction solves an easier version of the problem. On a grid with horizontal and vertical unit moves, remove the walls. The cheapest unobstructed distance from (x, y) to (u, v) is the Manhattan distance, |x − u| + |y − v|. Restoring walls can only remove routes, so that number remains a lower bound.

A zero estimate is also admissible for nonnegative costs. A* with that choice orders candidates by cost so far, reproducing uniform-cost search. A tighter lower bound can reduce irrelevant expansions. The effort spent computing the bound must still be included when measuring the overall search.

## Know when a state can stay closed

A **consistent** heuristic satisfies h(u) ≤ cost(u, v) + h(v) for every edge and has h(goal) = 0. Along a route, adding one edge cannot decrease its f value. For Manhattan distance a single legal unit step changes the estimate by at most one, proving this inequality.

One way to see the consequence is to define adjusted edge weights c′(u, v) = c(u, v) + h(v) − h(u). Consistency makes each adjusted weight nonnegative. Summing along a path cancels the interior heuristic terms. Its adjusted cost becomes g(v) + h(v) − h(start), exactly the A* priority minus a constant. The usual nonnegative shortest-path finalization proof now applies.

For an admissible but inconsistent heuristic, a graph search may need to reopen an expanded state after finding a cheaper route. Also distinguish discovering a goal from removing it as the minimum valid frontier entry. The first route you encounter to the goal can still be expensive.

## Expand a frontier with two competing routes

Consider directed edges S→A costing 2, S→B costing 2, A→G costing 9, B→C costing 2 and C→G costing 2. Use heuristic values S = 4, A = 2, B = 4, C = 2 and G = 0. Write entries as name followed by g + h.

| Remove | New or improved entries | Next smallest priority | Observation |
| --- | --- | --- | --- |
| S | A 2+2, B 2+4 | A at 4 | Explore A first |
| A | G 11+0 | B at 6 | First goal expensive |
| B | C 4+2 | C at 6 | Alternative still possible |
| C | G 6+0 | G at 6 | Replace goal parent |
| G | None | Finish | Route costs 6 |

A’s estimate is optimistic by seven, which leads to an extra expansion. It is still a valid lower bound. The path S → B → C → G costs six. Returning when G was first inserted would have paid eleven. Verify consistency by checking the inequality on all five directed edges.

## A diagonal move changes the proof

A map now permits a diagonal move from (0, 0) to (1, 1) costing √2.

1. The displacement is one row and one column, so the Manhattan estimate is two.
2. A path of two straight moves remains legal and costs two.
3. This confirms that the Manhattan estimate never exceeds the cheapest legal cost.

### Feedback

1. The sum of the absolute coordinate differences is 1 + 1. This still computes Manhattan distance correctly.
2. A feasible path supplies an upper bound on the optimum. Its existence alone gives no lower bound.
3. **First error.** One diagonal covers both differences for √2, which is less than two. The heuristic already overestimates on this single example. The relaxation must preserve the new shortcut.

## Derive a bound for an eight-direction grid

Horizontal and vertical moves cost one, diagonal moves cost √2. Ignore obstacles when constructing the estimate. Derive the exact obstacle-free cost between points whose absolute coordinate differences are a and b. Apply it to (1, 2) and (6, 5). Justify consistency after obstacles remove some moves while leaving all other costs unchanged.

### Hint

Use as many diagonal moves as can decrease both differences together. For a lower bound, count required progress along the larger axis and the additional cost of progress on the smaller one.

### Solution

Let M = max(a, b) and m = min(a, b). Take m diagonals and M − m straight steps. The cost is M + (√2 − 1)m. A lower-bound proof assigns weight one to progress along the larger required axis and √2 − 1 to progress along the smaller. No straight or diagonal move gains more weighted progress than it costs. The proposed path attains that bound.

For differences five and three the estimate is 2 + 3√2. The obstacle-free distance obeys the triangle inequality along every retained edge. Taking that edge and then an optimal unobstructed path is one possible unobstructed route, proving consistency.
