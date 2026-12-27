# Account for jobs crossing the measurement window

A benchmark records four requests. Each pair gives arrival and departure times in seconds.

~~~text
Request      Arrival    Departure
 A              0           4
 B              2           6
 C              5           9
 D              7          13
~~~

The reporting window is [3, 10). A arrives before it opens and D leaves after it closes. To calculate average occupancy during the window, count only the part of each stay inside it.

A contributes one second, B three, C four and D three. The total is eleven job-seconds over a seven-second window. Average occupancy is 11/7, about 1.57 jobs.

Three requests depart during the window, so completed throughput is 3/7 requests per second. Those requests each took four seconds in total. Multiplying that throughput by their mean latency gives 12/7, which differs from the measured occupancy.

The product counts the full lives of the departing jobs. The occupancy calculation counts only their time inside the window and includes time spent by unfinished D. The boundary contributions explain the discrepancy.

Use the exact trace to validate the simulator. A short measurement interval can contain substantial boundary effects even when the service behaves consistently over a long run.

### Predict

For the same four requests, how many job-seconds fall inside [4, 8)?

### Hint

Count the overlap of each request’s stay with those four seconds.

### Answer

**6**. A contributes zero, B two, C three and D one.

## Reconcile the two totals

For the original window the three completed jobs account for twelve seconds of full lifetime. A spent three of those seconds before the window opened. B spent one. Subtract four to obtain eight seconds of work inside the window from completed jobs.

D contributes three more seconds, bringing the total back to eleven. This is a useful reconciliation whenever one metric uses completed requests and another uses a time snapshot.

Try the window [0, 14). Every job starts and finishes inside it. The total area is 4 + 4 + 4 + 6 = 18 job-seconds. The completion rate is 4/14 and the mean lifetime is 18/4. Their product now equals the average occupancy of 18/14 exactly.

A benchmark should state whether it includes the period spent draining the last requests. Ending immediately after the final arrival can make a slow system look deceptively responsive if only completed requests are included.

### Predict

For the window [0, 14), what is the mean latency in seconds over the four completed jobs?

### Hint

Divide the sum of their complete lifetimes by the number of departures.

### Answer

**4.5**. The four jobs together spend eighteen seconds in the service.

## Measure a bounded slice of a request trace

Write `windowStats(jobs, start, end)` for [arrival, departure] pairs with arrival < departure and a window [start, end) of positive length. Return [departures in the window, job-seconds inside the window, mean full latency of departures]. Use null for the mean if no request departed inside.

### Starter

~~~js
function windowStats(jobs, start, end) {
  return [jobs.length, 0, null]
}
~~~

### Test cases

~~~json
[
  [[[[0,4],[2,6],[5,9],[7,13]],3,10],[3,11,4]],
  [[[[0,4],[2,6],[5,9],[7,13]],4,8],[2,6,4]],
  [[[[0,4],[2,6],[5,9],[7,13]],0,14],[4,18,4.5]],
  [[[[0,20]],5,10],[0,5,null]],
  [[[[1,3],[3,5]],3,5],[1,2,2]],
  [[[],0,1],[0,0,null]]
]
~~~

### Hint

The overlap depends on both endpoints. A departure counts when it is at least start and strictly before end, even if that job contributes zero time inside.

### Solution

~~~js
function windowStats(jobs, start, end) {
  let count = 0
  let area = 0
  let lifetime = 0
  for (const [arrival, departure] of jobs) {
    const overlap = Math.min(departure, end) - Math.max(arrival, start)
    area += Math.max(0, overlap)
    if (departure >= start && departure < end) {
      count++
      lifetime += departure - arrival
    }
  }
  return [count, area, count ? lifetime / count : null]
}
~~~

The half-open window assigns each departure at a shared boundary to exactly one reporting interval. Areas are also additive across adjacent windows because a single boundary instant contributes zero elapsed time.

For your benchmark, split one trace into adjacent windows. Add the counts and areas to check the full run. To combine means, weight them by departure count.
