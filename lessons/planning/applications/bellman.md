# Compare two actions with the same immediate reward

A robot at a depot can wait or attempt a delivery. A successful attempt earns eight points and ends the episode. A failed attempt costs two points and returns the robot to the depot. The probability of success is one half on each attempt. Waiting earns three points and ends the episode.

Use a discount of 0.5. The expected immediate reward from attempting is 0.5 × 8 + 0.5 × (−2) = 3. Both actions therefore have the same one-step value.

Let V be the current estimate of the depot’s future value. The attempted delivery scores 3 + 0.25V because only failures return to the depot, and their future rewards are discounted. Waiting still scores three.

~~~text
Sweep    Previous V    Attempt score    Wait score    New V
  1          0              3               3          3
  2          3              3.75            3          3.75
  3          3.75           3.9375          3          3.9375
~~~

The first sweep cannot distinguish the two actions. A second sweep prices the opportunity to make another decision after failure. The better estimate rises even though the immediate reward stays fixed.

Solving V = 3 + 0.25V gives V = 4. At this value attempting earns more than waiting, so the assumed choice satisfies the Bellman equation.

### Predict

Using the third sweep’s value of 3.9375, what value does the fourth sweep produce?

### Hint

Multiply the previous value by 0.25 and add three.

### Answer

**3.984375**. The continuation contributes 0.984375 points. The total still lies below the limiting value of four.

## Keep rewards attached to their outcomes

Change the failed attempt so it returns to the depot with probability one quarter overall. The remaining quarter ends the episode with the same two-point cost. The success probability stays one half.

The immediate reward remains three. Only one quarter of all attempts now permit another choice. With the same discount the attempt score becomes 3 + 0.125V.

At V = 4 the score is 3.5. If the robot can take a guaranteed 3.75 points instead, the policy may change. Check the proposed value of 3.75 directly. An attempt then scores 3.46875, so the guaranteed option is better and 3.75 is the fixed point.

A useful way to write a transition is [probability, immediate reward, next state]. Multiply the entire reward-plus-continuation term by the probability. Terminal outcomes still contribute their immediate rewards.

### Predict

Under the changed transition rule, what is the attempt score when the old depot estimate is zero?

### Hint

With zero future value, only the immediate rewards contribute.

### Answer

**3**. The immediate reward is unchanged because the success and total failure probabilities stayed the same.

## Back up a table of stochastic actions

Implement `backup(states, values, discount)`. Each state has a list of actions, each action a list of [probability, reward, nextIndex] outcomes with probabilities summing to one. A next index of −1 means termination. Return one new value per state using the supplied old table for all calculations. A state with no actions has value zero.

### Starter

~~~js
function backup(states, values, discount) {
  return values.slice()
}
~~~

### Test cases

~~~json
[
  [[[[[[0.5,8,-1],[0.5,-2,0]],[[1,3,-1]]]],[3],0.5],[3.75]],
  [[[[[[0.5,8,-1],[0.25,-2,0],[0.25,-2,-1]],[[1,3.75,-1]]]],[3.75],0.5],[3.75]],
  [[[[[[1,2,1]]],[[[1,5,-1]]]],[0,0],0.8],[2,5]],
  [[[[[[1,-4,-1]],[[1,-2,-1]]]],[0],0.5],[-2]],
  [[[[],[[[1,2,0]]]],[7,0],0.5],[0,5.5]],
  [[[[[[1,0,0]]]],[6],0.5],[3]]
]
~~~

### Hint

Compute an expected score for every action, using zero continuation only for terminal outcomes. Start the action maximum below all possible scores so negative payoffs can win.

### Solution

~~~js
function backup(states, values, discount) {
  return states.map(actions => {
    if (actions.length === 0) return 0
    let best = -Infinity
    for (const outcomes of actions) {
      let score = 0
      for (const [p, reward, next] of outcomes) {
        const future = next === -1 ? 0 : values[next]
        score += p * (reward + discount * future)
      }
      best = Math.max(best, score)
    }
    return best
  })
}
~~~

The maximum is outside the expectation because the robot chooses an action before the outcome is known. Returning a fresh array ensures that no state accidentally uses an updated estimate from the same sweep.

For an independent check, start the two-state test at zero. The first sweep gives [2, 5]. The second should give [6, 5] because the first state can then use the five-point continuation.

## Watch a future reward change the first decision

A robot starts in state zero. It can collect three points and finish, or pay one point to enter state one. In state one it tries a delivery. Success earns eight points and ends the trip. Failure earns zero and leaves it in state one. Each outcome has probability one half.

Use a discount of 0.75. If the previous estimate of state one is v, the two actions at zero score three and −1 + 0.75v. The delivery action in state one scores 4 + 0.375v.

The first trial starts with both estimates at zero. Each later trial uses the previous output as its old table. Both states must read the same old table during a sweep.

Watch when the value of state zero first exceeds three. The delivery opportunity becomes more attractive as the estimate of its future value improves.

### Inputs

~~~json
[
  ["Start from zero",[[[[[1,3,-1]],[[1,-1,1]]],[[[0.5,8,-1],[0.5,0,1]]]],[0,0],0.75]],
  ["Use the first table",[[[[[1,3,-1]],[[1,-1,1]]],[[[0.5,8,-1],[0.5,0,1]]]],[3,4],0.75]],
  ["Use the second table",[[[[[1,3,-1]],[[1,-1,1]]],[[[0.5,8,-1],[0.5,0,1]]]],[3,5.5],0.75]],
  ["Use the third table",[[[[[1,3,-1]],[[1,-1,1]]],[[[0.5,8,-1],[0.5,0,1]]]],[3.125,6.0625],0.75]]
]
~~~

### Predict

What old value for state one makes the two actions at state zero tie? Round to two decimal places.

### Hint

Set −1 + 0.75v equal to three and solve for v.

### Answer

**5.33**. Adding one gives 0.75v = 4, so the exact tie occurs at 16/3, about 5.33.

### Observations

~~~json
[
  [[3,4],"Entering state one scores minus one with the old estimates. The immediate reward wins."],
  [[3,5.5],"Entering state one now scores two, still below three. The delivery value rises to 5.5."],
  [[3.125,6.0625],"Entering state one now scores 3.125. It beats the immediate reward for the first time."],
  [[3.546875,6.2734375],"Both new values use 6.0625 for the future delivery opportunity. Neither uses the newly computed 6.2734375."]
]
~~~

### Transfer

Solve for the limiting value of state one by setting its new estimate equal to its old estimate. Use that value to find the limiting value of state zero and the action the robot should choose there.

### Worked solution

The equation v = 4 + 0.375v gives 0.625v = 4, so v = 6.4. Entering state one then scores −1 + 0.75 × 6.4 = 3.8. The immediate alternative earns three. The limiting table is [3.8, 6.4], and paying the entry cost is the better action.
