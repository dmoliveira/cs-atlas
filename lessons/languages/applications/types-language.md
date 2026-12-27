# Check a whole expression before choosing a branch

Add booleans and a conditional expression to the calculator. Integer literals have type Int. True and false have type Bool. Addition takes two Int values and returns Int. A comparison using less than takes two Int values and returns Bool.

The rule for a conditional requires a Bool test and two branches of the same type. The common branch type is the type of the whole expression. Try this example.

~~~text
if 3 < 5 then 7 + 1 else false
~~~

The test has type Bool. The first branch has type Int. The second has type Bool. The checker can give a precise explanation at the conditional because the types disagree.

Running only the selected branch would produce eight. That result hides the inconsistency from a test using the literal three. Change the input to six and the interpreter returns false. A caller expecting an integer would receive an unexpected kind of value.

A type rule gives every well-formed expression a predictable interface. To repair the example, replace false with an integer value representing the intended alternative. Then check whether the new value actually makes sense for the calculation.

For the project, try annotating each node in the syntax tree with its inferred type. When a child is already invalid, report that error before reporting a mismatch in an enclosing expression.

### Predict

In `if 4 < 2 then 8 else 1 + 2`, what number would the evaluator return after the type check succeeds?

### Hint

Both branches produce integers. The comparison is false, so choose the second branch.

### Answer

**3**. The false branch adds one and two.

## Catch a unit mismatch even when both inputs are numbers

A scheduling extension accepts times in minutes and distances in kilometers. A developer calculates `tripMinutes + routeKilometers` using two integer variables. The ordinary Int rule accepts this expression even though the sum has no useful unit.

Attach a unit to each quantity. The addition rule now requires matching units. A comparison also requires matching units, although the result is still a Boolean. Multiplying a speed in kilometers per hour by a duration in hours gives a distance in kilometers.

Consider a route of 12 kilometers covered at 24 kilometers per hour. The ratio gives half an hour. To add a six-minute stop, convert the travel time to thirty minutes first. The total is thirty-six minutes.

Even with unit checking, a conversion can contain a numerical mistake. A function claiming to return minutes could multiply by 100 instead of 60. A known input and output pair exposes that error.

### Predict

Would an addition rule requiring identical units accept 30 minutes plus 0.5 hours before conversion? Answer yes or no.

### Hint

The quantities describe time, but the representation uses two different units.

### Answer

**no**. Convert the half hour to thirty minutes first. The resulting sum is sixty minutes.

## Infer the type of a calculator tree

Write `infer(node)` for number and Boolean leaves, binary nodes `["+", a, b]` or `["<", a, b]`, and conditional nodes `["if", test, yes, no]`. Return `"Int"`, `"Bool"` or `"Error"` using the first case’s rules. All numbers are integers and every node has the stated shape.

### Starter

~~~js
function infer(node) {
  if (typeof node === "boolean") return "Bool"
  return "Int"
}
~~~

### Test cases

~~~json
[
  [[["+",1,2]],"Int"],
  [[["<",3,5]],"Bool"],
  [[["if",["<",3,5],["+",7,1],false]],"Error"],
  [[["if",false,["<",1,2],true]],"Bool"],
  [[["if",0,1,2]],"Error"],
  [[["+",true,1]],"Error"],
  [[["if",true,42,["<",true,false]]],"Error"]
]
~~~

### Hint

Check the types of the children before choosing the parent’s type. Both branches must be checked even when the test is a Boolean literal.

### Solution

~~~js
function infer(node) {
  if (typeof node === "number") return "Int"
  if (typeof node === "boolean") return "Bool"
  const [op, first, second, third] = node
  const a = infer(first)
  const b = infer(second)
  if (op === "if") {
    const c = infer(third)
    return a === "Bool" && b === c ? b : "Error"
  }
  if (a !== "Int" || b !== "Int") return "Error"
  return op === "+" ? "Int" : "Bool"
}
~~~

For a conditional, equal branch types of Error still return Error. An invalid test also causes the whole conditional to fail. The traversal visits every node once and uses a call stack proportional to the tree depth.

Compare this static pass with an evaluator that runs only the chosen branch. Test both on a false branch that contains an invalid comparison. That example separates the two responsibilities clearly.

## Locate a type error in a branch that never runs

A calculator offers a conditional shortcut. If the test is true, the expression returns the integer seven. Otherwise it calculates a fallback value. The main test is the literal true in every trial, so the fallback never runs during ordinary evaluation.

A static checker still visits the fallback. A comparison is a valid Boolean expression, but it cannot stand in for an integer when the other branch returns seven. A comparison can instead select between two integer alternatives.

The last trial introduces a faulty addition inside that nested conditional. Even though both conditionals have predictable tests, the type rules still apply to every operand. Start at the leaves, work upward and identify the first node whose rule fails.

The checker reports only the type of the root. A useful editor would preserve the path to the first failing node so the author can repair the smallest relevant expression.

### Inputs

~~~json
[
  ["Integer fallback",[["if",true,7,["+",2,3]]]],
  ["Comparison as fallback",[["if",true,7,["<",2,3]]]],
  ["Comparison as a test",[["if",true,7,["if",["<",2,3],1,0]]]],
  ["Bad addition inside",[["if",true,7,["if",["<",2,3],1,["+",false,0]]]]]
]
~~~

### Predict

How many of the four trees would a test that evaluates only the chosen branch successfully run to the value seven?

### Hint

Consider which subtree the literal true selects before inspecting the fallback.

### Answer

**4**. Every test selects the same integer literal. None of the fallback expressions is evaluated, so this runtime test misses both static errors.

### Observations

~~~json
[
  ["Int","The addition returns an integer. Both branches agree and the main test is Boolean."],
  ["Error","The comparison itself is valid. Its Boolean result conflicts with the integer in the first branch."],
  ["Int","The nested conditional converts a Boolean choice into an integer result. Both alternatives have the same type."],
  ["Error","The addition receives a Boolean operand. Its error propagates through both conditionals."]
]
~~~

### Transfer

The language designer proposes checking only branches that a compiler can prove reachable. In the last trial, would this rule change the outcome? Now replace the outer true and the inner comparison with independent Boolean inputs. Which combination exposes the faulty addition?

### Worked solution

With the original constant tests, the outer fallback is unreachable, so checking only reachable expressions would accept the tree. With independent inputs, the outer test must be false to enter the fallback. The inner test must also be false to select the addition. That path tries to add a Boolean to an integer. A checker that accepts the tree for arbitrary inputs must account for that path.
