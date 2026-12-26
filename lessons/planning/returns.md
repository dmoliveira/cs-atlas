# When should a planner give up an immediate reward for a larger one later?

A simulated warehouse robot has a choice. It can complete a nearby job and earn six points now, or spend two moves reaching a job worth ten points. Both routes then end. A planner that simply adds the points chooses the distant task. A planner that discounts delayed rewards might disagree. Which part of the decision reflects the robot’s environment, and which part comes from the objective we chose?

## Fix the reward timing convention

Write r₀ for the reward produced by the next action, r₁ for the action after that and so on. Define the **discounted return** from a sequence as G = r₀ + γr₁ + γ²r₂ + … . For this lesson choose 0 ≤ γ ≤ 1 with a finite horizon, and γ < 1 for an unbounded stream of bounded rewards. The first reward receives weight one.

For the near job the reward sequence is [6]. For the distant job it is [0, 0, 10]. Its return is 10γ² because two earlier actions produce zero. At γ = 0.5 the distant job is worth 2.5. At γ = 0.9 it is worth 8.1. Equality occurs at γ = √0.6, about 0.775.

A discount is a preference built into the return. It can express reduced value for a delayed outcome. It can also make certain infinite sums well defined. Avoid counting a probability of interruption twice if the transition model already includes the chance that a job ends early. Write down whether future outcomes are uncertain, discounted or both.

## Use the recursive structure of the return

Factor one γ out of every term after the first. The result is Gₜ = rₜ + γGₜ₊₁. For a finite sequence the return after the final reward is zero, so a single pass from the end supplies the total. This is the algebra used later when a planner considers a current action and the value of its next state.

~~~js
function discounted(rewards, gamma) {
  let future = 0
  for (let i = rewards.length - 1; i >= 0; i--) {
    future = rewards[i] + gamma * future
  }
  return future
}
~~~

~~~try
// Increase the discount factor until the return crosses zero. Which rewards become more influential as the factor grows?
console.log([0, 0.5, 0.6, 0.9, 1].map(g =>
  discounted([-2, -1, 4, 8], g)))
~~~

For a constant reward r repeated forever, the same tail reappears after one step. Solving G = r + γG gives G = r/(1 − γ) for 0 ≤ γ < 1. If the magnitude of every reward is at most R, the magnitude of the ignored tail after H rewards is bounded by Rγᴴ/(1 − γ). This bound makes the approximation cost of a finite planning horizon explicit.

A discount factor is defined per step. If one planning step changes from one second to half a second, applying the old factor twice per second changes the preference. To preserve the same one-second weight, use the square root of the original factor per half-second.

## Work backward across costs and a final payoff

A route gives rewards [−2, −1, 4, 8] with γ = 0.5. Costs are negative rewards. Start beyond the last action with future value zero. Predict each earlier return before revealing its row.

| Action index | Reward | Later return | New return |
| --- | --- | --- | --- |
| 3 | 8 | 0 | 8 |
| 2 | 4 | 8 | 8 |
| 1 | −1 | 8 | 3 |
| 0 | −2 | 3 | −0.5 |

The direct weighted sum is −2 − 0.5 + 1 + 1 = −0.5. The undiscounted sum is nine. A route that looks profitable under one objective can lose to an immediate zero under another. Delaying a negative cost also reduces its weight, which can encourage a planner to postpone an obligation unless the objective accounts for it.

## A shifted exponent

A team evaluates [2, 4, 8] at a discount of one half.

1. The first reward is one action away, so multiply it by 0.5 under this lesson’s convention.
2. Multiply the following rewards by 0.25 and 0.125.
3. The resulting return is three.

### Feedback

1. **First error.** The next action’s reward is indexed zero here and gets weight one. Starting at exponent one discounts the entire sequence one extra time.
2. The correct remaining weights are 0.5 and 0.25. Match each exponent to the number of earlier rewards.
3. The defined return is 2 + 2 + 2 = 6. A total of three comes from a different indexing convention.

## Choose a horizon with a provable error bound

Every reward lies between −2 and 2, and γ = 0.8. You approximate an infinite return by keeping only the first H rewards. Find the smallest integer H that guarantees an absolute tail of at most 0.1 for every legal sequence. Would that guarantee alone let you choose between two actions whose truncated returns differ by 0.15?

### Hint

Substitute the reward bound into the geometric tail formula. When comparing two actions, consider how far each truncated value could move in opposite directions.

### Solution

The bound is 2 × 0.8ᴴ/(1 − 0.8) = 10 × 0.8ᴴ. Requiring it to be at most 0.1 gives 0.8ᴴ ≤ 0.01. The logarithmic ratio is about 20.64, so H = 21. At twenty the bound is about 0.1153 and at twenty-one it is about 0.0922.

Two action values can each be wrong in a different direction. The combined uncertainty can be about 0.1844 at this horizon, exceeding the observed 0.15 gap. A longer horizon or tighter action-specific bounds would be needed for a guaranteed preference.
