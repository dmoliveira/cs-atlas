# Can one stop identify a passenger’s building?

The shuttle planner assigns each building a recommended pickup stop. The science hall and workshop both use Park. The library uses Gate. The sports center uses River. A driver wants to infer a passenger’s destination building from the stop they selected.

Represent each assignment as an ordered pair. The first coordinate names a building, and the second names a stop. Every building has exactly one recommendation. That makes the relation a function from the set of buildings to the set of stops.

~~~text
Building       Stop
Science        Park
Workshop       Park
Library        Gate
Sports         River
~~~

A function is **injective** if distinct inputs always get distinct outputs. This function is not injective because Science and Workshop share Park. To recover a unique building from every assigned stop, you would need injectivity.

A function is **surjective** onto a specified target set if every target appears as an output. If the target set is Park, Gate and River, this assignment is surjective. If the target set also includes East, then East has no preimage and surjectivity fails. The assignment itself has stayed the same. The set of outputs the specification demands has changed.

A **bijection** is both injective and surjective. Its reversed pairs form a function on the whole target set. Our reverse lookup should instead return a set of candidates, including an empty set when a stop has no assigned building.

### Predict

Move Workshop to East and take all four stops as the target set. Can the reversed assignment now give exactly one building for every stop?

### Hint

Check whether any stop is used twice and whether any target stop has been left unused.

### Answer

**yes**. Science, Workshop, Library and Sports now use Park, East, Gate and River respectively. All four stops appear once. The relation is a bijection.

## Follow a recommendation through another lookup

The transit office assigns a fare zone to every pickup stop. Park and Gate lie in zone 1. River and East lie in zone 2. A trip can now follow a two-step rule from building to stop to zone. Mathematicians call this **composition**.

With the original assignments, Science, Workshop and Library reach zone 1. Sports reaches zone 2. Even if every building is moved to its own stop, the zone lookup would still collapse multiple buildings into the same zone.

Write the composition as `zone(stop(building))`. The inner lookup is evaluated first. The order matters because building names and zone identifiers are different types of data. Applying the zone rule directly to the building name would ask the lookup to handle an input outside its domain.

A useful theorem follows from the definitions. If the two functions are injective, the composition is injective. Take two inputs that give equal final outputs. Injectivity of the second function forces equality of the intermediate stops. Injectivity of the first then forces equality of the buildings. The counterexample with fare zones shows why the second assumption matters.

If the office promises only the zone, storing one direct table from building to zone can be enough. If it must also print the walking instructions to a particular stop, the direct table loses the necessary intermediate information.

### Predict

Keep the original building assignments. How many different buildings map to zone 1? How many map to zone 2? Enter both counts in that order.

### Hint

Replace the stop in each row of the table by its zone, preserving each building row.

### Answer

**3, 1**. The two Park buildings and the Gate building use zone 1. Only the sports center uses River and reaches zone 2.

## Check whether a recommendation table is reversible

Write `reversible(stops, targets)`. The first array lists one recommended stop for each building, in building order. The second lists the distinct stops in the target set. Return true exactly when every assigned stop is in the target and every target is assigned to exactly one building.

### Starter

~~~js
function reversible(stops, targets) {
  return stops.length === targets.length
}
~~~

### Test cases

~~~json
[
  [[["P","P","G","R"],["P","G","R","E"]],false],
  [[["P","E","G","R"],["P","G","R","E"]],true],
  [[["P","G"],["P","G","R"]],false],
  [[["P","X"],["P","G"]],false],
  [[[],[]],true]
]
~~~

### Hint

Equal lengths are necessary. Check distinct membership as well, including names that do not belong to the target set.

### Solution

~~~js
function reversible(stops, targets) {
  const chosen = new Set(stops)
  return stops.length === targets.length &&
    chosen.size === stops.length &&
    targets.every(stop => chosen.has(stop))
}
~~~

The first check forces equal cardinalities. The second rules out repeated assignments. The third proves that every target is present. Since the target has no duplicates and the two sets have equal size, there is no room for an extra stop outside it.

The empty assignment succeeds because there is no building missing a recommendation and no target missing a preimage. A planner might reject an empty map for practical reasons. That requirement belongs in a separate validation rule.

## Detect an unused stop in a building assignment

A campus has three buildings and three recommended boarding stops, Gate, Hall and Park. An assignment lists one stop per building. A reverse lookup should take any of the three stops and return exactly one building.

A teammate checks only that the two lists have equal lengths. That test cannot detect two buildings assigned to the same stop, a missing stop or a stop outside the published list.

Keep the target list fixed in the first three experiments. Move one building at a time. In the final experiment add a fourth target without adding another building.

To reason about the inverse, imagine collecting all building IDs in a separate box for each target. An empty box makes the reverse lookup undefined. A box holding several IDs makes it ambiguous.

### Inputs

~~~json
[
  ["One each",[["Gate","Hall","Park"],["Gate","Hall","Park"]]],
  ["Shared gate",[["Gate","Gate","Park"],["Gate","Hall","Park"]]],
  ["Unknown stop",[["Gate","Lab","Park"],["Gate","Hall","Park"]]],
  ["One extra target",[["Gate","Hall","Park"],["Gate","Hall","Park","Lab"]]]
]
~~~

### Predict

How many assignments have the same number of buildings and targets yet fail the reverse lookup?

### Hint

Use the lengths of the input lists first. Then inspect which of the equal-length cases fail.

### Answer

**2**. The shared gate and the unknown stop both fail despite having three entries in each list. The last row has unequal lengths.

### Observations

~~~json
[
  [true,"Each target has exactly one building."],
  [false,"Two buildings share Gate and Hall receives none."],
  [false,"The assignment includes a stop outside the target set."],
  [false,"All assignments are distinct, but Lab has no building."]
]
~~~

### Transfer

A programmer checks that every assigned stop is valid and that no stop occurs twice. When is this enough to guarantee every target is used? Explain using the number of buildings and targets.

### Worked solution

For finite lists of equal size, every building then occupies a different valid target. If a target were unused, fewer places would remain than buildings, contradicting uniqueness. With fewer buildings than targets, the fourth trial shows how an unused target can survive both checks.
