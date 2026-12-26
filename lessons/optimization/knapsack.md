# Which features should survive a seven-hour project deadline?

A project team has seven hours and four independent features. Each either works completely or adds no value. The team can build each feature at most once. Ranking by points per hour is quick, but a small unused gap can make the most attractive early choice expensive. Can you build a table that proves the highest attainable score and recovers the actual features to implement?

## Define the allowed choices in each cell

Let V(i, c) denote the largest score obtainable using only the first i features and at most c hours. Times are positive whole hours. Feature i costs tᵢ hours and contributes vᵢ points. The team may leave time unused. The empty selection has value zero. With no features or no hours, the best score is therefore zero.

Every valid selection either excludes the last feature or includes it exactly once. In the first case the best possible value is V(i − 1, c). In the second, if the feature fits, the remaining choices come from the earlier i − 1 features with c − tᵢ hours left. Compare these two possibilities.

~~~text
skip = V(i − 1, c)
take = vᵢ + V(i − 1, c − tᵢ)   when tᵢ ≤ c
V(i, c) = greatest feasible choice
~~~

The previous row appears in both alternatives. This is what enforces the zero-or-one restriction. If the smaller problem reused the current row, the same feature could be chosen again. When each feature can be divided into arbitrary fractions, a value-per-hour strategy has a different justification. The indivisibility assumption changes the problem.

## Compress the scores without changing the recurrence

The table needs O(nC) operations for n features and capacity C. Storing every row also costs O(nC) space, useful when tracing choices backward. For the final score alone, a single array of C + 1 entries suffices if we update in descending capacity order.

~~~js
function bestScore(items, capacity) {
  const best = Array(capacity + 1).fill(0)
  for (const [time, value] of items) {
    for (let c = capacity; c >= time; c--) {
      best[c] = Math.max(best[c], value + best[c - time])
    }
  }
  return best[capacity]
}
~~~

~~~try
// Check the full menu and a single feature. Then count up from time to capacity in the inner loop. Which input exposes a forbidden second copy?
const items = [[2, 3], [3, 5], [4, 7], [5, 8]]
console.log(Array.from({ length: 8 }, (_, c) => bestScore(items, c)))
console.log(bestScore([[2, 3]], 4))
~~~

Because the smaller capacity has not yet been updated for this item, it still represents the preceding row. The running time is called pseudo-polynomial. C itself is a number in the input, and its written binary representation requires only about log₂ C bits. Doubling C can double the work even though the representation grows by just one bit.

## Choose a build under a seven-hour cap

Use features A = (2 hours, 3 points), B = (3, 5), C = (4, 7) and D = (5, 8). Each row shows its scores for capacities zero through seven split into two groups. Predict the new score at seven before revealing each row.

| Available features | Hours 0, 1, 2, 3 | Hours 4, 5, 6, 7 | Best at seven |
| --- | --- | --- | --- |
| None | 0, 0, 0, 0 | 0, 0, 0, 0 | 0 |
| A | 0, 0, 3, 3 | 3, 3, 3, 3 | 3 |
| A, B | 0, 0, 3, 5 | 5, 8, 8, 8 | 8 |
| A, B, C | 0, 0, 3, 5 | 7, 8, 10, 12 | 12 |
| A, B, C, D | 0, 0, 3, 5 | 7, 8, 10, 12 | 12 |

At seven hours D would give 8 plus the earlier two-hour score 3, below twelve. Skip D. The score rose when C became available, so take C and move to the previous row with three hours. B supplies the remaining five points. B and C together use all seven hours and yield twelve. A tie would allow more than one valid reconstruction.

## The feature that appeared twice

A developer updates the compressed array in ascending capacity order for one item costing two hours and worth three points. The capacity is four.

1. At capacity two, best[2] becomes three.
2. At capacity four, best[2] is still a previous-row value and can be used to add another three.
3. The best possible score for one item is six.

### Feedback

1. One copy of the item fits at two hours. That cell has now been updated in this pass.
2. **First error.** Ascending order already wrote the new value into best[2]. Reading it reuses the same feature. Descending order would see the original zero.
3. Six would require two copies. With one available feature, the four-hour score remains three and two hours go unused.

## Add a prerequisite without counting it twice

Keep the same features and capacity, but require A whenever C is selected. Determine the new optimal score and all optimal feature sets. Explain why replacing C with a bundle that includes A while also leaving A independently available could lead to an invalid score on a larger budget.

### Hint

Divide the feasible plans into those excluding C and those including both A and C. Compute remaining time before considering any additional feature.

### Solution

Without C, the pair A and D costs seven and earns eleven. A and B give eight and B with D is too large. With C, A is mandatory. Together they cost six and earn ten, leaving one hour that cannot purchase another feature. Thus the unique optimum is A and D for eleven points.

A synthetic bundle AC costs six and earns ten. Leaving standalone A in the same unrestricted item list lets an eight-hour budget select AC and A, scoring A twice. Track whether A has been selected or model the mutually exclusive choices for that group. Dependencies require a richer feasibility rule than independent items.
