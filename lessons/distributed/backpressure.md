# Where does the backlog go when a queue is full?

A sensor gateway accepts twelve samples per second. A storage worker can commit eight. After five seconds its twenty-item buffer is full. A developer proposes a larger buffer. A second developer proposes making the gateway pause. Which choice prevents data loss, and what happens if the sensor keeps producing readings while the gateway is paused?

## Write a conservation equation across the whole path

Choose a boundary around a queue. Count the items present at the start of an interval, the arrivals actually admitted, the departures and any removals due to policy. The items remaining must be accounted for by these changes. Separate offered work from accepted work. An upstream request that waits outside the queue has not disappeared.

~~~text
end backlog = start backlog + admitted − served − evicted
offered = admitted + rejected + deferred
~~~

Use the second equation for distinct offers in one interval, counting each once. A deferred item may be offered again in a later interval. When the average offered rate is λ and the consumer can continuously serve μ, a fluid model with constant λ > μ grows at λ − μ items per second while space remains. A buffer of capacity K starting empty fills after K/(λ − μ).

With twelve offered and eight served each second, doubling twenty spaces to forty extends that time from five seconds to ten. Over a long enough run, every fixed buffer reaches its limit if all work must enter and nothing else changes. To preserve every sample indefinitely, the whole pipeline needs enough sustainable processing or the source has to reduce its long-run production.

## Return a usable signal to the producer

**Backpressure** communicates that downstream capacity is limited so an upstream stage can reduce or pause its own work. A pull-based consumer might request only the next few items it can handle. A credit-based design can give the producer a fixed allowance and replenish it as records are committed. Identify which point returns credit. Returning it when work enters another unbounded queue merely transfers the backlog.

A controller can pause at a high-water mark and resume at a lower one. The gap prevents the source from rapidly switching on and off near a single threshold. If a command takes time to take effect, leave room for work already in transit. Model that delay before selecting the high-water mark.

Some sources cannot pause. A camera still observes time passing while the recorder is busy. A live preview might keep the newest frame and drop older ones. An archive requiring every sample may need additional sustained capacity or a finite recording duration. A policy is only meaningful alongside a statement of what information the user needs preserved.

## Trace a pause and resume policy

Use one-second intervals. While enabled the source supplies twelve units evenly per second and the worker drains up to eight. When paused, arrivals stop and the worker drains existing work. Start empty. Pause for the next interval when backlog reaches twelve, and resume for the next interval when it falls to four or below. Assume immediate control at each boundary.

| Second | Source | Start | Served | End |
| --- | --- | --- | --- | --- |
| 1 | On | 0 | 8 | 4 |
| 2 | On | 4 | 8 | 8 |
| 3 | On | 8 | 8 | 12 |
| 4 | Paused | 12 | 8 | 4 |
| 5 | On | 4 | 8 | 8 |
| 6 | On | 8 | 8 | 12 |
| 7 | Paused | 12 | 8 | 4 |

After the first second the cycle repeats with two active intervals and one paused. Twenty-four units enter during each three-second cycle, averaging eight per second. This matches the service rate. The calculation assumes a source capable of withholding production. If it simply queues the withheld items elsewhere, that other queue needs its own accounting.

## The queue moved upstairs

An engineer limits the storage queue to twenty entries and lets the gateway append every refused sample to an unlimited local list.

1. The storage queue can no longer grow beyond twenty.
2. This proves that total memory consumption for pending samples is bounded.
3. Production can continue at twelve per second forever with an eight-per-second consumer.

### Feedback

1. The chosen queue now has a local bound. Check every place a pending sample can wait.
2. **First error.** The gateway list is another backlog. Excess work accumulates there even if the storage queue looks healthy.
3. The rate difference remains four samples per second. A finite-memory system cannot preserve all of them indefinitely without a change in the end-to-end rates.

## Reserve space for a delayed pause

A source sends 50 samples per second and a consumer drains 30. The buffer holds 100 samples. A pause command takes exactly 0.6 seconds to stop arrivals, during which service continues normally. In a continuous fluid model, determine the latest safe backlog at which to signal pause. If service might stop completely during that delay, find a more conservative threshold. Explain what a real discrete implementation must measure.

### Hint

Calculate the largest net increase during the reaction interval. Subtract that amount from capacity, first with the promised service and then with none.

### Solution

With service maintained, the queue gains (50 − 30) × 0.6 = 12 samples before arrivals stop. Signal at or below 100 − 12 = 88. With no reliable service, as many as 50 × 0.6 = 30 extra samples arrive. Signal by 70 instead.

A real controller should measure the longest interval between checks, time to deliver a pause, items already in transit and the maximum batch size. A threshold crossed between polls can be detected late. Reserve additional space for that overshoot and verify the bound with bursts as well as smooth traffic.
