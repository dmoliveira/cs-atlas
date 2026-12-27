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
