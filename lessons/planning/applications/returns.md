# Compare a single reward with a stream of small rewards

A robot can accept a job that pays ten points now or a sequence of four jobs paying three points each. The first of the four also pays now. The remaining payments occur one, two and three steps later.

At discount 0.8, the four-job return is 3 × (1 + 0.8 + 0.64 + 0.512) = 8.856. The single immediate reward wins. Without discounting, the sequence pays twelve and wins instead.

The discount factor determines how much a later payoff contributes to the current decision. A value of 0.8 means that a payoff one step later counts for 80 percent of an equally sized payoff now. Three steps later it counts for 51.2 percent.

For a sequence with constant reward r over n steps, the return is r times the finite geometric sum. At discount g below one, multiplying that sum by 1 − g cancels all interior terms, leaving 1 − gⁿ. The return is therefore r(1 − gⁿ)/(1 − g).

At discount one, use the undiscounted sum directly. The formula with division by 1 − g would have a zero denominator.

### Predict

At discount 0.5, what is the return for four payments of three beginning now?

### Hint

The weights are one, one half, one quarter and one eighth.

### Answer

**5.625**. The weights total 1.875. Multiplying by three gives 5.625 points.

## Compare plans with different durations

Suppose a delivery pays six points on completion after two steps. A slower delivery pays twelve on completion after five steps. Treat the current instant as time zero and discount once per elapsed step.

At discount 0.8 the first pays 6 × 0.8² = 3.84 in present value. The second pays 12 × 0.8⁵ = 3.93216. The longer job wins by just over 0.09 point.

The ratio of the second value to the first is 2g³. This gives the crossover directly. The slower job wins when g³ exceeds one half, which requires g above approximately 0.7937.

If the robot can accept another job after the shorter one, include that continuation in the comparison. The values above assume the choice ends after one delivery. A planner that omits future opportunities may undervalue finishing early.

### Predict

At discount 0.5, enter the present values of the two-step and five-step jobs, in that order.

### Hint

Multiply six by one quarter and twelve by one thirty-second.

### Answer

**1.5, 0.375**. The longer job is discounted for three extra steps, reducing its present value below that of the shorter one.

## Score rewards arriving at irregular times

Write `present(events, discount)` for a list of [elapsed steps, reward] pairs. Times are nonnegative integers, rewards may be negative and discount lies between zero and one inclusive. Return the sum of discounted rewards. Multiple rewards can occur at the same time. A reward at time zero always has full weight.

### Starter

~~~js
function present(events, discount) {
  return events.reduce((total, event) => total + event[1], 0)
}
~~~

### Test cases

~~~json
[
  [[[[0,3],[1,3],[2,3],[3,3]],0.8],8.856],
  [[[[2,6]],0.8],3.84],
  [[[[5,12]],0.8],3.93216],
  [[[[0,-2],[2,8],[2,4]],0.5],1],
  [[[[3,10],[0,5]],0],5],
  [[[[1,3],[0,1],[4,-2]],1],2],
  [[[],0.5],0]
]
~~~

### Hint

The exponent is the event’s elapsed time. The array index gives no information about when a payment occurs.

### Solution

~~~js
function present(events, discount) {
  let total = 0
  for (const [time, reward] of events) {
    const weight = time === 0 ? 1 : discount ** time
    total += weight * reward
  }
  return total
}
~~~

Each event contributes independently, so a gap in the list represents elapsed time without a reward. Two events at the same time receive the same weight. Negative rewards account for costs.

Use the delivery planner to record pickup fees, travel costs and the final payment at their actual times. Test with a discount of one to recover the ordinary total before exploring delayed rewards.

## Find when a delayed reward covers an upfront cost

A robot can decline a task for a return of zero. Accepting costs three points immediately. The task pays two points after one step and eight after two steps.

For a discount factor g, the return is −3 + 2g + 8g². The cost stays fixed while the future payments gain weight as g increases. A positive return favors accepting over doing nothing.

The first trial ignores every delayed payment. The second gives each step half the previous weight. The final trial values the whole sequence at face value.

Notice that the larger payment is also farther away. A delay in that payment may change the decision even if the total undiscounted reward is unchanged.

### Inputs

~~~json
[
  ["Only immediate rewards",[[[0,-3],[1,2],[2,8]],0]],
  ["Half weight per step",[[[0,-3],[1,2],[2,8]],0.5]],
  ["Three quarters per step",[[[0,-3],[1,2],[2,8]],0.75]],
  ["No discount",[[[0,-3],[1,2],[2,8]],1]]
]
~~~

### Predict

At a discount of 0.5, what is the return if the eight-point payment arrives one step later?

### Hint

Keep the first payment and the upfront cost unchanged. Apply three factors of one half to the larger payment.

### Answer

**-1**. The return becomes −3 + 2 × 0.5 + 8 × 0.5³ = −3 + 1 + 1. A single step of delay changes a tie into a loss.

### Observations

~~~json
[
  [-3,"The upfront cost is paid in full. Neither later reward contributes."],
  [0,"The two future contributions are one and two. They exactly repay the initial three points."],
  [3,"The later rewards contribute 1.5 and 4.5 points. After the cost, three remain."],
  [7,"Both payments count in full. The total reward of ten exceeds the cost by seven."]
]
~~~

### Transfer

A scheduler offers to pay four points after one step instead of eight after two, while keeping the cost and other payment unchanged. At what discount do the two schedules tie? Which schedule wins for a discount of 0.75?

### Worked solution

The common terms cancel. Compare 4g with 8g². They tie at g = 0, when both delayed payments are ignored, and at g = 0.5, when each contributes two points. At 0.75 the earlier alternative contributes three while the original contributes 4.5. The original wins by 1.5 points.
