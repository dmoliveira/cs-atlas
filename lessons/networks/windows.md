# Why does a fast link spend most of its time idle?

A satellite link can send a block in one millisecond. The sender then waits ninety-nine milliseconds for permission to send another. Buying a transmitter twice as fast would shorten the busy part of the cycle, yet leave most of the wait untouched. What would change if the sender could put several blocks in flight before the first reply?

## Count outstanding work

A sender keeps a record of data sent but not yet acknowledged. A **window** limits how much of that outstanding data is permitted. In this model the window W is measured in payload bytes. Sending a byte uses one unit of credit. Learning that a byte has been acknowledged returns that credit. A cumulative acknowledgment can release many units at once.

Suppose each credit remains occupied for a fixed interval T seconds from sending until acknowledgment. During a long run W credits can support an average of at most W/T bytes per second. The link itself also limits the rate. If its payload capacity is C bytes per second, a useful ideal bound is the smaller of C and W/T.

~~~text
payload rate ≤ min(C, W / T)
window needed to sustain C ≥ C × T
~~~

The product C × T is the volume of data that could be sent while waiting for credit to return. This is a bandwidth-delay calculation. Use the round trip relevant to acknowledgment, including whatever delay the model defines. Using just the one-way travel time can underestimate the outstanding work needed.

## Distinguish a limit from an achieved rate

For an 8 Mb/s link, the ideal payload rate is one million bytes per second if we ignore headers. With a 40 ms return time the sender needs 40000 bytes of credit to keep that rate going. A 10000-byte window gives a ceiling of 250000 bytes per second, just a quarter of the available rate.

The sender may face several constraints. A receiver can advertise how much buffer space it can accept. A congestion-control policy can limit outstanding data in response to network conditions. The application might also generate data slowly. The smallest active allowance determines how much can be sent now, and available credit must account for the bytes already in flight.

Our fixed return time ignores loss, batching of acknowledgments and changes in queueing. A larger window can raise utilization until some other constraint dominates. Beyond that point it can increase the amount waiting in queues. Test a rate prediction against observations of both delivered throughput and response time.

## Watch credit return as a window slides

The sender can keep 6000 bytes outstanding. Positions start at zero. Let sent be the first byte position never sent, and ack the first position not yet acknowledged. There are no retransmissions. Outstanding bytes equal sent minus ack.

| Event | Sent | ACK | Outstanding | Free credit |
| --- | --- | --- | --- | --- |
| Send 4000 | 4000 | 0 | 4000 | 2000 |
| Send 2000 | 6000 | 0 | 6000 | 0 |
| ACK 1500 | 6000 | 1500 | 4500 | 1500 |
| Send 1000 | 7000 | 1500 | 5500 | 500 |
| Repeat ACK 1500 | 7000 | 1500 | 5500 | 500 |
| ACK 6000 | 7000 | 6000 | 1000 | 5000 |

The final acknowledgment advances by 4500 positions. It releases exactly that much credit. Adding the absolute ACK number to the free space each time would count the same early bytes repeatedly. In every row, outstanding plus free equals 6000.

## A rate with the wrong units

A sender has 12000 bytes of credit and a fixed 60 ms return interval. The link carries at most 4 Mb/s of payload.

1. Dividing 12000 by 0.06 gives 200000 bytes per second.
2. This is 1.6 million bits per second.
3. The full 4 Mb/s will be delivered because the link supports more than 1.6 Mb/s.

### Feedback

1. Converting milliseconds to seconds makes the quotient a rate in bytes per second.
2. Eight bits per byte gives 1600000 bits per second. The two limits can now be compared.
3. **First error.** Both bounds must hold. The window caps this ideal sender at 1.6 Mb/s, leaving spare link capacity. Increasing link speed alone cannot raise that ceiling.

## Size a window in whole messages

A link can carry 12 Mb/s of payload. Acknowledgment credit returns exactly 35 ms after a message begins sending. Each message contains 1500 bytes. Assume a continuous backlog, immediate credit reuse and no losses. Find the smallest whole-message window that avoids idle time. Compute the best steady utilization with a window of 20 messages. Would the chosen minimum still suffice if credit return slowed to 36 ms?

### Hint

Compute the message serialization time. Count how many messages can begin before the first message’s credit is needed again.

### Solution

Each message carries 12000 bits, taking one millisecond at 12 million bits per second. A window of 35 messages holds 52500 bytes. It allows starts at times 0 through 34 ms and the first credit returns just in time for the next start at 35 ms. With only 34 messages there would be a gap.

Twenty messages permit twenty milliseconds of transmission per 35 ms interval, giving 20/35 ≈ 57.1 percent utilization, about 6.86 Mb/s. At a 36 ms return time the original 35-message window falls one message short. A continuous sender would need 36 credits under the new timing.
