# When does the last bit reach the other end?

A field station sends a photograph across a long cable. An engineer upgrades the transmitter to twice the bit rate. The image arrives sooner, but a tiny test message still takes almost as long as before. What part of the trip did the upgrade change, and which part would require a different route?

## Follow the front and back of the signal

Let L be the packet length in bits and R the link rate in bits per second. The time to place the whole packet onto an otherwise idle link is L/R seconds. This is **transmission delay**. The transmitter may have finished sending while most of the signal is still traveling.

If the signal travels distance d at speed v, its travel time is d/v. This is **propagation delay**. Under a simple continuous timing model, the leading edge arrives after d/v, and the trailing edge arrives after L/R + d/v. Say which arrival you mean when discussing packet latency.

A 1200-byte packet contains 9600 bits. At 8 million bits per second it takes 1.2 ms to transmit. If the route is 600 km and the assumed propagation speed is 200000 km per second, the travel time is 3 ms. The packet finishes arriving after 4.2 ms. Doubling the bit rate saves 0.6 ms. A packet only one tenth as long would save just 0.06 ms.

Queueing and processing can add more time. Leave them out for this first calculation and state that the transmitter is already available. A measurement on a shared network may include several delays that the formula deliberately excludes.

## Decide when an intermediate node can begin

Now use two links with a relay between them. In a **store-and-forward** design the relay waits for the last bit of a packet before starting that packet on the next link. If the packet length stays fixed, each link adds its own serialization and propagation delay. Include any relay processing time once between these operations.

For a stream of packets the two links can work simultaneously on different packets. Once packet one has reached the relay, the first link may already be carrying packet two. The delay of one packet and the sustained delivery rate of a long stream are therefore different quantities.

A useful scale is the number of bits that can travel on a link before the leading edge reaches the receiver. Multiply rate by one-way propagation time. In the field station example that is 8 million × 0.003 = 24000 bits. A 9600-bit packet can fit entirely in transit before its first bit arrives.

## Time a request across a relay

A 1500-byte packet crosses a 6 Mb/s link with 2 ms of propagation, spends 0.5 ms being processed at a relay, then crosses a 12 Mb/s link with 4 ms of propagation. Use decimal megabits, ignore queueing and assume store-and-forward. Start the clock at zero.

| Event | Added delay | Time reached |
| --- | --- | --- |
| First transmitter finishes | 12000 / 6000000 s | 2 ms |
| Relay has complete packet | 2 ms | 4 ms |
| Relay completes processing | 0.5 ms | 4.5 ms |
| Second transmitter finishes | 12000 / 12000000 s | 5.5 ms |
| Destination has complete packet | 4 ms | 9.5 ms |

The propagation subtotal is 6 ms, the transmission subtotal is 3 ms and processing adds 0.5 ms. Those parts reproduce the final time. A reply would incur its own delays. It may have a different length or a different route, so doubling the result requires additional assumptions.

## The eightfold discrepancy

A student computes how long a 1000-byte message occupies a 2 Mb/s transmitter.

1. Use L = 1000 in the bit-rate formula because the length is given as 1000 bytes.
2. Dividing by 2000000 gives 0.0005 seconds.
3. The transmission delay is 0.5 ms.

### Feedback

1. **First error.** The rate is in bits per second. Convert the message to 8000 bits or the rate to 250000 bytes per second before dividing.
2. The arithmetic is correct for a 1000-bit packet. The requested packet carries eight times as many bits.
3. The unit conversion from seconds to milliseconds works, but the correct transmission duration is 4 ms.

## Find the size at which the faster route wins

Route A is a single idle 4 Mb/s link with 1 ms of propagation. Route B is a single idle 20 Mb/s link with 9 ms of propagation. Ignore all other costs. Find the message length where their complete arrival times agree. Choose a route for a 500-byte message and for a 20000-byte message. Treat each message as one continuous transmission.

### Hint

Subtract the propagation times first. How many bits are required for the per-bit transmission saving on B to recover those extra milliseconds?

### Solution

Equating the two times gives L × (1/4000000 − 1/20000000) = 0.008 seconds. The difference is 0.0000002 seconds per bit. Dividing gives 40000 bits, or 5000 bytes. Both routes then take 11 ms.

At 500 bytes, A takes 1 + 1 = 2 ms and B takes 9 + 0.2 = 9.2 ms. At 20000 bytes, A takes 1 + 40 = 41 ms and B takes 9 + 8 = 17 ms. A shorter physical delay matters most for the small message, while the faster transmitter repays its extra travel time on the long one.
