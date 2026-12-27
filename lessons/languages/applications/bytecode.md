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
