# Can a new tab cut ahead in the loading queue?

A small browser can load one page at a time. Three tabs request Atlas, Graph and Notes while a fourth page is busy. The requests must begin in arrival order. The queue has three waiting slots. The busy page is tracked separately.

A queue has two ends. A new request enters at the tail. A request selected for service leaves at the head. If the browser uses a simple array, removing the first item can require shifting all the others. A ring of fixed slots makes the head and tail positions move instead.

Start with head 0 and count 0. Insert Atlas at index 0, Graph at 1 and Notes at 2. The count is now three. The next free position would wrap to zero, but the queue is full. Reject another request or leave it upstream. Overwriting Atlas would violate arrival order.

When the current page finishes, take Atlas from slot 0 and advance head to 1. There are two waiting items. The next insertion position is (1 + 2) modulo 3, which is zero. A new request for Quiz can reuse that slot.

~~~text
Physical slots     0       1       2
Stored names      Quiz    Graph   Notes
Logical order             first   second   then Quiz
~~~

The array order differs from the order of service. Read from head, count entries and wrap around. Old values outside that range are irrelevant even if the array still contains them.

### Predict

A four-slot queue has head 3 and two waiting pages. Which index receives the next arrival?

### Hint

The occupied positions begin at 3 and wrap to zero. Advance one slot beyond the second entry.

### Answer

**1**. The insertion index is (3 + 2) modulo 4. That equals 1, leaving slot 2 available for a later arrival.

## Distinguish rejection from a delay

A request rejected by a full queue never enters the loading process. A delayed request stays in the queue and may wait for a long time. A status indicator should distinguish those outcomes. A user who sees a pending page expects it to start without submitting it again.

Suppose the active page finishes at time 4. Two requests already wait, with service times 5 and 2. A newly accepted request at time 1 joins behind both. Its own loading begins at time 11, after the first pair. Its wait is ten units. The duration of its own service plays no role in that wait.

With only two waiting slots, the same request would be rejected at time 1. If a retry arrives at time 4 just after a waiting page starts, the retry can enter. Its start time can still be 11, but its measured wait from admission is now seven. The user experienced the original ten-unit delay.

A queue simulator needs a tie convention for simultaneous events. If it processes a departure before a new arrival at time 4, the freed slot is available. Processing the arrival first could reject it. Use one convention consistently in the implementation and the tests.

### Predict

There is one active page finishing at time 3 and one waiting page needing four units. A request enters the queue at time 2. It needs two units of service. Enter its wait and its completion time.

### Hint

Follow the work already ahead of it, then add its own service only to the completion timestamp.

### Answer

**5, 9**. The queued page runs from 3 to 7. The new request starts at 7, waits 7 − 2 = 5 and finishes at 9.

## Replay a bounded waiting line

Write `waiting(events, capacity)` for a positive queue capacity. A string is a page request. A `null` event removes the first waiting request if one exists. Ignore requests when full and removals when empty. Return the remaining page names in service order.

### Starter

~~~js
function waiting(events, capacity) {
  const slots = Array(capacity)
  let head = 0, size = 0
  for (const event of events) {
    if (event === null && size > 0) {
      head = (head + 1) % capacity
      size--
    } else if (event !== null && size < capacity) {
      slots[(head + size) % capacity] = event
      size++
    }
  }
  return slots.slice(0, size)
}
~~~

### Test cases

~~~json
[
  [[["A","B","C",null,"D"],3],["B","C","D"]],
  [[["A","B","C"],2],["A","B"]],
  [[[null,"A",null,null,"B"],2],["B"]],
  [[["A",null,"B",null],1],[]],
  [[[],3],[]]
]
~~~

### Hint

Read exactly size positions beginning at head, applying the same wrap rule used for insertion.

### Solution

~~~js
function waiting(events, capacity) {
  const slots = Array(capacity)
  let head = 0, size = 0
  for (const event of events) {
    if (event === null && size > 0) {
      head = (head + 1) % capacity
      size--
    } else if (event !== null && size < capacity) {
      slots[(head + size) % capacity] = event
      size++
    }
  }
  return Array.from({ length: size }, (_, i) => slots[(head + i) % capacity])
}
~~~

Every accepted request is written just after the logical tail. A removal advances the head and shortens the active range. Updating these fields takes constant work per event. Returning a snapshot requires one read per waiting item.

Use this queue to drive the tab simulator in your project. Keep loading requests separate from completed navigation. A failed page request should not create a completed visit merely because it entered the queue.

## Use a burst to expose a lost request

A page reader has a queue of three waiting slots. It receives requests for A, B, C and D. A null event represents completion of the oldest queued request.

Consider a request that arrives just as a slot is freed. A simulator must decide whether the request or the completion is processed first. The queue can be full at the beginning of the timestamp and still have room by the end.

Each trial uses the same four arrivals. The first two place one completion on opposite sides of D. The other two complete two requests. Trace the queue after each event and record any request that never entered.

Compare the surviving pages in service order. Equal queue lengths can hide different losses, so a report that stores only the length would omit important evidence.

### Inputs

~~~json
[
  ["D arrives first",[["A","B","C","D",null],3]],
  ["A leaves first",[["A","B","C",null,"D"],3]],
  ["Two early departures",[["A","B",null,"C",null,"D"],3]],
  ["Two late departures",[["A","B","C","D",null,null],3]]
]
~~~

### Predict

How many runs admit all four requests?

### Hint

D is the only request that can be lost here. It remains waiting whenever it was admitted.

### Answer

**2**. The second and third runs have room for D. The first and last reject it while A, B and C occupy all three positions.

### Observations

~~~json
[
  [["B","C"],"D finds a full queue. A then leaves."],
  [["B","C","D"],"The newly freed slot can hold D."],
  [["C","D"],"A and B have completed. Both later pages were admitted."],
  [["C"],"D was dropped before both A and B left."]
]
~~~

### Transfer

Can an empty final queue distinguish a run in which all four pages were served from one in which D was dropped? Construct two event sequences that show the problem.

### Worked solution

With capacity three, [A, B, C, D, null, null, null, null] drops D and ends empty. Sending [A, B, C, null, D, null, null, null] serves all four and also ends empty. Count accepted and rejected arrivals separately. The first run has three admissions and one rejection, while the second has four admissions.
