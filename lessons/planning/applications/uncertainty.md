# Choose a policy after an uncertain first move

A parcel robot can take a reliable route lasting seven minutes. A shortcut takes two minutes to reach a crossing. With probability 0.6 the crossing is clear and the remaining trip takes two minutes. Otherwise the robot must choose between waiting ten more minutes and taking a six-minute detour.

At the blocked crossing the detour is better. The two-minute approach has already happened under either choice, so the remaining comparison is six versus ten. The shortcut policy now has two possible total travel times.

~~~text
Crossing    Probability    Total time with detour policy
Clear           0.6                  4 minutes
Blocked         0.4                  8 minutes
~~~

The expected travel time is 0.6 × 4 + 0.4 × 8 = 5.6 minutes. That is below seven. If the robot had committed in advance to waiting when blocked, the expected time would be 0.6 × 4 + 0.4 × 12 = 7.2 minutes.

The best initial choice changes when the planner can react to the observed crossing. A plan that is only a fixed sequence of actions cannot express that advantage. A policy specifies what to do at each state that can actually be observed.

### Predict

If the clear probability falls to 0.25, what expected travel time in minutes does the shortcut with a detour produce?

### Hint

The total is four when clear and eight otherwise. The blocked probability is now 0.75.

### Answer

**7**. The weighted sum is 0.25 × 4 + 0.75 × 8, tying the reliable route.

## Add a hard probability target

The package must arrive by minute seven with probability at least 0.9. The reliable route qualifies with probability one. The shortcut under the best detour policy qualifies only in the clear outcome, with probability 0.6.

A dispatcher suggests mixing the two choices. Let q be the fraction of trips that use the shortcut, chosen independently of the crossing state. The chance of arriving in time is q × 0.6 + (1 − q) × 1 = 1 − 0.4q.

To keep this at least 0.9, q must be at most 0.25. At that limit the average time becomes 0.25 × 5.6 + 0.75 × 7 = 6.65 minutes.

This mixed policy satisfies a fleet-wide probability target under the model. A customer who requires a guaranteed deadline for a particular package would still need the reliable route.

### Predict

If half the trips use the shortcut and the rest use the reliable route, what percentage arrive by minute seven?

### Hint

Half of the trips succeed with probability 0.6. The other half always succeed.

### Answer

**80**. The overall probability is 0.5 × 0.6 + 0.5 × 1 = 0.8.

## Choose a feasible delivery policy

Implement `choose(routes, deadline, target)` for a list of routes, each given by [minutes, probability] outcomes whose probabilities sum to one. Among routes reaching the inclusive deadline with probability at least target, return the original index of the lowest expected time. Break ties by smaller index. Return null if none qualify.

### Starter

~~~js
function choose(routes, deadline, target) {
  return routes.length ? 0 : null
}
~~~

### Test cases

~~~json
[
  [[[[[4,0.6],[8,0.4]],[[7,1]]],7,0.9],1],
  [[[[[4,0.6],[8,0.4]],[[7,1]]],7,0.6],0],
  [[[[[8,1]],[[9,1]]],7,1],null],
  [[[[[5,1]],[[4,0.5],[6,0.5]]],6,1],0],
  [[[[[10,1]],[[1,0.25],[5,0.75]]],4,0.25],1],
  [[[],10,0.5],null]
]
~~~

### Hint

For each route, sum probability times duration across all outcomes. Separately sum the probabilities of the outcomes that meet the deadline.

### Solution

~~~js
function choose(routes, deadline, target) {
  let selected = null
  let best = Infinity
  for (let i = 0; i < routes.length; i++) {
    let expected = 0
    let onTime = 0
    for (const [time, p] of routes[i]) {
      expected += time * p
      if (time <= deadline) onTime += p
    }
    if (onTime >= target && expected < best) {
      best = expected
      selected = i
    }
  }
  return selected
}
~~~

The loop evaluates each distribution before comparing routes. A strict improvement preserves the earlier index when expected times tie. If fractions are represented in floating point, check how rounding affects close comparisons at the target.

For the delivery project, vary the deadline and target independently. A change in the selected route identifies the point where the expected-time winner becomes infeasible.

## Find the route changes caused by a tighter reliability target

A dispatcher has four possible routes and an inclusive deadline of eight minutes. Each route has a distribution of travel times. A route qualifies only if its chance of arriving on time meets the required target.

Route zero has mean 6.5 minutes and on-time probability 0.5. Route one has mean 7.25 and probability 0.75. Route two takes eight minutes exactly. Route three usually takes five minutes but occasionally takes 24, giving a mean of 7.375 and probability 0.875.

The dispatcher chooses the lowest mean among qualifying routes. Each time the target passes a route’s on-time probability, that option drops out. A route exactly on the target still qualifies.

Compare the chosen indices with the order of the means. The most reliable route is always available here, but it becomes the best feasible choice only when every faster alternative fails the target.

### Inputs

~~~json
[
  ["Half the trips on time",[[[[4,0.5],[9,0.5]],[[6,0.75],[11,0.25]],[[8,1]],[[5,0.875],[24,0.125]]],8,0.5]],
  ["Three quarters on time",[[[[4,0.5],[9,0.5]],[[6,0.75],[11,0.25]],[[8,1]],[[5,0.875],[24,0.125]]],8,0.75]],
  ["Seven eighths on time",[[[[4,0.5],[9,0.5]],[[6,0.75],[11,0.25]],[[8,1]],[[5,0.875],[24,0.125]]],8,0.875]],
  ["Nine tenths on time",[[[[4,0.5],[9,0.5]],[[6,0.75],[11,0.25]],[[8,1]],[[5,0.875],[24,0.125]]],8,0.9]]
]
~~~

### Predict

With a target of 0.8, enter the original index of the selected route.

### Hint

Eliminate routes with probabilities below 0.8. Compare the two remaining expected times.

### Answer

**3**. Routes two and three qualify. Route three averages 7.375 minutes, below route two’s eight.

### Observations

~~~json
[
  [0,"Every route qualifies. Route zero has the lowest expected time."],
  [1,"Route zero drops out. Route one meets the threshold exactly and has the best remaining mean."],
  [3,"Route three qualifies at equality. Its mean is smaller than the reliable route’s eight minutes."],
  [2,"Only route two reaches this probability. Its deterministic eight minutes count as on time."]
]
~~~

### Transfer

The deadline moves to seven minutes and the target remains 0.9. Is any route feasible? Find the highest target that still allows a route and identify its index.

### Worked solution

The on-time probabilities become 0.5, 0.75, zero and 0.875. The eight-minute deterministic route now misses every time. None reaches 0.9. The largest feasible target is 0.875, achieved by route three, which arrives in five minutes in seven eighths of cases.
