# When can the second packet leave a relay?

A sender sends two identical packets through a relay. Each contains 1000 bytes, including headers. The first link transmits at four million bits per second and adds three milliseconds of propagation. The second link transmits at two million bits per second and adds one millisecond of propagation.

A packet contains 8000 bits. Putting it on the first link takes two milliseconds. The relay sees its last bit at time five. The relay uses store-and-forward switching, so it cannot begin transmitting until the entire packet arrives.

The second link takes four milliseconds per packet. It starts the first packet at time five, finishes sending at nine and delivers its last bit at ten. The sender starts its second packet at time two and finishes at four. Its last bit reaches the relay at seven.

~~~text
Packet   First send    Relay ready   Second send   Delivered
   1       0 to 2           5          5 to 9          10
   2       2 to 4           7          9 to 13         14
~~~

The second packet waits two milliseconds at the relay. It cannot start there until both the packet and the outgoing link are ready. The link is free at nine even though the last bit of the first packet is still traveling.

The first packet’s delay includes every stage in sequence. The interval between deliveries reflects the slower transmitter once the relay has a backlog.

### Predict

A third identical packet follows immediately. Enter its arrival time at the relay and its delivery time at the destination in milliseconds.

### Hint

The third send begins at four. The second transmitter is busy until time thirteen.

### Answer

**9, 18**. The first transmission ends at six and the last bit reaches the relay at nine. The relay sends from thirteen through seventeen. One more millisecond delivers the packet.

## Calculate the benefit of pipelining

At first glance, delivering n packets seems to take n times the single-packet delay. That would be true if the sender waited for each full delivery before beginning the next packet. Here transmissions and propagation overlap.

Let the two serialization times be s₁ and s₂, with propagation times p₁ and p₂. The first packet arrives after s₁ + p₁ + s₂ + p₂. Each later delivery is separated by the larger of s₁ and s₂. If the second link is faster, it waits for the next arrival. If it is slower, the backlog keeps it busy.

The difference between these cases matters when optimizing. Reducing propagation shortens the initial delay of every packet. Increasing the faster link’s rate may leave the long-run delivery interval unchanged. Improving the bottleneck can shorten that interval until another link takes over.

These conclusions assume identical packets, no competing traffic and work-conserving service. For variable sizes, trace each arrival and start separately.

### Predict

The first link takes five milliseconds to send a packet and two to propagate it. The second takes three to send and one to propagate. What time does the fourth packet arrive if the sender begins at zero?

### Hint

Compute the first delivery time. Then add three intervals, each set by the slower transmission.

### Answer

**26**. The first delivery takes eleven milliseconds. The next three arrive five milliseconds apart, giving 26.

## Compute deliveries across a chain of relays

Write `deliveries(count, links)` for count identical packets. Each link is [transmission time, propagation time] in milliseconds. Assume positive transmission times, nonnegative propagation and at least one link. Return the delivery times in order under store-and-forward service with no competing traffic.

### Starter

~~~js
function deliveries(count, links) {
  const first = links.reduce((sum, pair) => sum + pair[0] + pair[1], 0)
  return Array.from({ length: count }, (_, i) => first * (i + 1))
}
~~~

### Test cases

~~~json
[
  [[2,[[2,3],[4,1]]],[10,14]],
  [[4,[[5,2],[3,1]]],[11,16,21,26]],
  [[3,[[1,5],[2,1],[3,2]]],[14,17,20]],
  [[1,[[4,0]]],[4]],
  [[0,[[2,0]]],[]]
]
~~~

### Hint

The first packet pays every delay. The spacing between later packets is the largest transmission time among all links.

### Solution

~~~js
function deliveries(count, links) {
  let first = 0, gap = 0
  for (const [send, travel] of links) {
    first += send + travel
    gap = Math.max(gap, send)
  }
  return Array.from({ length: count }, (_, i) => first + i * gap)
}
~~~

After any relay, an evenly spaced stream remains evenly spaced. It either retains the incoming spacing or takes on the slower transmitter’s service interval. Applying that fact to each successive link proves the formula for the chain.

For the simulator, compare the formula with a packet-by-packet event trace. A disagreement often points to a link incorrectly being held busy during propagation.

## Separate the first delivery from the spacing of later packets

A relay carries four identical packets over two links. The baseline first link takes three milliseconds to transmit and two to propagate. The second takes five to transmit and one to propagate.

The first packet must traverse both links in sequence. Later packets can overlap. Their spacing depends on the slower transmitter, which occupies its link for five milliseconds per packet.

Compare reducing propagation by one millisecond with reducing transmission by one millisecond. Either change can advance the first arrival. Only an improvement to the bottleneck transmitter can narrow the interval between subsequent arrivals.

Use the delivery times to compute two measurements. Record the first arrival, then subtract consecutive times to obtain the delivery interval. The distinction matters when a change is intended to help a long transfer rather than a single request.

### Inputs

~~~json
[
  ["Baseline",[4,[[3,2],[5,1]]]],
  ["Shorter propagation",[4,[[3,1],[5,1]]]],
  ["Faster first sender",[4,[[2,2],[5,1]]]],
  ["Faster relay",[4,[[3,2],[4,1]]]]
]
~~~

### Predict

How many milliseconds earlier does the last packet arrive in the faster-relay run than in the baseline?

### Hint

Compare the fourth arrival in each run. One millisecond is saved on the first delivery and on each of three later gaps.

### Answer

**4**. The last delivery moves from 26 to 22 milliseconds. The saving grows with the length of the transfer.

### Observations

~~~json
[
  [[11,16,21,26],"The first packet needs eleven milliseconds. Later packets arrive five apart."],
  [[10,15,20,25],"All arrivals shift one millisecond earlier. The spacing is unchanged."],
  [[10,15,20,25],"The second transmitter still limits delivery to one packet every five milliseconds."],
  [[10,14,18,22],"The first delivery moves earlier and the spacing drops to four."]
]
~~~

### Transfer

Reduce the second transmission time from five to two milliseconds while leaving both propagation times unchanged. What are the new delivery times? Which link now limits the spacing?

### Worked solution

The first packet takes 3 + 2 + 2 + 1 = 8 milliseconds. The first link now needs three milliseconds per transmission, so the deliveries are [8, 11, 14, 17]. Speeding the second link further would shorten the first delivery but leave the spacing at three.
