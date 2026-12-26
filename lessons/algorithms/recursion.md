# Where does a paused calculation wait?

A folder holds two files and another folder. To show its total size, a file manager must count the files inside that nested folder too. The folder inside it follows the same rules. How can one short function handle any finite depth, and how does it remember the work that was still waiting when it entered a subfolder?

## Give each call a precise promise

Represent a file by its byte count and a folder by a list of children. Assume each item belongs to exactly one parent except the root, and there are no links back to an ancestor. Count file contents only. A call on any item promises to return the sum of all file bytes at or below that item.

~~~js
function bytes(item) {
  if (item.kind === 'file') return item.size
  let total = 0
  for (const child of item.children) {
    total += bytes(child)
  }
  return total
}
~~~

~~~try
// Add another empty folder before the file. How many calls does it add, and what happens to the total size?
const file = { kind: 'file', size: 12 }
console.log(bytes({ children: [{ children: [] }, file] }))
~~~

A file is a **base case**. Its answer is already present. An empty folder also finishes without any recursive calls because the loop has no children. For a larger folder, the files are partitioned among its children. If each call gives the correct answer for its own smaller part, adding those answers counts every file exactly once.

To justify termination, use the number of items in the current subtree as a size measure. Each child subtree leaves out at least its parent and therefore contains fewer items. Repeated strict decreases of positive integers must stop. A folder shortcut pointing back to an ancestor would break this reasoning and require a separate policy for cycles and repeated visits.

## Draw a frame for work in progress

A function call needs a place for its argument, its local variables and a way to resume the caller. Draw that information as a **frame** on a stack. When a folder asks for a child’s size, the folder’s loop waits with its running total. The child gets its own frame. Returning removes the child frame and supplies a value to the waiting addition.

If the root has a ten-byte file and then an empty folder, the root’s total is ten when that folder begins. The empty folder’s own total begins at zero. Returning zero leaves the root at ten. Confusing the two totals can lead to accidental double counting when writing an iterative simulation.

Each item is visited once in this tree, so the total number of calls grows linearly with the item count. The largest number of simultaneously active frames instead depends on the deepest root-to-leaf path. A long narrow tree may exceed a runtime’s call stack even when the proof of mathematical termination is sound.

## Trace descent and return separately

Root contains a 3-byte file, folder B and a 2-byte file in that order. B contains a 4-byte file and a 5-byte file. Treat each file call as a single step. Predict which total changes at each return.

| Event | Root total | B total | Work still waiting |
| --- | --- | --- | --- |
| Read first file | 3 | Absent | B then last file |
| Enter B | 3 | 0 | Finish B first |
| Return 4 | 3 | 4 | B has one more file |
| Return 5 | 3 | 9 | Return B to root |
| Add B’s result | 12 | Finished | Last file |
| Return 2 | 14 | Finished | Return root total |

The independent check is 3 + 4 + 5 + 2 = 14. At the deepest moment there are only three active calls, root, B and one file. Six calls occur over the entire trace. Keep these two counts separate when estimating time and memory.

## A base case that can be missed

A function on nonnegative integers returns zero at n = 0 and otherwise returns 1 + f(n − 2). A reviewer argues that it always terminates.

1. Each recursive call reduces the argument by two.
2. Every decreasing integer sequence must reach zero.
3. Therefore f(5) stops at the base case.

### Feedback

1. The update reduces n by two. A proof also needs the recursive arguments to remain inside a domain with a lower bound.
2. **First error.** Starting at five gives 5, 3, 1, −1. The sequence skips zero and leaves the promised domain. Integers can keep decreasing below zero.
3. The base case is unreachable from odd inputs. If the intended answer counts complete pairs, stop at n < 2 for nonnegative inputs.

## Replace recursive calls with a work list

Write an iterative folder-size function using an explicit stack of items. Use the same tree assumptions and explain an invariant that proves it returns the same size. Compare its maximum number of waiting items with the recursive version on a root containing a thousand files and no nested folders.

### Hint

Keep a running total of processed file sizes. Think of each waiting item as representing all the uncounted files in its subtree.

### Solution

~~~js
function iterativeBytes(root) {
  const pending = [root]
  let total = 0
  while (pending.length) {
    const item = pending.pop()
    if (item.kind === 'file') total += item.size
    else for (const child of item.children) pending.push(child)
  }
  return total
}
~~~

~~~try
// Reverse the child order. Use a log immediately after pop to see which item the explicit stack visits first.
const a = { kind: 'file', size: 12 }
const b = { kind: 'file', size: 7 }
console.log(iterativeBytes({ children: [a, { children: [b] }] }))
~~~

The total plus the sizes of all pending subtrees is always the original size. Processing a file moves its bytes into the total. Expanding a folder replaces it by an equivalent collection of children. With nothing pending, the total is the full answer.

On the wide root this version stores a thousand pending file references at once. The recursive loop needs just the root frame and one file frame at a time. An explicit stack of folder iterators could also advance one child at a time.
