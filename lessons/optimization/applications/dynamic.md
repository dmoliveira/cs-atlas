# Choose valuable talks and recover the timetable

Four talks compete for the same room. Each earns a different number of points. Two talks may touch at an endpoint, and a talk can be selected only once.

~~~text
Talk    Start    End    Value
 A        0       2       4
 B        1       4       9
 C        2       5       6
 D        4       7       8
~~~

The talks already appear in finish order. Let best[i] be the best value using the first i talks. Start with best[0] = 0. For each next talk, compare skipping it with adding its value to the best schedule ending before it starts or exactly at its start.

A alone gives four. For B, compare four with nine and choose nine. For C, the compatible prefix contains only A. The candidates are nine for skipping C and 4 + 6 = 10 for taking it.

For D, the compatible prefix contains A and B. Taking D gives 9 + 8 = 17. Skipping D gives ten. The table is [0, 4, 9, 10, 17].

Recover the schedule by following the winning choices backward. Taking D jumps to the first two talks. Taking B jumps to the empty prefix. Reverse this list to get B followed by D.

### Predict

Reduce D’s value to two. What is the maximum total value now?

### Hint

The earlier prefix values remain four, nine and ten. Compare ten with nine plus two.

### Answer

**11**. Taking B and D gives eleven, one more than the alternative A followed by C.

## Count the optimal schedules when values tie

Change D’s value to one. Taking it now yields ten, exactly the same score as skipping it. The two optimal schedules are A with C and B with D.

To count optimal schedules, keep a count alongside each best value. The empty prefix has one optimal schedule, the empty set. When one choice wins, copy the count from its predecessor. When both choices tie, add their counts.

Each schedule belongs to exactly one of the two choices because it either contains the current talk or excludes it. This prevents double counting even when some earlier choices are shared.

Suppose a final talk E starts at seven, ends at nine and has value three. It can follow both optimal schedules. Taking it raises the score to thirteen. The count stays two because excluding E now loses.

### Predict

After restoring D’s original value of eight, how many optimal schedules include E with value three?

### Hint

Before E the only optimum was B and D. A positive-value compatible talk can extend every earlier optimum.

### Answer

**1**. The unique best schedule is B, D and E with total value twenty.

## Compute the maximum value and number of ties

Write `bestTalks(talks)` for a small list of [start, end, value] triples, in any order. Durations are positive, values are nonnegative integers and endpoints may touch. Return [maximum value, number of distinct optimal subsets]. Talks at different indices count as distinct, even when their data match.

### Starter

~~~js
function bestTalks(talks) {
  return [talks.reduce((sum, talk) => sum + talk[2], 0), 1]
}
~~~

### Test cases

~~~json
[
  [[[[0,2,4],[1,4,9],[2,5,6],[4,7,8]]],[17,1]],
  [[[[0,2,4],[1,4,9],[2,5,6],[4,7,1]]],[10,2]],
  [[[[4,7,1],[2,5,6],[1,4,9],[0,2,4],[7,9,3]]],[13,2]],
  [[[[0,3,4],[0,3,4]]],[4,2]],
  [[[[0,1,0],[1,2,0]]],[0,4]],
  [[[]],[0,1]]
]
~~~

### Hint

Sort by end time. For each talk, walk backward to find the last earlier talk ending by its start. Use the size of that compatible prefix as a table index.

### Solution

~~~js
function bestTalks(talks) {
  const ordered = talks.slice().sort((a, b) => a[1] - b[1])
  const best = [[0, 1]]
  for (let i = 0; i < ordered.length; i++) {
    const [start, , value] = ordered[i]
    let prefix = i
    while (prefix > 0 && ordered[prefix - 1][1] > start) prefix--
    const [without, skipCount] = best[i]
    const [previous, takeCount] = best[prefix]
    const withTalk = previous + value
    if (withTalk > without) best.push([withTalk, takeCount])
    else if (withTalk < without) best.push([without, skipCount])
    else best.push([without, skipCount + takeCount])
  }
  return best.at(-1)
}
~~~

The backward scan finds all compatible predecessors as one prefix because finish times are sorted. The two branches account for every feasible subset exactly once. A zero-value talk can therefore increase the number of optima without increasing the score.

This version uses quadratic time in the worst case. Binary search for the compatible prefix can reduce the work to order n log n. Verify both scores and counts by exhaustive enumeration on the small project inputs.

## Count tied schedules across two independent time blocks

A festival offers two blocks of talks. In the first block, a single session worth five points competes with a pair of shorter sessions worth two and three. In the second, a session worth four competes with a pair whose final value varies.

Each block has a choice between a long session and two compatible short ones. The first block ends at minute three, exactly when the second begins. Any choice from the first block can be combined with any choice from the second.

The first block always has two ways to earn five. Examine the last three entries of each trial to see whether the second block contributes one optimal choice or two. A tie in each block produces four schedules because the choices combine independently.

The algorithm counts distinct sets of original indices. Two schedules that earn equal value can still contain different numbers of talks.

### Inputs

~~~json
[
  ["Final short talk worth one",[[[0,3,5],[0,1,2],[1,3,3],[3,6,4],[3,5,2],[5,6,1]]]],
  ["Final short talk worth two",[[[0,3,5],[0,1,2],[1,3,3],[3,6,4],[3,5,2],[5,6,2]]]],
  ["Final short talk worth three",[[[0,3,5],[0,1,2],[1,3,3],[3,6,4],[3,5,2],[5,6,3]]]],
  ["Raise the first long talk too",[[[0,3,6],[0,1,2],[1,3,3],[3,6,4],[3,5,2],[5,6,3]]]]
]
~~~

### Predict

In the second trial, how many optimal schedules contain exactly three talks?

### Hint

In each block choose either one long talk or two short talks. To get three in total, the blocks must use different kinds of choices.

### Answer

**2**. The first block can supply the single talk and the second the pair, or the first can supply the pair and the second the single talk. The other two schedules contain two and four talks.

### Observations

~~~json
[
  [[9,2],"The second block’s long talk wins by one point. Either first-block choice works."],
  [[9,4],"The two second-block choices both earn four. Combining them with two first-block choices gives four optimal sets."],
  [[10,2],"The two short talks now win the second block outright. There are still two first-block choices."],
  [[11,1],"The first long talk now wins its block. Pairing it with the last two short talks gives a unique optimum."]
]
~~~

### Transfer

Add one more session covering minutes zero through six with value nine to the second trial. Find the new optimal value and count. What happens if the added session earns ten instead?

### Worked solution

The new session conflicts with every previous talk. At nine points, it adds exactly one more optimal set, bringing the count to five while the value stays nine. At ten it beats all four previous winners. The optimal value becomes ten with just one set. A spanning session competes with whole schedules rather than combining with each block.
