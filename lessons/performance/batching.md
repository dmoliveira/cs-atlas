# When does a faster batch make the first request miss its deadline?

A telemetry collector spends eight milliseconds preparing each transmission and two milliseconds serializing each record. One group of four uses much less service time than four individual transmissions. The first record, however, must wait for the group to form. A report calling this a four-millisecond operation could be badly misleading to the application waiting for confirmation.

## Separate setup, service and collection time

Let S be a fixed setup cost and c the marginal cost of each record. For a batch of b records the service time is S + bc. Dividing by b gives c + S/b units of service per record. If complete batches are continuously available and processed sequentially, the ideal throughput is b/(S + bc) records per unit time.

The per-record service share is an accounting quantity. Suppose all records receive their confirmations only when the whole batch completes. Even the last record to join waits through the entire batch service. The first also waits for later arrivals. A busy server can add a further queue delay before the batch begins. Choose the completion rule before predicting individual latency.

For regular arrivals spaced Δ apart, a group begins forming at its first arrival and fills after (b − 1)Δ. Under immediate dispatch on filling and an otherwise idle server, collection waits are (b − 1)Δ, (b − 2)Δ and so on to zero. Their mean is (b − 1)Δ/2. Adding S + bc gives the mean end-to-end latency for that isolated group.

## Cap the time spent waiting for more records

An application may dispatch when either b records have accumulated or the oldest waiting record reaches a timeout H. Start the timer at the first arrival into an empty group. Resetting it on every later arrival can keep the oldest member waiting through an extended stream of arrivals. Cancel the old timer when a full batch leaves.

When the timeout fires, the batch may contain fewer than b records. The marginal cost still applies only to actual records, but each small batch pays the full setup. A timeout bounds collection delay under prompt timer handling. It cannot bound time spent waiting for an already busy transmitter or downstream service.

For a sustained stream, check the capacity as well as an isolated batch. If it takes longer to process one batch than for the next batch to arrive, a queue grows even when every batch meets its own collection deadline. Batching alone cannot solve an overloaded stage whose per-record work is already too large.

## Trace two ways of closing a batch

Use S = 8 ms, c = 2 ms, a maximum of four records and timeout H = 15 ms. A, B, C and D arrive at 0, 4, 8 and 12 ms. E and F arrive at 35 and 42 ms. The transmitter is free when each batch closes, and everyone in a batch finishes together.

| Record | Arrival | Dispatch | Completion | Latency |
| --- | --- | --- | --- | --- |
| A | 0 | 12 | 28 | 28 |
| B | 4 | 12 | 28 | 24 |
| C | 8 | 12 | 28 | 20 |
| D | 12 | 12 | 28 | 16 |
| E | 35 | 50 | 62 | 27 |
| F | 42 | 50 | 62 | 20 |

The first group triggers on size. Its sixteen milliseconds of service average four per record, while the four experienced latencies average twenty-two. The second group triggers fifteen milliseconds after E arrives, even though F is newer. Its twelve milliseconds of service average six per record. The six individual latencies sum to 135 ms.

## A timeout with a moving origin

Three records arrive at times 0, 9 and 18 ms. The size limit is ten and the intended maximum collection delay is 10 ms.

1. Restarting a ten-millisecond timer on every arrival guarantees that no record waits longer than ten milliseconds.
2. The arrivals at 9 and 18 can therefore postpone the original timer to time 28.
3. Sending all three at 28 meets the stated collection rule.

### Feedback

1. **First error.** Restarting bounds the time since the most recent arrival. The oldest record keeps aging. Anchor the timer to the first member of each pending group.
2. The proposed reset policy really would move dispatch to 28. That observation exposes its failure against the desired rule.
3. The first record would wait 28 milliseconds. With an oldest-record timeout the first batch closes at 10 and the third arrival begins a new group at 18.

## Meet both a rate and a latency target

Use the same service costs of eight milliseconds plus two per record. Records arrive exactly every five milliseconds, beginning at zero. Dispatch only full batches, allow collection during transmission and require every record to finish within 30 ms of its arrival. Find every positive integer batch size that sustains the rate without a growing queue and meets the deadline in this deterministic model.

### Hint

Compare service time with the time between successive full batches. Then add collection time and service time for the oldest record of a batch.

### Solution

A group of b requests requires 8 + 2b milliseconds of service and a new full group appears every 5b milliseconds. Sustainable service requires 8 + 2b ≤ 5b, so b ≥ 3 for integer b.

The oldest record waits 5(b − 1) to collect the group and then 8 + 2b for service. This totals 7b + 3. Requiring 7b + 3 ≤ 30 gives b ≤ 3. Thus only three works. Groups form every fifteen milliseconds, take fourteen to serve and give a maximum record latency of twenty-four milliseconds.
