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

## Move parentheses without changing the order of the numbers

Four students write expressions using the same numbers and operators in the same order. They disagree about the result. The only difference is where they put parentheses.

Trace a tree from its root. The root operation runs after both child expressions have produced their values. A root subtraction with a multiplication on the right means the product is ready before the subtraction happens.

Without parentheses, the two subtractions group from the left and multiplication binds more tightly. Parentheses can force a smaller expression to become a single operand of multiplication. They can also change which subtraction supplies the right operand of another.

The tree stores those decisions directly. Once the grouping is known, the evaluator can compute the result without consulting the original punctuation.

### Inputs

~~~json
[
  ["No parentheses",[[18,"-",4,"-",2,"*",3]]],
  ["Group the middle",[[18,"-","(",4,"-",2,")","*",3]]],
  ["Group the left",[["(",18,"-",4,"-",2,")","*",3]]],
  ["Group the right",[[18,"-","(",4,"-",2,"*",3,")"]]]
]
~~~

### Predict

What result would the unparenthesized expression produce if subtraction were incorrectly grouped from the right while multiplication kept its precedence?

### Hint

Write the right operand of the first subtraction as a complete expression before evaluating it.

### Answer

**20**. Right grouping gives 18 − (4 − 2 × 3). The inner subtraction yields −2, so the outer subtraction yields 20.

### Observations

~~~json
[
  [["-",["-",18,4],["*",2,3]],"The left child is fourteen and the right child is six. The root returns eight."],
  [["-",18,["*",["-",4,2],3]],"Four minus two becomes a single factor. Its product with three is six, so the result is twelve."],
  [["*",["-",["-",18,4],2],3],"The two subtractions finish first. Multiplying twelve by three gives 36."],
  [["-",18,["-",4,["*",2,3]]],"The right child evaluates to minus two. Subtracting it from eighteen gives twenty."]
]
~~~

### Transfer

A pretty-printer wants to drop parentheses from the fourth trial while preserving the tree. Can it do so? Give a second example where dropping parentheses changes the tree even though the numeric result is preserved.

### Worked solution

The fourth trial needs its parentheses. Without them, the first trial’s tree gives eight instead of twenty. For a case where the value survives, compare 2 + (3 + 4) with 2 + 3 + 4. The first tree groups the last two leaves and the second groups the first two. Both yield nine. A printer promising the same tree must preserve the grouping even there.
