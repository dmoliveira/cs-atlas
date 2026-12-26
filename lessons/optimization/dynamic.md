# How can a planner recover the cheapest route without enumerating every journey?

A shuttle travels through numbered stops on a one-way line. From any stop it can advance one or two positions. Landing at a stop incurs a cost. Several different journeys reach the same intermediate stop before sharing the rest of the trip. Can you exploit that overlap to find an optimal route and still explain which stops the shuttle should visit?

## Give a table entry a precise meaning

Let D(i) be the minimum total landing cost of reaching stop i from stop zero. The start is free. The table represents the best route that ends at a specific stop, regardless of which route might eventually be best for the whole line. This definition determines the initial entries. D(0) = 0 and D(1) = cost(1) when that stop exists.

Every route to i ≥ 2 ends with a move from i − 1 or i − 2. Both cases pay the same final landing cost. Among routes arriving from i − 1, the cheapest one uses an optimal prefix to i − 1. Otherwise we could replace the prefix by a cheaper one and improve the full route. The same reasoning holds for i − 2.

~~~text
D(i) = cost(i) + min(D(i − 1), D(i − 2))
~~~

This **recurrence** is a claim about all feasible routes. It depends on the cost of the final move being independent of earlier history. If two long jumps in a row were forbidden, the stop number alone would not tell us which moves remain legal. The state would need to remember the previous jump length.

## Compute forward and reconstruct backward

A direct recursive computation can ask for D(i − 2) once from the current call and again from inside D(i − 1). Repeated overlap creates many identical calls. Memoization stores each solved answer for future calls. A bottom-up table instead fills stops in increasing order so both required entries are ready.

~~~js
function shuttle(cost) {
  const best = [0], parent = [-1]
  for (let i = 1; i < cost.length; i++) {
    let from = i - 1
    if (i >= 2 && best[i - 2] <= best[from]) from = i - 2
    best[i] = cost[i] + best[from]
    parent[i] = from
  }
  const path = []
  for (let i = cost.length - 1; i >= 0; i = parent[i]) path.push(i)
  return { total: best.at(-1), path: path.reverse() }
}
~~~

~~~try
// Increase the cost of stop four. At what cost does it disappear from the chosen route? Check the tie rule.
console.log(shuttle([0, 4, 2, 7, 3, 1, 6]))
~~~

Use a nonempty cost array containing a dummy zero at index zero. Equal predecessor costs favor the longer jump. Each of n stops uses constant work and the table uses linear space. If only the final cost matters, two previous costs suffice. The parent array supplies a witness for the actual route, useful when someone must follow or audit the recommendation.

## Solve a six-stop trip

Use costs [0, 4, 2, 7, 3, 1, 6]. Write the best earlier cost before adding the landing cost. Trace the chosen parent at every stop, even those the final route will skip.

| Stop | Cost | Prior best choices | Parent | Total |
| --- | --- | --- | --- | --- |
| 0 | 0 | Start | None | 0 |
| 1 | 4 | 0 | 0 | 4 |
| 2 | 2 | 4 or 0 | 0 | 2 |
| 3 | 7 | 2 or 4 | 2 | 9 |
| 4 | 3 | 9 or 2 | 2 | 5 |
| 5 | 1 | 5 or 9 | 4 | 6 |
| 6 | 6 | 6 or 5 | 4 | 11 |

Walk back from 6 to 4, then 2 and 0. Reverse the chain to obtain 0 → 2 → 4 → 6. Every move has length two. The costs of the visited stops sum to 2 + 3 + 6 = 11. This check confirms the witness is feasible and matches the objective computed by the recurrence.

## A promising but incomplete state

A new rule prohibits two consecutive jumps of length two.

1. The original D(i) still describes a cheapest cost to stop i if we enforce the rule along each candidate route.
2. The cheapest prefix is always enough information to decide whether a two-step jump is available next.
3. We can keep the original recurrence and check the last chosen parent when making a jump.

### Feedback

1. The minimum over legal routes to a stop is a meaningful quantity. The question is whether it captures every useful future possibility.
2. **First error.** A slightly more expensive prefix ending in a short jump can permit a long jump that the cheapest prefix forbids. Both possibilities must remain represented.
3. Checking only the stored parent discards alternative legal histories. Keep a separate value for each last move type.

## Add one bit of route history

Solve the modified problem with costs [0, 4, 2, 7, 3]. Let S(i) and L(i) be the best costs arriving with a short or long jump. Define the base cases and recurrences, compute both entries through stop four, and identify an optimal route. Explain why the old four-stop cost was too optimistic.

### Hint

A short jump may follow either type. A long jump can only follow a short one, or start directly at stop zero. Represent impossible states with infinity.

### Solution

Set S(0) = 0 as a start convention and L(0) = ∞. Treat negative indices as impossible. Then S(i) = cost(i) + min(S(i − 1), L(i − 1)), and L(i) = cost(i) + S(i − 2).

The successive pairs (S, L) are (4, ∞), (6, 2), (9, 11) and (12, 9). The best route to stop four is 0 → 1 → 2 → 4 with cost 4 + 2 + 3 = 9. The earlier cost five came from two consecutive long jumps, which the new rule excludes. The more expensive arrival at stop two now matters.
