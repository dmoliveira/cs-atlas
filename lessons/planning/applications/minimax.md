# Choose a route when an opponent can block one corridor

A delivery game has three streets connecting the depot to a destination. The player selects a pair of streets as a plan. An opponent then blocks one street in the chosen pair. The player must use the remaining one.

The routes have scores of seven, six and two. Higher is better. An opponent minimizing the player’s payoff will leave the lower-scoring street in the pair.

~~~text
Planned pair       Scores      Guaranteed payoff
North, East          7, 6               6
North, South         7, 2               2
East, South          6, 2               2
~~~

The best plan includes North and East. It guarantees six even if the opponent blocks the most attractive street. Choosing North alone would create no legal fallback.

The minimax tree has a MAX root for the pair selection. Each child is a MIN node for the block. The leaves are the scores of the surviving streets. Computing the minimum for each pair and then the maximum of those minima gives the same answer as the table.

This game illustrates why the order of commitments matters. The opponent sees the selected pair. The player cannot revise it after seeing the block.

### Predict

Add a fourth street with score eight. What is the largest guaranteed payoff when choosing two streets and allowing one block?

### Hint

Choose the two largest scores. The opponent can remove the larger one.

### Answer

**7**. The pair with scores eight and seven guarantees seven.

## Choose how much redundancy to buy

Suppose the player can reserve any number of streets in advance, paying one point per reservation. The opponent can block up to two reserved streets. After the blocks, the player chooses the best remaining street.

With scores 8, 7, 6 and 2, reserving fewer than three streets risks having no usable route. Reserving the top three guarantees the third-best score, six. After paying three points the guaranteed net reward is three.

Reserving all four still guarantees six, because two blocks can remove the two best streets. The additional reservation reduces the guaranteed net reward to two. For these rules, the top three streets are sufficient.

More generally, to withstand k blocks, reserve the k + 1 highest scores. The opponent cannot eliminate all of them. The opponent can eliminate the k highest scores, so no plan can guarantee a better remaining score.

### Predict

With the same four scores, one possible block and a fee of one point per reserved street, what is the maximum guaranteed net reward?

### Hint

The two highest scores are eight and seven. Subtract the cost of reserving both.

### Answer

**5**. The guaranteed gross score is seven and the two reservations cost two.

## Select the best fallback plan under a fixed budget

Implement `reserve(scores, blocks, fee)` for a list of integer route scores. Reserve exactly blocks + 1 distinct routes, paying fee per reservation. The opponent can block up to blocks of the reserved routes. Return [guaranteed net score, selected indices] with indices listed from highest score to lowest, breaking ties by original index. Return null if too few routes exist.

### Starter

~~~js
function reserve(scores, blocks, fee) {
  if (scores.length <= blocks) return null
  const order = [...scores.keys()].slice(0, blocks + 1)
  return [scores[0] - fee * order.length, order]
}
~~~

### Test cases

~~~json
[
  [[[7,6,2],1,0],[6,[0,1]]],
  [[[7,6,2,8],2,1],[3,[3,0,1]]],
  [[[3,8,8,2],1,2],[4,[1,2]]],
  [[[-4,-8,-2],1,0],[-4,[2,0]]],
  [[[5],1,1],null],
  [[[1,5,3],0,2],[3,[1]]]
]
~~~

### Hint

Rank indices by descending score. The last selected score is the smallest in the plan and determines the guaranteed gross payoff.

### Solution

~~~js
function reserve(scores, blocks, fee) {
  const count = blocks + 1
  if (scores.length < count) return null
  const ranked = [...scores.keys()].sort((a, b) => scores[b] - scores[a] || a - b)
  const chosen = ranked.slice(0, count)
  const guaranteed = scores[chosen[count - 1]]
  return [guaranteed - count * fee, chosen]
}
~~~

Once the opponent removes every higher-scoring selected route, the lowest selected score remains available. Selecting the highest k + 1 scores maximizes that minimum. Negative scores still follow the same ordering because the player must complete the trip.

For the delivery project, compare this simplified game with a grid where several routes share a corridor. A single blocked corridor may eliminate multiple routes, so treating them as independent alternatives can overstate the guarantee.
