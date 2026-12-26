# Why does a new brush stroke erase the redo history?

Draw a circle, draw a line, undo the line, then draw a square. In a simple drawing program the old line is no longer available through Redo. The program has to decide which histories remain consistent with the picture you see. Two stacks give a compact way to express that decision. What belongs on each one?

## Define the top by what it lets you do

A **stack** is a collection with a distinguished end called the top. Push puts an item there, peek reads the item there, and pop removes and returns it. Since each new item covers the previous top, removal is last in, first out. Define what happens on an empty pop. A disabled button or an explicit empty result is easier to reason about than an accidental command with missing data.

Use an array with its right end as the top. Store each editing command with enough information to apply and reverse it. A move can remember the object and its previous and new coordinates. An erase might need to retain the erased shape, its color and its position in the layer order. The text “erased a shape” would be a poor undo record.

When the user performs a new edit, apply it and push its record onto the done stack. On undo, take the most recently applied record, reverse its effect and move it to a redo stack. A redo performs the opposite transfer. The newest undo must be the next redo because that command was originally applied to the state now on screen.

## Preserve the relationship between picture and history

An invariant ties the picture to the stacks. Starting with the original canvas and replaying the done stack from bottom to top should reproduce the visible picture. Popping the redo stack in order should reproduce the continuation that was just undone. New input after an undo makes a different continuation possible.

~~~js
function recordEdit(history, command) {
  command.apply()
  history.done.push(command)
  history.redo.length = 0
}

function undo(history) {
  if (!history.done.length) return false
  const command = history.done.at(-1)
  command.reverse()
  history.done.pop()
  history.redo.push(command)
  return true
}
~~~

~~~try
// Undo twice after one edit. Does the second request change either stack? Add another edit to test the redo rule.
const history = { done: [], redo: [] }
const picture = []
const dot = { apply() { picture.push('dot') }, reverse() { picture.pop() } }
recordEdit(history, dot)
console.log(undo(history), undo(history))
console.log(picture, history.done.length, history.redo.length)
~~~

Assume commands either succeed or leave the picture unchanged on failure. Reversing before transferring the record keeps the history intact if the operation throws. More complicated editors can preserve alternate futures in a tree. These two stacks deliberately model a single timeline.

The cost of moving a record is separate from the cost of reversing it. Restoring a large bitmap can require copying many pixels even when the stack operations are cheap.

## Trace a history with two undos

Let A, B and C stand for three successful edits. D is a new edit made after one redo. The rightmost letter is always the top. Predict the next available redo after each operation.

| Operation | Done | Redo | Next redo |
| --- | --- | --- | --- |
| Apply A, B, C | ABC | Empty | None |
| Undo C | AB | C | C |
| Undo B | A | CB | B |
| Redo B | AB | C | C |
| Apply D | ABD | Empty | None |
| Undo D | AB | D | D |

At the end the visible history is AB again. Earlier, the same visible history allowed a redo of C. This time redo offers D. The canvas alone cannot reconstruct the history. The state of the editor includes information about which actions are still available to the user.

## A bracket checker with an early celebration

A parser checks the characters `([)]`. It pushes opening brackets and should match each closing bracket to the latest unmatched opening one.

1. After the first two characters the stack contains an opening parenthesis below an opening square bracket.
2. The closing parenthesis can remove the matching opener from the bottom.
3. The square brackets then cancel, so the sequence is valid.

### Feedback

1. The first open bracket is pushed first and the second becomes the top. The order matters.
2. **First error.** Only the top is eligible. A closing parenthesis meets a square bracket here, so the nesting is already invalid. Removing a deeper match would allow crossed pairs.
3. The counts balance, yet the pairs cross. A valid order for those four characters would be `([])`.

## Evaluate a calculation without parentheses

A small calculator reads numbers and operators from left to right. Each number is pushed. Each binary operator pops two operands, computes a result and pushes it back. Evaluate `8 3 1 + 2 * -`. Give two distinct reasons a token sequence could be invalid even when all its tokens are recognized. Supply a short failing input for each reason.

### Hint

For subtraction, name the first item popped “right”. After the last token, check how many complete expressions remain.

### Solution

Pushing 8, 3 and 1 gives [8, 3, 1]. Addition replaces the last pair with 4, leaving [8, 4]. Push 2, then multiply the top pair to reach [8, 8]. Subtraction pops the right 8 and then the left 8. The single final answer is zero. Test operand order separately with `9 2 -`, which must give 7.

The input `4 +` reaches an operator with only one operand. Stop before attempting either pop. The input `4 5` has no such failure, yet ends with two answers. Requiring exactly one remaining value catches the incomplete calculation.
