# Resolve a name inside a nested expression

Extend the interpreter with a local binding written `let name = value in body`. Evaluate the value in the surrounding environment. Then create a new environment containing a binding for name and evaluate the body there.

Follow this expression with an initially empty environment.

~~~text
let price = 6 in
  let fee = price + 1 in
    let price = price * 2 in
      price + fee
~~~

The outer binding sets price to six. The next value expression finds that binding and sets fee to seven. The inner value expression also sees price equal to six because its new binding is still being computed. It produces twelve.

At the final addition, the closest price is twelve. Looking up fee skips the innermost environment and finds seven. The final answer is nineteen. The earlier price remains available to expressions outside the innermost body.

Draw the environments as a chain of frames. Each frame contains one binding and a link to the surrounding frame. Lookup starts at the current frame. Evaluation of a local expression can pass a new frame to its body while leaving the surrounding frame available for the next sibling expression.

A missing name is an error. In particular, a missing binding cannot safely be treated as zero because zero may be a legitimate value supplied by a user.

### Predict

Change only the outer price from 6 to 4. What value does the complete expression now produce?

### Hint

Recalculate fee and the inner price using the new outer value.

### Answer

**13**. The fee becomes five and the inner price becomes eight. Their sum is thirteen.

## Find a binding that shadows a nonzero value

Evaluate `let x = 9 in (let x = 0 in x + 2) + x`. The first operand has its own local x. Its result is two. When the interpreter moves to the second operand, it must use the surrounding environment again. The overall result is eleven.

Two implementation mistakes have distinct signatures. If lookup skips values that evaluate to false, the first operand finds nine and returns eleven. The final result becomes twenty. If a shared dictionary is permanently overwritten by the inner assignment, the second operand sees zero. The result becomes two.

Separate frames avoid both problems. Stop lookup as soon as you find the requested name, even if its value is zero. Evaluate each sibling with the same incoming environment, passing an extended chain only to the body that introduced the new binding.

### Predict

Evaluate `let x = 5 in (let x = x + 1 in x) * x` under the same rules.

### Hint

The left operand creates a new binding with value six. The right operand uses the outer frame.

### Answer

**30**. The left operand returns six and the right one returns five. Their product is thirty.

## Evaluate local bindings without leaking them

Write `evaluate(expr)` for a well-scoped tree. Leaves are numbers or strings naming variables. Binary nodes are `["+", left, right]` or `["*", left, right]`. A local expression is `["let", name, value, body]`. Return the number produced by the tree, beginning with an empty environment.

### Starter

~~~js
function evaluate(expr) {
  return typeof expr === "number" ? expr : 0
}
~~~

### Test cases

~~~json
[
  [[["let","x",9,["+",["let","x",0,["+","x",2]],"x"]]],11],
  [[["let","x",5,["*",["let","x",["+","x",1],"x"],"x"]]],30],
  [[["let","price",6,["let","fee",["+","price",1],["let","price",["*","price",2],["+","price","fee"]]]]],19],
  [[["let","a",2,["let","b",3,["*","a","b"]]]],6],
  [[["+",["let","n",7,"n"],["let","n",3,"n"]]],10],
  [[0],0]
]
~~~

### Hint

For a local binding evaluate the value with the old chain first. Search for variables in the most recent frame before continuing outward.

### Solution

~~~js
function evaluate(expr) {
  function value(node, env) {
    if (typeof node === "number") return node
    if (typeof node === "string") {
      for (let frame = env; frame; frame = frame.outer) {
        if (frame.name === node) return frame.number
      }
      throw Error("Unbound name " + node)
    }
    const [op, left, right, body] = node
    if (op === "let") {
      const number = value(right, env)
      return value(body, { name: left, number, outer: env })
    }
    const a = value(left, env)
    const b = value(right, env)
    return op === "+" ? a + b : a * b
  }
  return value(expr, null)
}
~~~

The new frame points to the old environment. Neither branch of a binary expression changes the chain available to its sibling. A variable reference walks at most as many frames as there are enclosing local bindings.

Try recording how many frames each reference visits. The price example would search two frames for fee and one for the final price. This is a small model of how an interpreter can resolve names without copying every outer variable.

## Check which value a local calculation captures

A billing expression starts with a base price of four. A rush order doubles that price. The service fee is one more than the price at the point where the fee is calculated. The final total adds the current price and the saved fee.

The calculator binds a local name to a number. When it evaluates a fee expression, it immediately looks up the nearest price and stores the result. A later binding of the same price name leaves that saved number intact.

In the first trial the surcharge comes after the fee calculation. The next two trials move or rename bindings. Follow the environment from the outermost expression inward and record the price available at each use of the name.

In the final trial the promotion is local to one operand of an addition. The second operand sees the price from the enclosing expression again. This is useful for comparing an adjusted price with the original price in one calculation.

### Inputs

~~~json
[
  ["Fee before surcharge",[["let","p",4,["let","fee",["+","p",1],["let","p",["*","p",2],["+","p","fee"]]]]]],
  ["Fee after surcharge",[["let","p",4,["let","p",["*","p",2],["let","fee",["+","p",1],["+","p","fee"]]]]]],
  ["Keep both prices",[["let","p",4,["let","rush",["*","p",2],["let","fee",["+","p",1],["+","rush","fee"]]]]]],
  ["Surcharge in one operand",[["let","p",4,["+",["let","p",["*","p",2],"p"],["+","p",1]]]]]
]
~~~

### Predict

In the fourth trial, what total would a faulty evaluator return if the inner value of p leaked into the right operand?

### Hint

Keep the left result of eight. Use the leaked price when computing the fee on the right.

### Answer

**17**. The right operand would add one to eight instead of four. The faulty total would be 8 + 9.

### Observations

~~~json
[
  [13,"The fee captures five. The inner price is eight, so the final sum is thirteen."],
  [17,"The fee calculation sees the inner price of eight. It contributes nine."],
  [13,"The name rush holds eight. The original p still supplies the base for the fee."],
  [13,"The left operand returns eight. The right operand starts in the outer environment and returns five."]
]
~~~

### Transfer

Change only the original price from four to seven in the first two trials. Find both totals. Explain how the difference between them depends on the original price.

### Worked solution

The first fee is eight and the doubled price is fourteen, so the first total is 22. The second fee is fifteen, giving 29. For an original price p, the two expressions yield 2p + (p + 1) and 2p + (2p + 1). The second exceeds the first by p because only the fee calculation changes.
