# Why can one extra byte cost forty-one bytes on the wire?

A robotics club sends a diagnostic report every minute. A report of exactly 2000 bytes fits into two packets. An extra flag increases the report length by one, yet the measured byte count increases by 41. No data are duplicated. To explain the jump, identify what belongs to each message and what is repeated for every packet.

## Draw the packet boundary around the payload

A sender divides a message into units that fit a chosen format. Each unit has a **payload** carrying some of the original message and a header carrying information needed to handle that unit. A format might also have a trailer or require a minimum size. In this first model each packet has a fixed header of H bytes, at most P payload bytes and no other cost.

For a positive message length M, fill each packet before opening another. The minimum number of packets is the ceiling of M/P. A final partial packet still carries a complete header. With N packets, the total number of transmitted bytes is M + NH. Payload efficiency is the fraction M/(M + NH).

~~~js
function packetCost(message, limit, header) {
  const packets = Math.ceil(message / limit)
  const sent = message + packets * header
  return { packets, sent, overhead: sent - message }
}
~~~

~~~try
// Increase the message by a single byte at a packet boundary. How many extra bytes actually travel on the wire?
console.log(packetCost(200, 100, 12))
console.log(packetCost(201, 100, 12))
~~~

Assume nonnegative integer lengths, a positive payload limit and no packet for an empty message. If a protocol requires a separate empty notification, assign that case its own rule. A zero-length transmission would also need special handling before dividing to report efficiency.

## Count the outer limits in the right order

A link may advertise a maximum total unit size including the header. In that case subtract the header before dividing the message. For a 1040-byte maximum including 40 header bytes, the application has 1000 payload bytes per unit. If an additional eight-byte field must fit inside the same total, the payload drops to 992. That small reduction may increase the number of packets.

At the first limit, 2000 bytes require two 1040-byte packets. The extra flag forces a third packet containing one payload byte and forty header bytes. The original 2080 transmitted bytes become 2121. After that jump, the next few message bytes use spare space in the same final packet and cost only one extra byte each.

Larger payloads spread the header over more useful data. Smaller units can reduce how long another message waits for a transmission already in progress. If an entire damaged packet must be sent again, its size affects how much data is repeated. Header efficiency is one part of a design tradeoff.

## Add a second layer of framing

A message has 2450 bytes. Each inner packet can carry 1000 message bytes and adds a 24-byte header. Each inner packet fits in its own outer frame, adding another 18 bytes. There is no padding or fragmentation. Compute the size at each layer.

| Frame | Application bytes | With inner header | With outer overhead |
| --- | --- | --- | --- |
| First | 1000 | 1024 | 1042 |
| Second | 1000 | 1024 | 1042 |
| Third | 450 | 474 | 492 |
| Total | 2450 | 2522 | 2576 |

The final overhead is 126 bytes, which also equals three times the combined 42 bytes. Efficiency is 2450/2576, about 95.1 percent. The outer layer treats the inner header as part of what it carries. When someone reports a payload size, ask at which layer they measured it.

## A mistaken division by the maximum

A packet may occupy 500 bytes including a 20-byte header. A student has 980 bytes of message data.

1. Two packets have room for 1000 total bytes including headers.
2. Since 980 is below 1000, the complete message fits in two packets.
3. The wire count will be 980 + 40 = 1020 bytes.

### Feedback

1. The two full packets together have a total capacity of 1000 bytes. This includes space committed to their headers.
2. **First error.** Two headers leave room for 960 payload bytes. The last twenty message bytes need a third packet.
3. A total of 1020 would already exceed the proposed capacity. Three headers give a real transmission size of 1040 bytes.

## Compare batching with a deadline

A sensor generates ten independent 90-byte samples at times 0, 5, 10 and so on through 45 ms. Packets allow up to 400 payload bytes with a 30-byte header. Each sample must be placed in a departing packet at most 12 ms after creation. Treat departure as instantaneous and do not split a sample. Find the smallest packet count, a legal schedule and the total wire bytes. Compare with sending each sample immediately.

### Hint

Use both the capacity and the time between the oldest and newest sample in a batch. A group that fits by size can still miss the deadline.

### Solution

Four samples take 360 bytes but span fifteen milliseconds. The oldest could not wait for the fourth. Three samples take 270 bytes and span ten milliseconds. Thus every packet carries at most three samples under both constraints, requiring at least four packets for ten samples.

Depart at 10, 25, 40 and 45 ms with groups of three, three, three and one. The longest wait is ten milliseconds. The wire count is 900 + 4 × 30 = 1020 bytes. Ten immediate departures would use 1200 bytes. Batching saves 180 bytes while meeting the stated deadline.
