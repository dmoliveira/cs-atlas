# How can a calculator evaluate a tree using only a small stack?

A compiler has already grouped an expression into a syntax tree. The device that will run it understands only a short list of instructions and has no operation for evaluating a whole tree. How can the compiler arrange the instructions so that each operation finds its inputs ready, including when the two sides of a subtraction have different sizes?

## Give each instruction a stack effect

A **stack machine** keeps temporary values in last-in, first-out order. Write the stack from bottom to top, with the rightmost entry available first. PUSH n appends a numeric literal. ADD, SUB and MUL each require two values. Pop the right operand, pop the left, compute the specified result and push it back.

A literal changes the stack height by +1. Each binary operation takes two values and returns one, so its net effect is −1. That change alone does not describe the full precondition. A stack with height one still lacks a second operand, even though subtracting one from the height would leave a nonnegative number.

~~~js
function evaluate(program) {
  const stack = []
  for (const [op, value] of program) {
    if (op === 'PUSH') {
      if (!Number.isFinite(value)) throw new Error('Bad literal')
      stack.push(value)
      continue
    }
    if (!['ADD', 'SUB', 'MUL'].includes(op)) throw new Error('Unknown op')
    if (stack.length < 2) throw new Error('Missing operand')
    const right = stack.pop()
    const left = stack.pop()
    const result = op === 'ADD' ? left + right :
      op === 'SUB' ? left - right : left * right
    stack.push(result)
  }
  if (stack.length !== 1) throw new Error('Expected one answer')
  return stack[0]
}
~~~

~~~try
// Swap the first two pushes. Why does subtraction expose the order in which values leave the stack?
console.log(evaluate([['PUSH',8], ['PUSH',3], ['SUB'], ['PUSH',2], ['MUL']]))
~~~

Assume arithmetic results remain representable. Instructions use arrays such as `['PUSH', 8]` and `['SUB']`. The final height check detects a program that leaves unrelated values behind.

## Compile children before their parent

For a literal, emit its PUSH. For a binary expression, compile the left child, then the right child, then emit the operator. This is a **postorder traversal** because the node’s own instruction comes after its descendants. The source parentheses have already shaped the tree and require no runtime operation.

To justify the rule, prove a stronger statement than “returns the right answer on an empty stack”. Starting with any existing stack S, the compiled code for one expression leaves S untouched below one new result. A literal does exactly this. For a binary node, the left child adds its result above S. The right child preserves that enlarged stack and adds its own result. The operator consumes only those top two values, leaving the combined result above the original S.

This structural induction explains why the compiler can translate a large tree one subtree at a time. Each piece has the same local promise, so a right subtree cannot damage a result waiting below it.

## Execute a calculation with a waiting left operand

Evaluate `12 - (2 + 3) * 2`. Follow the compiled program from top to bottom. Predict the highest stack depth before reading the final instruction.

| Instruction | Stack afterward | Reason |
| --- | --- | --- |
| PUSH 12 | [12] | Save the outer left operand |
| PUSH 2 | [12, 2] | Begin the sum |
| PUSH 3 | [12, 2, 3] | Supply its right operand |
| ADD | [12, 5] | Finish the parenthesized sum |
| PUSH 2 | [12, 5, 2] | Supply the multiplier |
| MUL | [12, 10] | Finish the right subtree |
| SUB | [2] | Compute 12 − 10 |

The deepest point has three entries. The waiting 12 survives every instruction in the right subtree. Check with direct arithmetic. The sum is five, the product ten and the final difference two. Reversing the two final pops would give negative two, a fault that tests using only addition and multiplication would miss.

## A verifier that checks only the final number

A proposed verifier counts pushes and binary operations for the program PUSH 4, ADD, PUSH 9.

1. Both PUSH instructions together contribute +2 to the stack height.
2. A successful ADD removes two values and pushes one, giving a net change of −1.
3. The net change is +1, so this program can execute from an empty stack and leave one result.

### Feedback

1. Each PUSH adds one value if execution reaches it.
2. This is the correct effect of a legal ADD. Its minimum required input height is still two.
3. **First error.** Just before ADD the stack contains only 4. A later PUSH cannot supply a missing earlier operand. The order PUSH 4, PUSH 9, ADD has the same net change and passes the intermediate check.

## Predict the peak before executing

For left-first compilation, derive a rule for the maximum additional stack depth D of a binary expression from its children’s depths. Apply it to `(1 + 2) + (3 + (4 + 5))`. Compare with the fully left-associated sum of the same five small integers. When is it legitimate to rearrange the expression to save stack space?

### Hint

The left subtree begins with no temporary result above the incoming stack. The right subtree begins with the left result already occupying one slot.

### Solution

A literal has D = 1. A binary node has D = max(D(left), 1 + D(right)). The sum 4 + 5 needs two entries. The subtree 3 + (4 + 5) needs three. Combining it with (1 + 2), whose depth is two, gives max(2, 1 + 3) = 4.

The fully left-associated version reduces each partial sum before pushing another literal, so it peaks at two. The rearrangement preserves the value for exact addition of these small integers. Floating-point rounding, overflow rules, subtraction or side effects can make rearrangement change the program’s meaning. Require a valid equivalence argument first.
