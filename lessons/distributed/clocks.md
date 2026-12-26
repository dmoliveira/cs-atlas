# Can two machines agree on what came first without agreeing on the time?

A build worker finishes a file and sends a message to a publisher. A separate monitor records a disk check. The three wall clocks differ by several seconds. The merged log appears to show the publisher receiving the file before the worker sent it. Which ordering facts can we recover from the actions themselves, and which pairs of events may be impossible to order causally?

## Build a partial order from local evidence

Define the **happened-before** relation using three rules. Within a single process, an earlier event precedes a later event in that process’s recorded execution order. A send precedes the receipt of that same message. Finally, if event a precedes b and b precedes c, then a precedes c. This third rule is transitivity.

Draw a row of events for each process. Connect neighboring events from left to right and draw message arrows from sends to receives. A directed path from a to b establishes that a happened before b. If there is no directed path in either direction, the events are concurrent in this recorded model. They need not have occurred at the same physical instant.

For the build, the final file write precedes the send on the worker. That send precedes its receipt by the publisher, which precedes publication. The isolated disk check has no connecting message in the model. Assigning it a position in a combined display can be convenient, but the display order alone cannot tell you that it influenced the publication.

## Give each event a logical timestamp

Each process keeps a Lamport clock, an integer initially zero. Increment it before a local event or send and attach the resulting time to a sent message. For a receive with incoming timestamp m, set the local counter to one plus the maximum of its old value and m. Mark the event with that new value.

~~~js
function receive(clock, incoming) {
  return Math.max(clock, incoming) + 1
}
~~~

~~~try
// Deliver a stamp lower than the receiver’s value, then a higher one. Which events can cause the clock to jump by more than one?
let clock = 5
for (const stamp of [2, 9, 9, 4]) {
  clock = receive(clock, stamp)
  console.log(clock)
}
~~~

Every local edge increases the clock. Every message edge does too, since the receiving value is strictly greater than the message’s timestamp. By following any path, the first event must have a smaller clock value than the last. This proves the clock condition for the partial order.

The reverse implication fails. A busy monitor may reach time fifty while a worker has performed only one event. In the absence of messages, the labels tell you nothing about a causal path between them. Sorting by timestamp and then process identifier can produce a consistent total order that respects happened-before. It also chooses arbitrary relative positions for some concurrent events.

## Merge two messages and a local check

Processes A, B and C start at zero. Read the rows as one possible execution. A sends a file notice to B. C independently records a check and sends a message to B. B receives C’s message first.

| Event | A clock | B clock | C clock | Explanation |
| --- | --- | --- | --- | --- |
| A writes | 1 | 0 | 0 | Local event |
| A sends file | 2 | 0 | 0 | Message carries 2 |
| C checks disk | 2 | 0 | 1 | Independent event |
| C sends result | 2 | 0 | 2 | Message carries 2 |
| B receives result | 2 | 3 | 2 | max(0, 2) + 1 |
| B receives file | 2 | 4 | 2 | max(3, 2) + 1 |
| B publishes | 2 | 5 | 2 | Local event |

The two sends both have timestamp two. A path between distinct events with equal labels would contradict strict increase, so these two are concurrent. B’s publication comes after both receives and therefore after both sends, even though the sending machines have never exchanged messages with each other.

## A false cause in a combined log

An operator sees a local event X with timestamp four on A and a local event Y with timestamp seven on an independent process D.

1. For logical timestamps, a smaller number always implies a causal path to a larger one.
2. Four is less than seven, so X has the smaller label.
3. The report should name X as an input to Y.

### Feedback

1. **First error.** The clock rule runs in the other direction. A causal path implies increasing timestamps. Independent local work can also produce unequal timestamps.
2. The comparison is correct. It tells us that Y cannot causally precede X under this clock rule. That still permits concurrency.
3. To support this conclusion, reconstruct an actual path of local steps and messages. Process D could have executed seven local events without receiving anything from A.

## Compare histories with two-component clocks

Use vector clocks for two processes P and Q. Start both at (0, 0). On a local event or send, increment the process’s own component. On receive, take the component-wise maximum with the incoming vector and then increment the receiver’s component. P sends a message, Q performs two independent local events, Q receives the message and replies, and P receives the reply. Calculate each label. Which of Q’s events are concurrent with the original send?

### Hint

Two vectors are incomparable if one is larger in one component and smaller in the other. Track the message vector at the moment of sending.

### Solution

P’s send gets (1, 0). Q’s local events get (0, 1) and (0, 2). Both are incomparable with (1, 0), so both are concurrent with the send. On receipt Q merges to (1, 2) and increments to (1, 3). The reply gets (1, 4). P merges with its own (1, 0) and increments its first component to obtain (2, 4).

The final vector includes evidence of both processes’ earlier events. The additional components let us see distinctions that a single increasing integer could not establish.
