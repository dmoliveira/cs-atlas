# Can a passenger reach the destination in two links?

A passenger starts at A and wants to reach F. The shuttle map lists undirected links A–B, A–C, C–F and B–D. A planner must answer whether the passenger can arrive using **at most** two links. The phrase includes zero and one as well as two.

Define P to mean that the starting and ending stops are the same. Let Q mean that a direct link exists. Let R mean that the endpoints have a common neighbor. A route qualifies exactly when at least one of P, Q and R is true.

For the trip from A to F, P is false and Q is false. The shared neighbor C makes R true, so the route succeeds. A trip from A to B succeeds through Q. It can have R false at the same time. A trip from an isolated stop to itself succeeds through P.

There are two directions to prove. If the test succeeds, construct a qualifying route from the successful condition. If a qualifying route exists, its length is zero, one or two. The zero case gives P. The one case gives Q. In the two case the inner stop gives R. This proves that the test covers every valid route.

A rule that checks only R has a convincing example in A to F but fails for A to B. This is a **counterexample** to the necessity of finding a shared neighbor. A sufficient condition can be useful without being necessary.

### Predict

A new edge F–A is added and C–F is removed. Can the original traveler reach F in at most two links even if the updated map has no common neighbor of A and F?

### Hint

Check the direct-link condition separately from the shared-neighbor condition.

### Answer

**yes**. The new direct link takes one step. It is enough for the full rule. Searching only for an intermediate stop would reject this valid trip.

## Prove what a rejection means

A help desk needs to explain why a trip was rejected. The denial rule should be the logical complement of the acceptance rule. A tempting implementation denies a trip if any one of the three conditions fails. That would deny A to F on the original map because P fails, even though R succeeds.

To deny a trip, every route length in the allowed range must fail. In symbols, a negated disjunction becomes a conjunction of negations.

~~~text
Accept      P or Q or R
Reject      not P and not Q and not R
~~~

You can derive this rule by considering what the passenger would have to show to overturn a decision. A single successful route is enough to overturn rejection. To defend a rejection you need an explanation covering all three route lengths.

An implementation sometimes receives incomplete information. Suppose the feed for F is missing. The absence of an entry in that feed cannot establish the absence of a link. An unknown fact cannot safely serve as a false fact. If the application must support partial maps, add an explicit unknown result and return a definite yes only when a valid route is already visible.

On a complete map, a negative result is meaningful. In contrast, a planner with a missing feed could ask for the missing data before presenting a definite rejection. Separating the logic from the reliability of the input gives users more useful explanations.

### Predict

On the original map, the planner checks A to D. Are all three denial conditions true?

### Hint

Trace a route from A through B. Determine whether the common-neighbor condition holds.

### Answer

**no**. A and D are distinct and lack a direct link. They share B as a neighbor, so the third denial condition fails. A–B–D is a qualifying route.

## Return the reason a trip qualifies

Write `routeKind(same, direct, shared)` for three Boolean facts. Return the length of the shortest qualifying route, using 0 for identical endpoints, 1 for a direct link and 2 for a common neighbor. Return −1 when none applies. Treat the facts as independent inputs to the decision procedure.

Test a case where more than one condition holds. Explain why checking the longer route first can give a correct acceptance with a wrong explanation.

### Starter

~~~js
function routeKind(same, direct, shared) {
  if (shared) return 2
  if (direct) return 1
  if (same) return 0
  return -1
}
~~~

### Test cases

~~~json
[
  [[false,false,false],-1],
  [[true,false,false],0],
  [[false,true,false],1],
  [[false,false,true],2],
  [[false,true,true],1],
  [[true,false,true],0],
  [[true,true,false],0],
  [[true,true,true],0]
]
~~~

### Hint

Evaluate qualifying lengths in ascending order. Stop at the first successful test.

### Solution

~~~js
function routeKind(same, direct, shared) {
  if (same) return 0
  if (direct) return 1
  if (shared) return 2
  return -1
}
~~~

The first successful condition gives a route. All earlier conditions have failed, so no shorter allowed route exists. When the function reaches the final return, it has evidence for every part of the denial rule.

The eight tests cover all assignments of three Boolean variables. Some combinations cannot arise on a simple graph, but they still test the decision procedure in isolation. In your planner, check that the map produces the correct facts before passing them to this helper. A correct truth table cannot repair an incorrect neighbor list.

## Use a route decision to test a mistaken implication

Consider a map with three shuttle stops A, B and C. A and B share C as a neighbor. There is also a direct connection between A and B. A passenger needs a route of at most two links.

A student claims that having a common neighbor implies that the shortest route uses two links. The first condition tells us there is a two-link walk. To establish that it is shortest we must also rule out zero and one.

Each input describes three facts in order. They say whether the endpoints coincide, whether they have a direct link and whether they share a neighbor. Keep the last fact true. Change the other two to explore exactly when the student’s claim survives.

For the last trial, use the abstract decision procedure with all three flags true. This combination can represent a map that allows a stop to have a link to itself.

### Inputs

~~~json
[
  ["Shared neighbor alone",[false,false,true]],
  ["Direct link too",[false,true,true]],
  ["Return to the start",[true,false,true]],
  ["All conditions true",[true,true,true]]
]
~~~

### Predict

In how many trials is the common-neighbor condition true while the shortest route has fewer than two links?

### Hint

Count the cases where either of the first two Boolean facts is true.

### Answer

**3**. The direct-link case gives one, and the two cases with identical endpoints give zero. All three refute the claim about the shortest route.

### Observations

~~~json
[
  [2,"There is no shorter qualifying route, so the common neighbor supplies the answer."],
  [1,"The direct connection beats the two-link walk."],
  [0,"The traveler is already at the destination."],
  [0,"A zero-link route is available regardless of the other two facts."]
]
~~~

### Transfer

Rewrite the claim as a statement that is both necessary and sufficient for the shortest route to use exactly two links. Justify both directions.

### Worked solution

The endpoints must differ, there must be no direct link, and there must be a common neighbor. Together the conditions construct a two-link route and exclude both shorter lengths. Conversely, if the shortest route has length two, its middle stop witnesses a common neighbor. Identical endpoints or a direct link would contradict minimality.
