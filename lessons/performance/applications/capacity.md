# Size a queue for a burst of requests

A service has two workers. Each request takes three seconds, and six requests arrive simultaneously at time zero. The workers begin immediately. Four requests wait, so the queue must hold four positions in addition to the two busy workers.

At second three the first pair finishes and the next pair starts. Two requests remain waiting. At second six the final pair starts. At second nine the service is empty.

~~~text
Time    Running    Waiting    Completed
 0         2          4           0
 3         2          2           2
 6         2          0           4
 9         0          0           6
~~~

The burst uses six request slots at its peak, but only four waiting slots. This distinction matters when a configuration parameter limits the queue and permits running jobs separately.

Each request stays for three, six or nine seconds. The mean latency is six seconds. The last pair waits twice as long as its own service time. A capacity setting that avoids rejection can still allow long waits.

If the arrivals are spread out, the same six requests can fit in a smaller queue. Preserve arrival times in your workload file so another student can reproduce the peak.

### Predict

With three workers and the same six simultaneous requests, enter the peak waiting count and the last completion time in seconds.

### Hint

Three requests can start immediately. The remaining three form a second wave.

### Answer

**3, 6**. Three wait at time zero. The two waves take three seconds each.

## Choose the order of events at a boundary

Return to two workers. A second burst of two requests arrives at time six. The pair that started at three completes at that instant. Two jobs are already waiting.

Process completions and dispatch earlier waiting requests before admitting new arrivals. Both idle workers take the old jobs. The new arrivals then occupy two waiting positions. The service needs only two additional waiting slots at this instant.

If your simulator admits arrivals before serving the previous waiting list, it may record a temporary waiting count of four at the same time. The distinction can change which jobs are rejected when the queue is bounded.

Specify an event convention and use it consistently. With a completion-first policy the waiting count at a timestamp is measured after the available workers have been assigned.

### Predict

Under the completion-first policy, at what second do the two requests from the second burst finish?

### Hint

The previous waiting pair starts at six and finishes at nine. The new pair then takes three seconds.

### Answer

**12**. Both new arrivals run from nine through twelve.

## Find the peak queue depth needed for a trace

Implement `peakWaiting(arrivals, workers, duration)` for nondecreasing integer arrival times, a positive integer worker count and a fixed positive integer service duration. Use first-come, first-served scheduling without rejection. At a shared timestamp, start all eligible jobs immediately. Return the largest number of jobs waiting, excluding running jobs.

### Starter

~~~js
function peakWaiting(arrivals, workers, duration) {
  return Math.max(0, arrivals.length - workers)
}
~~~

### Test cases

~~~json
[
  [[[0,0,0,0,0,0],2,3],4],
  [[[0,3,6,9],1,3],0],
  [[[0,0,3,3,3],2,3],1],
  [[[0,1,2,3,4,5],2,3],2],
  [[[0,0,1,1,9,9],2,4],2],
  [[[],2,3],0]
]
~~~

### Hint

With a fixed duration, job i can start when job i − workers finishes, or at its own arrival if later. Keep a pointer to the earliest job whose start is still in the future.

### Solution

~~~js
function peakWaiting(arrivals, workers, duration) {
  const starts = []
  let firstWaiting = 0
  let peak = 0
  for (let i = 0; i < arrivals.length; i++) {
    const time = arrivals[i]
    const free = i < workers ? time : starts[i - workers] + duration
    starts.push(Math.max(time, free))
    while (firstWaiting <= i && starts[firstWaiting] <= time) {
      firstWaiting++
    }
    peak = Math.max(peak, i + 1 - firstWaiting)
  }
  return peak
}
~~~

Equal service durations keep start and completion times in the same order. Each start at or before the current arrival is removed from the waiting count. The pointer advances at most once per job, giving linear work across the trace.

The method assumes identical durations. For variable service times, track each worker’s next free time instead. Compare the queue depth from your simulator with this reference on fixed-duration workloads first.

## Find which service duration overflows a waiting room

Ten requests arrive in pairs at seconds zero, one, two, four and five. Two workers serve them in arrival order. The queue has space for four waiting requests beyond the two in service.

A pair can start together when both workers become free. With one-second jobs, every pair finishes before or at the next arrival. A longer duration lets multiple groups collect before the next service starts.

The simulation admits every request. Use its peak to find how much space would be necessary to avoid rejection. A peak greater than four tells you that the proposed queue is too small for this trace.

At a shared timestamp, count starts before reading the number waiting. The pair that enters service immediately does not require two waiting slots.

### Inputs

~~~json
[
  ["One second per job",[[0,0,1,1,2,2,4,4,5,5],2,1]],
  ["Two seconds per job",[[0,0,1,1,2,2,4,4,5,5],2,2]],
  ["Three seconds per job",[[0,0,1,1,2,2,4,4,5,5],2,3]],
  ["Six seconds per job",[[0,0,1,1,2,2,4,4,5,5],2,6]]
]
~~~

### Predict

With three-second jobs, when does the waiting count first exceed four? Enter the time in seconds.

### Hint

Check arrivals at seconds two, four and five. One pair leaves the queue to start service at second three.

### Answer

**5**. Four requests wait at second two. A pair starts at three, then two arrive at four to bring the queue back to four. The last pair raises it to six at second five.

### Observations

~~~json
[
  [0,"The workers can accept each arriving pair immediately. No queue is needed."],
  [4,"At second five, six jobs have started and ten have arrived. Four remain waiting."],
  [6,"Only the pairs starting at zero and three have entered service by second five. Six jobs are waiting."],
  [8,"The first pair still occupies both workers when the last pair arrives. All eight later jobs are waiting."]
]
~~~

### Transfer

Keep the three-second service time and add just one worker. Calculate the new peak waiting count and the time of the last completion. Can the four-slot queue now hold the full trace?

### Worked solution

The workers start two jobs at zero and one at one. The next three starts occur at 3, 3 and 4. By second five, six requests have started and four are waiting. The peak is four, so the queue fits. The last four starts are at 6, 6, 7 and 9. The final completion is at second twelve.
