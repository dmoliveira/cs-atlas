# Can you reverse a chain without losing its last link?

A music player keeps a queue of track records. Each record knows which track follows it. A new feature must reverse the remaining queue using the same records. You can hold a few references in local variables. The moment you redirect the first link, the rest of the queue can become unreachable. Which reference must survive each change?

## Draw identities separately from the values

A **node** in a singly linked list contains a value and a reference to the next node. The head points to the first node. A special empty reference, written `null` here, marks the end. The tracks A, B and C might occupy unrelated memory locations. Their order comes entirely from the arrows.

~~~text
head → [A] → [B] → [C] → null
~~~

Two different nodes can hold the same track title. Draw different boxes for two plays of the same song. Changing a title changes a value. Redirecting a link changes which node comes next. An external reference to a box will still point to that box even after the list has been rearranged.

To delete B when you already hold A, save a reference to B if you need its value, then assign A’s next link to B’s successor. The head now reaches A and C. Whether the detached B can be reclaimed depends on the memory model and any remaining references. For a deletion at the head, change the head itself. There is no preceding node to update.

## Keep two chains and a bridge between them

During reversal, maintain a processed prefix in reverse order and an untouched suffix in its original order. Call their heads `previous` and `current`. Initially the first chain is empty. A single iteration transfers one node from the suffix to the front of the reversed chain.

~~~js
function reverse(head) {
  let previous = null
  let current = head
  while (current !== null) {
    const rest = current.next
    current.next = previous
    previous = current
    current = rest
  }
  return previous
}
~~~

~~~try
// Keep a reference to the original head. Which link does it point to after reversal? Try reversing the result again.
const head = { value: 4, next: { value: 8, next: null } }
const result = reverse(head)
console.log(result, head.next)
~~~

The temporary `rest` keeps the suffix reachable during the transfer. At the end of each iteration the two chains together still contain every original node exactly once. The untouched part is one node shorter. For a finite chain ending in null this proves termination and shows why returning the processed head gives the entire result.

The algorithm visits each node once and uses a fixed number of local references. If another part of the program still expects the old head to begin the original order, it will now see only the old first node. Sharing mutable structure makes the effects of rewiring visible outside the function.

## Reverse four records by hand

Start with A → B → C → D. In each row, name the saved successor before crossing out the old arrow. The column for the remaining suffix shows the chain reached by current after that iteration.

| Moved | Saved successor | Reversed prefix | Remaining suffix |
| --- | --- | --- | --- |
| A | B | A | B → C → D |
| B | C | B → A | C → D |
| C | D | C → B → A | D |
| D | null | D → C → B → A | Empty |

The first move makes A point to null. It becomes the final tail. Reversing the result again should recover the same node identities in the original order. Also test an empty chain, where the loop is skipped, and a single node, where both the input and returned reference should be identical.

## A shortcut that closes a cycle

A student wants to insert node X between A and B in A → B → C. X is fresh and its next link is null. No other variable holds B.

1. Set A.next to X immediately, keeping no copy of the old link.
2. Set X.next to A.next to recover what used to follow A.
3. Following the head should now visit A, X, B and C.

### Feedback

1. **First error.** The only path to B has been overwritten. First set X.next to the old A.next, or save that successor in a temporary reference.
2. A.next now contains X. This instruction would set X.next to X and create a self-loop.
3. A traversal would visit A and then X forever. Checking that the expected tail is reachable would expose the fault.

## Remove adjacent matches in one pass

Remove every node with value 2 from 2 → 2 → 5 → 2 → 7 → 2. Preserve the identities and order of all retained nodes. Give an algorithm with no special loop for removing the first few nodes. Explain why advancing after every deletion can leave a match behind.

### Hint

Create a temporary node whose next link points to the original head. Keep a reference to the last retained node, initially this temporary one.

### Solution

~~~js
function withoutTwos(head) {
  const dummy = { next: head }
  let kept = dummy
  while (kept.next !== null) {
    const candidate = kept.next
    if (candidate.value === 2) kept.next = candidate.next
    else kept = candidate
  }
  return dummy.next
}
~~~

~~~try
// Try removing two consecutive matches at the front and at the end. What happens if every node matches?
const line = [2, 2, 5, 2].reduceRight(
  (next, value) => ({ value, next }), null)
console.log(withoutTwos(line))
~~~

The dummy’s link bypasses both leading twos before kept advances to 5. The next match is bypassed, 7 is retained and the tail match disappears. The result is the original 5 node followed by the original 7 node. After a deletion the new successor is still untested. Advancing immediately would treat it as retained without checking, which fails on the two leading matches.
