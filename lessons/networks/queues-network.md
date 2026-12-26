# How can an idle link drop a packet a moment later?

A classroom uploads quiz results at the same instant. The outgoing link was idle for most of the preceding minute. A monitor reports low average usage, yet a packet is dropped during the submission burst. How can you tell whether more buffer space would solve the problem, and when it would merely postpone it?

## Measure unfinished work at each arrival

A transmitter can send one packet at a time. A packet arriving while the transmitter is busy waits for the remaining service of the current packet and the service of any earlier queued packets. In a first-in, first-out system with unlimited space, the next packet starts at the later of its own arrival time and the previous packet’s finish time.

~~~text
start(i)  = max(arrival(i), finish(i − 1))
wait(i)   = start(i) − arrival(i)
finish(i) = start(i) + service(i)
~~~

Use zero as the initial finish time and nonnegative arrival times in sorted order. If packet lengths differ, service time changes with them. For a 1000-byte packet on a 4 Mb/s link, transmission takes 2 ms. A following 500-byte packet takes only 1 ms. Counting waiting packets alone would give an incomplete estimate of delay.

Queueing time ends when transmission begins. Service time ends when the last bit leaves the transmitter. A receiver farther down the link will see the final bit later still. Keep the measurement point visible on the diagram when comparing a local queue log with an end-to-end delay.

## Distinguish a finite burst from a lasting overload

A finite buffer holds only a stated number of waiting packets or bytes. We will specify whether the unit in service counts toward the limit. When a new arrival finds all waiting positions occupied and the server busy, a simple policy drops that arrival. A dropped packet contributes no service time to the accepted queue.

A short burst can be absorbed if the queue has room and the link has time to drain before the next burst. In a sustained stream admitting 600 equal packets per second to a transmitter serving 500 per second, unfinished demand grows by about 100 packets each second until a limit intervenes. More buffer can delay the first drop, but cannot turn a 500-packet service rate into 600.

A deeper queue can also allow accepted packets to wait longer. Decide whether the application values eventual delivery, a bounded delay or a particular balance. Low utilization averaged over a long quiet window says little about the largest burst inside that window.

## Follow a burst with two waiting positions

Each packet takes 2 ms. The buffer can hold two waiting packets in addition to the one being sent. Process completions before arrivals at the same time. For tied arrivals use alphabetical order. Use the finish time of each accepted packet to predict when the next one can start.

| Arrival | Time | Start | Finish | Wait |
| --- | --- | --- | --- | --- |
| A | 0 | 0 | 2 | 0 |
| B | 0 | 2 | 4 | 2 |
| C | 1 | 4 | 6 | 3 |
| D | 1 | Dropped | None | None |
| E | 2 | 6 | 8 | 4 |
| F | 9 | 9 | 11 | 0 |

When D arrives, A is in service and B and C fill the two waiting positions. At time 2, A finishes and B begins, allowing E to join. The five accepted packets wait a total of nine milliseconds, an average of 1.8 ms. Report the one drop separately. A discarded packet did not receive instantaneous service.

## The busy-server mistake

A student calculates the finish time for a packet arriving at 7 ms. The previous packet finished at 3 ms and the new packet needs 2 ms of service.

1. The previous completion leaves the transmitter idle until the new arrival.
2. Add the two milliseconds of service directly to the previous finish time.
3. The new packet finishes at time 5.

### Feedback

1. No work remains after time three in this example. The next four milliseconds are idle.
2. **First error.** A packet cannot start before it arrives. Take the maximum of the previous finish and the arrival, yielding time seven.
3. Finishing at five would precede arrival at seven. Service runs from seven to nine with zero queueing delay.

## Choose a buffer for a repeating burst

Every ten milliseconds, four packets arrive together at an otherwise idle transmitter. Each packet needs 2 ms and all are the same size. Find the smallest number of waiting positions that prevents drops and the maximum waiting time. Then change the burst interval to 6 ms. Can a finite buffer prevent drops indefinitely? State the average demand and service rate for each case.

### Hint

First trace the four departures in one isolated burst. Then compare how many packets can leave during the interval between successive bursts.

### Solution

One packet starts immediately and three wait, so three waiting positions suffice. The starts are 0, 2, 4 and 6 ms and the last finish is at 8 ms. The maximum wait is six milliseconds. Four arrivals every ten milliseconds give 400 packets per second against capacity 500, leaving two milliseconds of idle time per period.

At a six-millisecond interval, only three packets can finish between bursts, while four arrive. Demand is about 666.7 packets per second against the same 500. The backlog grows by one packet per period until a finite buffer fills. Reducing sustained demand or increasing capacity is necessary to avoid eventual drops.
