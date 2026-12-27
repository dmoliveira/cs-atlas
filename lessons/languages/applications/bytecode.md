# Save stack space by choosing an evaluation order

A small calculator has room for three temporary values. Its compiler generates instructions for `8 - ((2 + 3) * (4 + 5))`. Each addition needs two slots. Combining the additions by multiplication needs a third slot while one sum waits on the stack.

With left-first evaluation, eight must stay on the stack throughout that multiplication. The calculation reaches a peak depth of four.

~~~text
Instruction          Stack after the instruction
PUSH 8                8
PUSH 2                8, 2
PUSH 3                8, 2, 3
ADD                   8, 5
PUSH 4                8, 5, 4
PUSH 5                8, 5, 4, 5
ADD                   8, 5, 9
MUL                   8, 45
SUB                   −37
~~~

Compute the multiplication first. Its peak is three. Then push eight, leaving [45, 8]. A normal subtraction would return 37. Add an instruction SWAP to exchange the top two values. The stack becomes [8, 45] and SUB gives the required −37.

This optimization is valid for the pure arithmetic expressions used here. If evaluating a subtree can print a message, update a variable or fail, changing the order can change observable behavior. Preserve the language’s evaluation rules before optimizing.

### Predict

After computing the product first and pushing eight, what is the top of the stack immediately after SWAP?

### Hint

SWAP exchanges 45 and 8. The top is the rightmost entry.

### Answer

**45**. The new stack is [8, 45], ready for subtraction.

## Compute the smallest possible peak

For a leaf the minimum peak is one. Let L and R be the minimum peaks for the left and right children. Evaluating the left first needs L slots for the left and 1 + R for the right. The larger quantity determines the peak. Evaluating the right first similarly needs the larger of R and 1 + L.

When L and R are equal, both orders require one extra slot. When one is larger, evaluate that child first. The other child’s requirement plus one fits within the larger requirement because the peaks are integers.

Consider `(7 + 8) * ((3 + 4) * (5 + 6))`. The left addition needs two slots and the right subtree needs three. Evaluating the right subtree first lets the entire expression fit in three. Since multiplication is commutative for these integers, the compiler can omit SWAP at the root.

This reasoning assumes each child is evaluated as a unit and no intermediate result is stored elsewhere. The compiler can compute the required peak with a single traversal before emitting any instructions.

### Predict

Both child subtrees require four slots. What is the minimum peak for their parent using these rules?

### Hint

Whichever subtree runs second must leave the first result undisturbed.

### Answer

**5**. The second subtree needs four slots above the one occupied by the first result.

## Predict stack savings from a reordered tree

Implement `peaks(tree)` for numeric leaves and binary nodes of the form `[operator, left, right]`. Operators are +, − and multiplication. Return [left-first peak, minimum peak] for the whole tree. Allow SWAP for subtraction. Each child must finish before the other starts, and all operations are pure.

### Starter

~~~js
function peaks(tree) {
  return typeof tree === "number" ? [1, 1] : [2, 2]
}
~~~

### Test cases

~~~json
[
  [[8],[1,1]],
  [[["-",8,["*",["+",2,3],["+",4,5]]]],[4,3]],
  [[["+",1,["+",2,["+",3,4]]]],[4,2]],
  [[["+",["+",1,2],["+",3,4]]],[3,3]],
  [[["*",["+",7,8],["*",["+",3,4],["+",5,6]]]],[4,3]],
  [[["-",["-",7,4],1]],[2,2]]
]
~~~

### Hint

Compute both peaks for each child. Use the original child depths for the fixed order and the optimized child depths for the two possible optimized orders.

### Solution

~~~js
function peaks(tree) {
  if (typeof tree === "number") return [1, 1]
  const [, left, right] = tree
  const [a, l] = peaks(left)
  const [b, r] = peaks(right)
  const fixed = Math.max(a, 1 + b)
  const leftFirst = Math.max(l, 1 + r)
  const rightFirst = Math.max(r, 1 + l)
  return [fixed, Math.min(leftFirst, rightFirst)]
}
~~~

The fixed calculation follows the source order at every node. The optimized calculation makes the best choice using the best schedules for each child. Since each subtree finishes with one result, the order affects the peak through that one waiting value.

For a chain of additions nested to the right, the fixed peak grows with the number of leaves. The optimized peak stays at two. Verify the difference by recording the stack length after each emitted instruction.

## Fit the same six operands into a smaller stack

A compiler for a pocket calculator has room for three stack values. It receives four expressions with the same six number leaves and the same five subtraction operators. The grouping varies, so their mathematical results can differ.

A leaf needs one slot. When evaluating a binary tree, one completed child waits on the stack throughout the other child’s calculation. If the child needing more slots runs first, its peak can occur before any sibling value is waiting.

For a chain growing to the right, a strict left-first compiler pushes each left operand before it can finish the chain. A compiler free to choose the order can work from the deepest pair outward and swap the two operands before each subtraction that needs it.

Look at the third trial. Its top-level children each need two slots with a good schedule. Whichever child goes second must compute with the first result still present.

### Inputs

~~~json
[
  ["Left chain",[["-",["-",["-",["-",["-",9,8],7],6],5],4]]],
  ["Right chain",[["-",9,["-",8,["-",7,["-",6,["-",5,4]]]]]]],
  ["Two short chains",[["-",["-",["-",9,8],7],["-",["-",6,5],4]]]],
  ["Pair and right chain",[["-",["-",9,8],["-",7,["-",6,["-",5,4]]]]]]
]
~~~

### Predict

How many swaps does the two-slot schedule for the right chain need if the deepest pair is evaluated left first and every other subtraction evaluates the right child first?

### Hint

The deepest subtraction already has its operands in order. Count the remaining subtraction nodes.

### Answer

**4**. Five subtractions combine six leaves. The innermost one needs no swap. Each of the remaining four pushes its left operand after its right result and must exchange the top two values.

### Observations

~~~json
[
  [[2,2],"Each subtraction leaves one result. The next operand needs one more slot."],
  [[6,2],"Left-first evaluation pushes all six leaves. Starting at the deepest pair keeps the peak at two."],
  [[3,3],"Each side needs two slots. One side must complete while the other result occupies a slot."],
  [[5,3],"The right chain can run in two slots. The completed left pair adds one waiting value during that computation."]
]
~~~

### Transfer

A compiler tries to save space by replacing a right chain of subtraction with a left chain. Evaluate the first two trials to decide whether that rewrite is valid. Give a safe way to reduce the peak without changing the tree.

### Worked solution

The left chain gives 9 − 8 − 7 − 6 − 5 − 4 = −21. The right chain starts with 5 − 4 = 1, then produces 5, 2, 6 and finally 3. The rewrite changes the value. Keep the original grouping, evaluate the deepest pair first and use a swap before each remaining subtraction to preserve operand order.
