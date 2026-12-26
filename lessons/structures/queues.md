# How can the front of a line move without moving anyone?

A campus print station accepts up to four waiting jobs. Whenever the printer starts a job, the next one becomes first in line. A programmer proposes sliding all the remaining records one slot to the left after each departure. Can you keep the same order while changing just a few numbers, even after thousands of arrivals?

## Define the line independently of the array

A **queue** serves items in first-in, first-out order. Enqueue adds a new item behind every waiting item. Dequeue removes the oldest waiting item. A queue that respects this order can still have a policy for what to do when it fills. Our station refuses new jobs until space appears. It never silently replaces an older job.

In a four-slot array, draw an arrow called head at the first waiting item. Record the number of waiting items in count. If head is at slot 2 and count is two, the line occupies slots 2 and 3. Slot zero can receive the next job. Think of the last slot as touching the first, so that walking off the right end takes you to the beginning.

The position of item i in line, starting with i = 0, is `(head + i) % capacity`. For nonnegative numbers and a positive capacity, the remainder wraps the index into the legal range. The next free position follows the last item, so use i = count when space remains.

## Make full and empty different states

The head can coincide with the next insertion position in two situations. A line of length zero uses no slots. A line of length four wraps all the way around. The separate count distinguishes these cases and allows all four slots to be used.

~~~js
function enqueue(q, job) {
  const capacity = q.slots.length
  if (q.count === capacity) return false
  q.slots[(q.head + q.count) % capacity] = job
  q.count++
  return true
}

function dequeue(q) {
  if (!q.count) throw new Error('Empty queue')
  const job = q.slots[q.head]
  q.slots[q.head] = undefined
  q.head = (q.head + 1) % q.slots.length
  q.count--
  return job
}
~~~

~~~try
// The first item goes into the last physical slot. Predict where the second item lands and which item leaves first.
const q = { slots: Array(3), head: 2, count: 0 }
enqueue(q, 'blue')
enqueue(q, 'red')
console.log(q.slots)
console.log(dequeue(q), q.head)
~~~

Start with a positive number of slots, head zero and count zero. Clearing a departed job releases the queue’s reference to it. Order is determined by head and count, so stale characters drawn in unused cells of a diagram should never appear in the logical line. Each successful operation reads or writes just one job slot.

## Follow a queue across the boundary

Capacity is four. Initially head is 2, the waiting jobs are A then B, and the physical slots are empty, empty, A, B. A dash in the table means an unused slot. Keep the slots in index order and read the line from the head.

| Operation | Slots 0 to 3 | Head | Count | Waiting order |
| --- | --- | --- | --- | --- |
| Enqueue C | C – A B | 2 | 3 | A B C |
| Dequeue A | C – – B | 3 | 2 | B C |
| Enqueue D | C D – B | 3 | 3 | B C D |
| Enqueue E | C D E B | 3 | 4 | B C D E |
| Try F | C D E B | 3 | 4 | B C D E |
| Dequeue B | C D E – | 0 | 3 | C D E |

The failed attempt must leave both indices and data intact. Check the final count independently. Start with two, add three accepted arrivals, and subtract two departures. The next insertion goes to slot 3, the very cell that B occupied.

## The misleading empty test

A second implementation uses head = 1, count = 4 and capacity = 4.

1. The next insertion index is (1 + 4) % 4 = 1.
2. That index coincides with the oldest entry at head.
3. Equal indices mean the queue is empty, so the next job may overwrite slot 1.

### Feedback

1. Four steps around a four-slot array return to the starting slot. The arithmetic tells you where an insertion would land.
2. Correct. Four live jobs occupy slots 1, 2, 3 and 0 in that order.
3. **First error.** Both count = 0 and count = 4 give the same pair of indices. Here count equals capacity. Wait for a removal or reject this job to protect the oldest entry.

## Grow a wrapped queue

A five-slot array in physical order contains [M, N, empty, K, L]. Head is 3 and count is 4. Move it to an eight-slot array with head zero, preserving departure order. Give a general copy rule and the next insertion position. Explain what goes wrong if you copy the five slots unchanged and keep head at 3.

### Hint

Visit the old array in logical order using the old capacity. The new array can be filled from left to right.

### Solution

Read old slots 3, 4, 0 and 1. Write K, L, M and N into new slots 0 through 3. The new count remains four and the first free position is 4. In general copy old slot `(oldHead + i) % oldCapacity` to new slot i for each i from zero through count minus one.

An unchanged copy would put K and L at 3 and 4, followed by empty new slots 5 and 6. The old wrap used to take position 5 back to 0. An eight-slot remainder changes that route, leaving M and N outside the logical queue.
