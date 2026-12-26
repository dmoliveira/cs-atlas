# Can the cheapest first hop lead to an expensive journey?

A student is choosing a route from a campus server to an archive. The nearest relay responds in one millisecond, but its onward connection crosses a slow link. A relay three milliseconds away offers a much faster second leg. How can a router compare complete routes without enumerating every walk around a network containing cycles?

## Write down the cost being minimized

Represent each location as a vertex and each permitted direction of travel as an edge. Attach a nonnegative delay to every edge. Assume the delays are fixed during this calculation and that the cost of a route is the sum of its edge delays. If one direction has a different cost, give it a separate edge.

For a choice between S → A → T with weights 1 and 12 and S → B → T with weights 3 and 4, the complete costs are 13 and 7 ms. Comparing just the first edge chooses A. Counting edges leaves the two tied. Adding the specified weights gives a decision that matches the objective.

The additive assumption is doing real work. A route’s sustainable rate may depend on its slowest link, and traffic can make queueing time depend on other users. If the question changes from minimum travel time to maximum sustainable rate, the scoring rule has to change with it.

## Keep the best route found so far

Begin with distance zero at S and an unknown distance, written ∞, at every other vertex. Whenever you have a route to u of cost d, an edge from u to v with weight w gives a candidate route to v costing d + w. If that candidate improves v’s saved distance, replace it and record u as the predecessor. This update is called **relaxation**.

For nonnegative weights, repeatedly select the unfinalized vertex with the smallest tentative distance, finalize it and relax its outgoing edges. This is Dijkstra’s algorithm. It chooses the smallest accumulated route cost among all current candidates. Keep that distinction in mind when a tempting nearby edge appears.

Why is finalization safe? Imagine a cheaper route to the chosen vertex. Find the first vertex on that route outside the finalized region. Its predecessor has already offered the cost of reaching it. Because the remaining edges cost at least zero, that offer would be cheaper than the chosen distance. The selection rule would have taken that smaller candidate first. Once the smallest remaining value is infinite, no further vertex is reachable from the start.

## Follow a route that gets cheaper three times

Use directed links S→A 2, S→B 6, S→T 15, A→B 1, A→T 9, B→C 2, B→T 7 and C→T 1. All weights are milliseconds. At each step record the best known totals after processing the newly finalized vertex.

| Finalize | A | B | C | T |
| --- | --- | --- | --- | --- |
| S at 0 | 2 | 6 | ∞ | 15 |
| A at 2 | 2 | 3 | ∞ | 11 |
| B at 3 | 2 | 3 | 5 | 10 |
| C at 5 | 2 | 3 | 5 | 6 |
| T at 6 | 2 | 3 | 5 | 6 |

T was discovered immediately but its route improved three times. Follow predecessors backward from T to C, B, A and S. Adding 2 + 1 + 2 + 1 verifies the final cost of 6 ms. If the only question concerns T, stopping when T is finalized is sufficient.

## An early stop at the destination

A routing program sees a direct edge from S to T of cost 15 in the graph above.

1. The first relaxation records a possible route to T costing 15.
2. Because T has been discovered, the distance 15 is final.
3. The program can stop without processing A.

### Feedback

1. The direct edge provides a genuine route and thus an upper bound on the minimum cost.
2. **First error.** Discovery only records a candidate. There is still a vertex A with distance 2 that can lead to a cheaper route.
3. Processing A immediately improves T to 11. Later steps reduce the cost further to 6. Wait until T is the smallest unfinalized candidate.

## Price a temporary detour

In the worked network, the C→T delay increases from 1 to an unknown nonnegative x. All other links keep their delays. Find the best route as a function of x. Identify a value at which there are two equally good routes and decide what to do if ties should favor fewer hops. Explain whether increasing that single weight could ever produce a shorter optimum than before.

### Hint

Separate routes that use C→T from those that avoid it. Calculate the cheapest route within each group before comparing them.

### Solution

The cheapest route to C costs 5, so the best route through C costs 5 + x. Avoiding C, the best choice is S → A → B → T for 2 + 1 + 7 = 10. The route through A straight to T costs 11, and the direct route costs 15.

For x below 5, take C. At x = 5 both routes cost 10, and the route avoiding C uses three hops instead of four. Above 5 use the three-hop route. Raising an edge weight cannot reduce any existing route’s cost. The minimum over those routes therefore cannot decrease when the graph stays otherwise unchanged.
