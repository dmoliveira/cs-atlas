# When are two visits to the same square different situations?

A delivery robot must visit a collection point, pick up a parcel and return to the entrance. Its map search marks every square it reaches as visited. The robot finds the parcel, then reports that no return route exists. The floor plan has not changed. What did the visited set forget about the robot’s second visit to the corridor?

## Model future choices before storing a history

A **state** is the information a planner uses to decide what can happen next. For a deterministic search problem, specify the initial state, legal actions, transition caused by each action, step cost and goal test. Two histories can safely share one state when they agree on goal status and all their possible future actions, costs and successor states are equivalent for the task.

Imagine three spaces in a line, entrance E, corridor C and pickup P. The robot starts at E without the parcel. Moving along one edge costs one and picking up the parcel at P costs one. The goal is E with the parcel. A position-only model would classify the starting point and the successful endpoint identically. It cannot even state the goal correctly.

Use a pair (position, carrying). Moving changes position. Pickup changes carrying from false to true without changing position. The state graph now has two layers, one per flag value. The pickup action connects those layers. A repeated physical square can be a first visit to a new planning state.

## Keep the state different from its search record

A record in the search algorithm may also contain the cost so far, a parent pointer and the action that led to it. Those fields allow the planner to compare routes and reconstruct the winning sequence. They need not all participate in the key used to merge histories.

For ordinary additive costs and no resource limits, two arrivals at an otherwise equivalent state can be compared by cost alone. Every continuation available to the more expensive arrival is also available to the cheaper one at the same additional cost. Discarding the more expensive route cannot harm the optimum. With unequal edge costs, update the stored best cost when a cheaper arrival is found.

A deadline or battery changes this reasoning if the remaining resource affects legal continuations. A route with lower monetary cost may use more energy and leave too little charge to reach a charger. You may need an additional state component or a set of nondominated cost-resource records. Include only distinctions that can change an action, a future cost or the goal.

## Trace the returning robot

Use the three-space map. Each move and pickup costs one. Record the state key after each action and the cost to reach it. Assume the parcel remains carried once collected.

| Action | Position | Carrying | Cost | Goal? |
| --- | --- | --- | --- | --- |
| Start | E | No | 0 | No |
| Move | C | No | 1 | No |
| Move | P | No | 2 | No |
| Pick up | P | Yes | 3 | No |
| Move | C | Yes | 4 | No |
| Move | E | Yes | 5 | Yes |

A position-only visited set could reject the pickup itself because P was already seen. Even if pickup were automatic on arrival, it would reject the return to C. The pair key visits six distinct states. Any successful path must travel two edges each way and perform one pickup, so the five-unit witness is optimal.

## A key that remembers too much

A developer stores the complete list of past moves inside every visited key on a map with two neighboring squares and no goal reachable.

1. A two-square map limits the visited set to two distinct keys.
2. Every round trip returns to the same square with two more steps in the history.
3. After the first two insertions, every new visit will be rejected as a duplicate.

### Feedback

1. **First error.** The key includes the history. A visit to A with an empty path and a return to A after A → B → A produce different keys. The bound on squares does not bound path lengths.
2. That describes exactly how distinct keys keep appearing. Compare the first three visits to A after zero, two and four moves.
3. The history keeps growing, so the search may never exhaust its frontier. If no future rule depends on the history, use a position key and store a separate parent link for reconstruction.

## Decide how many battery states matter

A robot moves on twelve squares and can carry one parcel. A battery contains an integer charge from zero through four. Every move consumes one unit, pickup is free, and a charger at one square restores charge to four. Give an upper bound on the number of state keys. At the same position and parcel status, compare records A with cost 8 and charge 3, B with cost 10 and charge 2, and C with cost 6 and charge 1. Which can be discarded if extra charge never hurts and costs are additive?

### Hint

Count the possible values of each independent state component. For pruning, require that an alternative be no more expensive and have at least as much remaining charge.

### Solution

The product bound is 12 × 2 × 5 = 120 states. Some combinations may be unreachable. A dominates B because it costs two less and has one more unit of charge. Any continuation feasible for B can be followed from A under the stated monotonicity assumption.

C is cheaper than A but has less charge. A future movement requirement of two steps before the next charger could make C unusable, while a one-step goal might favor C. Keep A and C. If carrying extra charge incurred an additional penalty or changed which actions were legal, the dominance proof would need to be reconsidered.
