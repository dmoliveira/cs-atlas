# How does a receiver detect a missing message?

A sender numbers packets starting at zero. The receiver must deliver them to an application in increasing order. Packet 2 arrives first, followed by 0, then 3 and finally 1.

At the first arrival the receiver has no complete prefix. Store packet 2 and keep the next expected number at zero. The arrival of 0 allows one delivery and advances the expected number to one. Packet 3 joins the waiting buffer.

When packet 1 arrives, the receiver can deliver 1, 2 and 3 immediately. The next expected number becomes four. A single arrival has released three packets because it filled the gap that held the earlier arrivals back.

~~~text
Arrival    Delivered now    Waiting     Next expected
   2             none          2              0
   0              0            2              1
   3             none         2,3             1
   1            1,2,3        none             4
~~~

A cumulative acknowledgment of four means that everything before four has been delivered. It does not say that packet four was received. A repeated acknowledgment of one is evidence that the complete prefix has not grown. It cannot by itself prove a permanent loss.

A receiver can report a gap before it knows whether the missing packet was dropped or delayed. That distinction guides the sender’s decision about when to retry.

### Predict

The arrivals are 0, 3, 2, 4 and 1. Enter the next expected number just before the final arrival, then the number of packets released by that arrival.

### Hint

The receiver has already delivered zero. The last arrival fills the first gap.

### Answer

**1, 4**. Packets 2, 3 and 4 wait behind the missing packet 1. When 1 arrives the receiver delivers all four and expects 5.

## Handle duplicates and bounded storage

Consider the sequence 0, 2, 2, 1, 2. The second copy of 2 arrives while the original is buffered. The final copy arrives after delivery. Neither should create additional application data.

Maintain a set of waiting identifiers. Ignore an arrival below the expected number because it was already delivered. Adding a duplicate to the set has no effect. After inserting a new packet, drain the complete prefix and discard each delivered entry from the buffer.

Suppose there are only two slots for waiting packets. If packets 2 and 3 are buffered and packet 1 arrives while zero is missing, the receiver needs a policy for the full buffer. It could reject packet 1, or it could evict the farthest packet to keep the nearest two. Either choice requires a later retransmission.

A packet that is exactly the next expected one can be passed directly to the application even when the waiting buffer is full. A receiver that rejects every packet when full could reject the very packet needed to free the buffer.

### Predict

The receiver expects 5 and holds packets 6 and 7 in its two waiting slots. Packet 5 arrives. How many packets can be delivered immediately?

### Hint

The missing packet can go straight to the application. Check for successive waiting numbers after it.

### Answer

**3**. Deliver 5, then 6 and 7. The waiting buffer becomes empty and the next expected number is 8.

## Reassemble an out-of-order packet sequence

Implement `reassemble(arrivals)` for nonnegative packet numbers, with no upper bound on the waiting buffer. Return [next expected number, number of distinct packets still waiting] after each packet has been processed.

### Starter

~~~js
function reassemble(arrivals) {
  const waiting = new Set(arrivals)
  let next = 0
  if (waiting.delete(next)) next++
  return [next, waiting.size]
}
~~~

### Test cases

~~~json
[
  [[[]],[0,0]],
  [[[2,0,3,1]],[4,0]],
  [[[0,2,2,1,2]],[3,0]],
  [[[5,3,2]],[0,3]],
  [[[0,1,4,6,4]],[2,2]]
]
~~~

### Hint

Advance the expected number as long as the next packet is present. A repeated arrival below that number cannot create a new gap.

### Solution

~~~js
function reassemble(arrivals) {
  const waiting = new Set()
  let next = 0
  for (const packet of arrivals) {
    if (packet < next) continue
    waiting.add(packet)
    while (waiting.delete(next)) next++
  }
  return [next, waiting.size]
}
~~~

The condition removes the expected packet and advances only when that removal succeeds. The buffer never contains an identifier below next after an event finishes. Each distinct delivered packet is removed once, so the inner loop does not multiply the total work by the number of arrivals.

For the project, log the value of next after each event. Show the exact moment at which a late packet releases its waiting successors.
