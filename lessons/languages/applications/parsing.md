# Give a minus sign two jobs

An expression editor receives `9 - -2 * 3`. The scanner sees two identical minus tokens. Their grammatical roles differ. The first follows a complete operand and introduces subtraction. The second occurs where an operand must begin and introduces negation.

Extend the grammar with a rule for a signed operand. The recursive reference lets several signs nest, while parentheses still allow a whole expression to occupy one operand position.

~~~text
expression = term { ("+" | "-") term }
term       = signed { "*" signed }
signed     = "-" signed | atom
atom       = number | "(" expression ")"
~~~

Trace the input from the start. The left term is nine. The expression consumes the first minus and requests a right term. This term begins with a negation whose operand is two. The star then combines that result with three.

~~~text
subtract
  9
  multiply
    negate
      2
    3
~~~

Evaluation gives 9 − (−2 × 3) = 15. Replacing both minus signs with subtraction nodes would leave one node without a left operand. Treating every minus followed by a digit as part of a numeric token would make the scanner’s behavior depend on whitespace.

Try the same expression with no spaces. With the stated grammar the tree and result stay the same.

### Predict

Using these rules, evaluate 5 − −−3.

### Hint

The first minus connects two terms. The right operand has two nested negations.

### Answer

**2**. Negating three twice returns three. The outer subtraction gives five minus three.

## Place negation on the other side of a power

A calculator adds a power operator written as a caret. Choose the convention that a power groups more tightly than a leading minus. The expression `-2 ^ 2` should then give −4, and `(-2) ^ 2` should give +4.

Use these two rules for signed operands and powers. Leave addition and multiplication at their previous levels.

~~~text
signed = "-" signed | power
power  = atom [ "^" signed ]
~~~

The brackets mean that the second part is optional. In the first expression, signed consumes the minus and requests another signed expression. That expression reads the full power 2 ^ 2. The outer negation applies to four.

The right operand of a power is itself signed, so `2 ^ -3` is also permitted and evaluates to one eighth. The recursive call permits another power on the right. For `2 ^ 3 ^ 2` this produces two raised to the ninth power.

A parser can test these choices before implementing arithmetic. Draw the trees and inspect which operator occupies the root.

### Predict

Under these rules, what is the value of −2 ^ 3 ^ 2?

### Hint

Build the rightmost power first. Apply the leading negation last.

### Answer

**-512**. Three squared is nine. Two to the ninth power is 512, and negating the whole result gives −512.

## Build a syntax tree with unary minus

Implement `tree(tokens)` for a valid list of nonnegative integer literals and the strings `"+"`, `"-"`, `"*"`, `"("` and `")"`. Use the first grammar, without powers. Return numbers for leaves, `["neg", operand]` for negation and `[operator, left, right]` for a binary node. Group repeated binary operators from the left.

### Starter

~~~js
function tree(tokens) {
  return tokens[0]
}
~~~

### Test cases

~~~json
[
  [[[9,"-","-",2,"*",3]],["-",9,["*",["neg",2],3]]],
  [[["-","-",3]],["neg",["neg",3]]],
  [[[2,"+",3,"*",4]],["+",2,["*",3,4]]],
  [[["(",2,"+",3,")","*",4]],["*",["+",2,3],4]],
  [[[8,"-",3,"-",2]],["-",["-",8,3],2]],
  [[[0]],0]
]
~~~

### Hint

Allow the signed-operand function to call itself after consuming a minus. Let the expression and term functions each accumulate a tree from left to right.

### Solution

~~~js
function tree(tokens) {
  let i = 0
  function signed() {
    const t = tokens[i++]
    if (t === "-") return ["neg", signed()]
    if (t === "(") {
      const inside = expression()
      i++
      return inside
    }
    return t
  }
  function term() {
    let left = signed()
    while (tokens[i] === "*") {
      i++
      left = ["*", left, signed()]
    }
    return left
  }
  function expression() {
    let left = term()
    while (tokens[i] === "+" || tokens[i] === "-") {
      const op = tokens[i++]
      left = [op, left, term()]
    }
    return left
  }
  return expression()
}
~~~

The next token determines the role of a minus through the function currently reading it. Each recursive call consumes a sign or an opening parenthesis first. A term finishes its multiplication chain before the surrounding expression can combine it with another term.

The valid-input assumption lets the exercise skip a known closing parenthesis. For the project, verify that token explicitly and require the cursor to finish at the end of the list.
