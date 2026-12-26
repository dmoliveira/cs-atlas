# When does the shorter shuttle route take longer?

The campus map gives three travel times. Gate to Quad takes four minutes, Quad to Hall three and Gate straight to Hall nine. The planner recommends changing at Quad. A student who has waited there while a full shuttle pulls away doubts the promised seven-minute trip. Which part of the prediction can the map actually support?

## Separate motion from waiting

A graph with one vertex per stop and a fixed travel time on each link is a useful starting model. Sum the two links through Quad to obtain seven minutes of motion. Compare with nine minutes on the direct route. That calculation assumes an immediate connection and ignores boarding delays. The difference of two minutes tells you exactly how much extra waiting the indirect route can absorb.

Suppose both choices share the initial wait at Gate. Let d represent the additional minutes of walking, waiting and boarding at Quad. The indirect trip takes 7 + d after the first departure. It wins for d below two, ties at two and loses above two. Any common initial wait cancels in this comparison. It still matters to a student asking whether they can arrive before a deadline.

This **sensitivity analysis** helps prioritize data collection. A refinement to vehicle speed that changes both estimates by a few seconds may have little effect on the decision. A missed connection can add an entire departure interval. Before collecting a more detailed map, test what happens around that two-minute boundary.

## Build the smallest simulator that can leave a rider behind

Consider a separate boarding model for a single stop. Use the five arrival times from the capstone workshop. Each arriving rider joins the end of a queue. A departure can serve up to three riders, oldest first. If arrival and departure have the same timestamp, process the arrival first. That tie rule changes whether someone waits zero minutes or an entire interval.

For a sorted list of arrival times and sorted departures, one index can track the next rider waiting to board. Assume each departure brings an empty vehicle with the same positive integer capacity. The result keeps one slot per rider in arrival order.

~~~js
function waits(arrivals, departures, capacity) {
  const result = arrivals.map(() => null)
  let next = 0
  for (const time of departures) {
    let seats = capacity
    while (seats > 0 && next < arrivals.length && arrivals[next] <= time) {
      result[next] = time - arrivals[next]
      next++
      seats--
    }
  }
  return result
}
~~~

~~~try
// Try the same departures with only two seats. Which riders are still waiting at the cutoff? Compare zero waits with missing waits.
const arrivals = [0, 1, 1, 3, 5]
console.log(waits(arrivals, [2, 5], 3))
console.log(waits(arrivals, [2, 5], 2))
~~~

An unfilled slot means a rider has yet to board when the observation ends. Recording zero would turn a failure to serve someone into the fastest possible trip. Compare the code with a hand trace before using it to evaluate any timetable.

## Account for five riders at the stop

Call the riders A through E. Arrivals are at minutes 0, 1, 1, 3 and 5. Departures occur at 2 and 5. Break arrival ties in letter order. After every event, check that arrivals so far equal riders served plus riders still waiting.

| Minute | Event | Queue after event | New waits | Served so far |
| --- | --- | --- | --- | --- |
| 0 | A arrives | A | — | 0 |
| 1 | B and C arrive | A B C | — | 0 |
| 2 | Depart | Empty | 2, 1, 1 | 3 |
| 3 | D arrives | D | — | 3 |
| 5 | E arrives | D E | — | 3 |
| 5 | Depart | Empty | 2, 0 | 5 |

The waits sum to six rider-minutes, or 1.2 minutes per rider. Independently, the queue contains one rider for the first minute, three for the next and two more rider-minutes between minutes three and five. The area under the waiting-count curve agrees with the sum of waits.

## One tiny change to the event loop

A programmer rewrites the simulator to iterate through departures before arrivals at each minute.

1. Just before minute five only D is in the queue.
2. With departures processed first, D boards at five and E joins the queue immediately afterwards.
3. Both versions obey the original assumptions because the events share a timestamp.

### Feedback

1. The first departure served three riders and D arrived at minute three. E has yet to appear.
2. This is the correct trace of the revised implementation. It leaves E waiting at the end of the observation.
3. **First error.** The stipulated order puts E on the second vehicle. This boundary case distinguishes the two models even though all event times agree.

## Couple a missed connection to the route choice

A rider reaches Quad at minute four. The next two departures leave at minutes five and ten, with three seats each. Two riders are ahead with probability 0.7 and three are ahead otherwise. No later arrival can jump the queue. The ride from Quad to Hall takes three minutes. Compare the expected arrival time with the direct route from Gate departing at zero. Find the probability of missing the first departure at which the routes tie.

### Hint

Draw one row for each queue length. Check whether the rider fits among the first three. Add the final ride to the departure time in each case.

### Solution

With two ahead the rider takes the third seat at minute five and reaches Hall at eight. With three ahead the rider must wait until ten and reaches Hall at thirteen. The weighted arrival time is 0.7 × 8 + 0.3 × 13 = 9.5 minutes after leaving Gate. The direct route arrives at nine, half a minute earlier on average.

For a miss probability p the indirect arrival time averages 8 + 5p. Setting that equal to nine gives p = 0.2. Changes in passenger demand near this value can reverse the recommendation. If the objective is arriving by minute eight instead, the indirect route is the only option with any chance of success.
