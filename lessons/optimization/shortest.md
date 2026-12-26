# What if a route becomes cheaper after you have marked its destination complete?

A network planner assigns each route a cost for using capacity. Some connections give a credit for returning a reusable container. An edge can therefore have negative cost even though travel still takes positive time. A shortest-path routine built for delay measurements marks a vertex final and later finds a cheaper route to it. Which part of the proof no longer works?

## Keep the relaxation rule and reconsider finality

For an edge u → v of weight w, a finite distance estimate d(u) represents a route already found from the source to u. Appending the edge gives a candidate of cost d(u) + w. If it is smaller than d(v), save the new cost and remember u as the predecessor. This is **relaxation**. Initialize the source to zero and every other vertex to infinity.

Each finite estimate describes a real walk under the model. It is an upper bound on the best attainable cost. Relaxation improves that bound, even when an edge is negative. The problem is deciding when no future improvement can occur.

Use edges S→A costing 2, S→B costing 5 and B→A costing −6. A rule that finalizes the smallest tentative distance would choose A at 2 before examining B. Yet the route through B costs −1. Paying more initially allowed a later credit. Nonnegative edges were essential to the earlier argument that a longer prefix could never lead to a cheaper final answer.

## Bound the number of edges in a candidate walk

Let Dₖ(v) be the smallest cost of reaching v with at most k edges. Begin with D₀(S) = 0 and all other entries infinite. At the next layer either keep a route already using at most k edges or append one final edge to an earlier route.

~~~text
Dₖ₊₁(v) = min( Dₖ(v), min over u→v of Dₖ(u) + w(u,v) )
~~~

To trace these exact layers, compute a fresh row from the preceding row. An in-place pass can carry a new improvement through several edges at once, so its intermediate values depend on edge order. Both ideas appear in implementations of Bellman–Ford relaxation.

If no negative-cost cycle is reachable, a repeated vertex along a walk encloses a cycle of nonnegative total weight. Removing the cycle does not increase the cost. A minimum-cost reachable destination can therefore be reached by a simple path, using at most V − 1 edges for V vertices. One additional improving pass after that bound signals a reachable negative cycle under exact arithmetic.

## Trace a credit that reaches a later destination

Add edges A→T of weight 3 and B→T of weight 2 to the earlier graph. Use one fresh row per edge budget. A new value may depend only on the preceding row, even when that row already contains an improved value elsewhere.

| Edge budget | S | A | B | T |
| --- | --- | --- | --- | --- |
| 0 | 0 | ∞ | ∞ | ∞ |
| 1 | 0 | 2 | 5 | ∞ |
| 2 | 0 | −1 | 5 | 5 |
| 3 | 0 | −1 | 5 | 2 |
| 4 | 0 | −1 | 5 | 2 |

At budget two, T can be reached for five via A or seven via B. The newly improved A costs −1 but reaching it that way already used two edges. Its improvement reaches T in the next row. The path S → B → A → T costs 5 − 6 + 3 = 2. The final unchanged row confirms convergence.

## A negative edge mistaken for a cycle

A reviewer examines the graph from the table.

1. The edge B→A has negative weight, so the graph must contain a negative cycle.
2. Routes to A can therefore become arbitrarily cheap.
3. No finite minimum exists for T.

### Feedback

1. **First error.** A cycle requires a route back to a previously visited vertex. There is no way from A back to B here. The graph is acyclic.
2. The credit is available only once along this route. The best cost to A is −1.
3. T has a finite minimum of two. Negative edges are compatible with finite optima when repeated negative-cost cycles cannot affect the destination.

## Detect which destinations lose a finite minimum

Add an edge A→B of weight 4 and a new vertex U with only an incoming edge S→U of weight 8. Allow repeated vertices in routes. Identify every destination whose cost can now decrease without bound and give a finite answer for the others. Explain why a single flag saying “negative cycle found” is insufficient for a destination-specific query.

### Hint

Add the weights around A → B → A. Start at S, enter the cycle, repeat it any number of times and ask which vertices remain reachable after leaving it.

### Solution

The cycle costs 4 − 6 = −2. It is reachable from S. Each extra lap saves two more units, so walks to A and B have no finite lower bound. T is reachable from the cycle and inherits the same problem. For example, S → A, followed by k laps and then A → T, costs 5 − 2k.

No edge leads back to S or from the cycle to U. The source’s minimum is zero and U’s is eight. A cycle affects a particular source-to-destination query only when it is reachable from the source and the destination is reachable from it.
