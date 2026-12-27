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

## Rebuild a performance report from adjacent windows

A service processes one long request that stays from second zero through second sixteen. Four shorter requests arrive and depart while it runs. The dashboard divides time into four consecutive windows of four seconds.

Count departures in each half-open window. A request leaving at the end boundary belongs to the next report. Its time in the system still contributes to occupancy up to that boundary.

The request that spans all four windows contributes four job-seconds to each. Its full latency appears only in a window that includes the departure at second sixteen. The last window can therefore show positive occupancy and no completed requests.

When combining reports, add the job-seconds and departure counts. To combine mean latencies, recover each window’s total completed lifetime by multiplying its mean by its departure count.

### Inputs

~~~json
[
  ["Seconds zero through four",[[[0,16],[1,3],[2,6],[5,9],[8,10]],0,4]],
  ["Seconds four through eight",[[[0,16],[1,3],[2,6],[5,9],[8,10]],4,8]],
  ["Seconds eight through twelve",[[[0,16],[1,3],[2,6],[5,9],[8,10]],8,12]],
  ["Seconds twelve through sixteen",[[[0,16],[1,3],[2,6],[5,9],[8,10]],12,16]]
]
~~~

### Predict

Across the combined window from zero up to but excluding sixteen, what is the mean number of jobs in the system?

### Hint

Add the four job-second totals and divide by the combined duration of sixteen seconds.

### Answer

**1.75**. The areas sum to 8 + 9 + 7 + 4 = 28 job-seconds. Dividing by sixteen gives an average occupancy of 1.75 jobs.

### Observations

~~~json
[
  [[1,8,2],"The long job contributes four seconds. The two short overlaps contribute two each. Only the request ending at three departs."],
  [[1,9,4],"The three overlaps have lengths four, two and three. The request ending at six had a full lifetime of four."],
  [[2,7,3],"Two departures with lifetimes four and two give a mean of three. The long request is still running."],
  [[0,4,null],"The long request occupies the whole window. Its departure at sixteen is excluded and the mean is undefined."]
]
~~~

### Transfer

Extend the combined window to [0, 17). Find its departure count, total job-seconds and mean full latency. Why does one more second change the latency report without changing the area?

### Worked solution

The new interval includes the departure at sixteen, giving five completed requests. Their full lifetimes are 16, 2, 4, 4 and 2 seconds. The total is 28 and the mean is 5.6 seconds. No job occupies the system after sixteen, so the area stays at 28 job-seconds. The reporting change comes from including a departure at the previous boundary.
