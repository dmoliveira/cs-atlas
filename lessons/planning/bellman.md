# How can a robot price a delivery that might send it back to the start?

A robot at a depot can earn four points by making a short delivery and ending its shift. It can also spend a point reaching a loading bay where a larger delivery is available. That delivery sometimes sends it back to the depot for another choice. Drawing every possible trip produces an infinite tree. Can two numbers describe the best continuation?

## Reuse a value for every visit to the same state

Let D stand for the depot and B for the bay. Assume each action takes one time step. The bay job pays ten immediately, then ends the shift with probability one half or returns the robot to D with probability one half. The transition law depends only on the current state and chosen action. A visit to D after the bay offers exactly the same options as the first visit.

The **value** V(s) is the best expected discounted return starting in state s. Use a discount of 0.8 per step. A terminal state has continuation value zero. Separate the reward paid on the next action from what happens after it. The resulting Bellman optimality equations are

~~~text
V(D) = max(4, −1 + 0.8 V(B))
V(B) = 10 + 0.8 (0.5 V(D) + 0.5 × 0)
~~~

At D the robot controls the choice, so take the larger score. At B chance chooses the destination, so average over destinations. The ten points are guaranteed under both outcomes. Multiplying that immediate reward by one half would describe a different job.

## Keep two generations of estimates separate

Start with zero values. A single **backup** replaces each estimate using the right side of its equation. With a synchronous update each right side reads the same old table. After one sweep the values describe a horizon of one action. After two they include one more action and an optimal continuation for the remaining step. Induction gives the same interpretation for any finite number of sweeps with a zero terminal estimate.

~~~js
function sweep({ depot, bay }, gamma = 0.8) {
  return {
    depot: Math.max(4, -1 + gamma * bay),
    bay: 10 + gamma * 0.5 * depot,
  }
}
~~~

~~~try
// Change the discount from 0.8 to 0.4. Will the robot ever prefer the bay? Compare the printed values with the short job.
let values = { depot: 0, bay: 0 }
for (let step = 1; step <= 6; step++) {
  values = sweep(values, 0.8)
  console.log(step, values)
}
~~~

Why expect these estimates to settle? Suppose two old tables differ by at most e at every state. A probability-weighted average of their differences has magnitude at most e. Multiplication by 0.8 shrinks that bound to 0.8e. Even when the maximizing action changes, no action score moves by more than this amount, so neither can the maximum. Repeating this contraction drives the error toward zero for our bounded rewards and fixed discount below one.

## Watch the preferred delivery change

Compute the next depot score using the previous bay entry. Then return to the same previous row for the depot value used to update the bay. Check when the robot first chooses the bay.

| Sweep | Short job | Via bay | New depot value | New bay value |
| --- | --- | --- | --- | --- |
| 0 | — | — | 0 | 0 |
| 1 | 4 | −1 | 4 | 10 |
| 2 | 4 | 7 | 7 | 11.6 |
| 3 | 4 | 8.28 | 8.28 | 12.8 |
| 4 | 4 | 9.24 | 9.24 | 13.312 |

The one-step robot sees only the travel expense. Two steps are enough to see the payment. Later improvements account for future visits to D. A stable first action after a few sweeps does not by itself establish an accurate estimate of the total return.

## A table that looks ahead by an extra action

A student starts with two zeros and updates a spreadsheet from top to bottom.

1. The first depot entry becomes max(4, −1) = 4.
2. Use the new depot entry immediately to obtain the first synchronous bay entry of 11.6.
3. Conclude that starting at the bay earns 11.6 in a horizon of one action.

### Feedback

1. Both action scores read the previous horizon. The short job pays four and terminates.
2. **First error.** The old depot entry is zero. Reading the fresh four includes a possible second action. In-place updates can be useful, but they change what a sweep means.
3. The single available bay action pays ten. The additional 1.6 belongs to a continuation outside the specified horizon.

## Solve the infinite trip and certify a stopping rule

Find the exact optimal values by assuming the depot chooses the bay and checking that assumption afterwards. Separately, a synchronous sweep changes every entry by at most 0.02. Bound the distance of the old table from the limiting table and give a tighter bound for the new one. Use the same discount of 0.8.

### Hint

Substitute the bay equation into the depot equation. For the error estimate, think about how large the next change can be compared with the last change. Sum the remaining changes as a geometric series.

### Solution

Choosing the bay implies D = −1 + 0.8(10 + 0.4D) = 7 + 0.32D. Rearranging gives D = 7/0.68 = 175/17, about 10.294. Then B = 10 + 0.4 × 175/17 = 240/17. The assumed action beats the four-point alternative, so these values satisfy both optimality equations. Contraction rules out a second fixed point.

If the largest observed change is 0.02, the next can be at most 0.016, then 0.0128 and so on. From the old table the sum is bounded by 0.02 / (1 − 0.8) = 0.1. From the new table the first change has already occurred, leaving at most 0.08. This is a bound on value error even if the exact values are unknown.
