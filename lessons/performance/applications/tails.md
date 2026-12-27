# Include timed-out requests in a latency report

A service receives ten requests. Eight finish after 10, 12, 15, 16, 18, 20, 22 and 24 milliseconds. The remaining two time out at 50 milliseconds. The dashboard reports a 90th percentile of 24 milliseconds from the completed requests.

Using nearest rank on eight observations, the rank is the ceiling of 0.9 × 8, which is eight. The dashboard’s number is accurate for the completed subset. A user cares about the chance that a request returns successfully within a deadline.

For a deadline of 25 milliseconds, eight of ten requests succeeded in time. That is 80 percent. A target of 90 percent is missed despite the small percentile reported for successful responses.

If the system stops waiting at fifty milliseconds, the eventual service times of those two requests may be unknown. Recording fifty as their actual completion time would create observations the benchmark never made.

Report the fraction meeting the deadline, the number of timeouts and the percentile among successes. These measures allow a reader to distinguish a slow service from one that returns quickly for only a subset of its users.

### Predict

With a deadline of 20 milliseconds inclusive, how many of the ten requests met the target?

### Hint

Count successful responses at or before twenty, including the one exactly on the boundary.

### Answer

**6**. The first six successful times qualify. The two slower successes and both timeouts miss the target.

## Bound a percentile when the slowest observations are missing

Assume a timeout at fifty means the corresponding response time would exceed fifty milliseconds. The first eight ordered values are known. The ninth and tenth values exceed the timeout but their exact positions and magnitudes are unknown.

The 80th percentile of the full sample is the eighth value, 24 milliseconds. The 90th percentile is the ninth value, so it exceeds fifty. Its exact value cannot be recovered from this trace.

If the benchmark instead abandoned some requests early at ten milliseconds, the missing values might fall among the known successes. Even the eighth value could then be uncertain. The bound depends on how the observations became missing.

In a simulator, retain the reason for every request that failed to finish. A dropped request, a deadline expiration and a deliberately canceled request may all require different interpretations.

### Predict

For the original ten requests, what is the highest whole-number percentile whose nearest rank is still known exactly under the common timeout assumption?

### Hint

Ranks through eight are known. Find the largest percentage whose product with ten is at most eight after dividing by one hundred.

### Answer

**80**. The 80th percentile uses rank eight. The next whole percentile uses rank nine.

## Report success, timeout and completed-response percentile

Implement `report(times, deadline, percentile)` for a nonempty list of response times in milliseconds, with null representing a timeout. Use an integer percentile from one to one hundred. Return [fraction of all requests successful by the inclusive deadline, timeout count, nearest-rank percentile of successful times]. Return null for the percentile if all timed out.

### Starter

~~~js
function report(times, deadline, percentile) {
  return [1, 0, times[0]]
}
~~~

### Test cases

~~~json
[
  [[[10,12,15,16,18,20,22,24,null,null],25,90],[0.8,2,24]],
  [[[24,16,null,10,18,15,12,22,20,null],20,50],[0.6,2,16]],
  [[[null,null],50,99],[0,2,null]],
  [[[0,5,10],5,100],[0.6666666666666666,0,10]],
  [[[30,40,10,20],9,25],[0,0,10]]
]
~~~

### Hint

Filter successes explicitly so zero remains a valid time. Sort a copy numerically. The rank starts at one and the array starts at zero.

### Solution

~~~js
function report(times, deadline, percentile) {
  const successes = times.filter(t => t !== null).sort((a, b) => a - b)
  const onTime = successes.filter(t => t <= deadline).length
  const rank = Math.ceil(percentile * successes.length / 100)
  return [
    onTime / times.length,
    times.length - successes.length,
    rank ? successes[rank - 1] : null
  ]
}
~~~

The on-time fraction uses all requests as its denominator. The percentile uses only successful responses. The function makes the empty-success case explicit instead of interpreting a missing value as a fast response.

Try decreasing the timeout in the service simulator. If slow requests disappear from the successful subset, the reported percentile can improve while the fraction of users receiving a timely answer falls.

## Detect an apparent speedup caused by shorter timeouts

A service sees eight requests with underlying completion times of 9, 10, 12, 12, 15, 18, 40 and 60 milliseconds. A benchmark repeats the same workload with progressively shorter client timeouts. Any request that would finish beyond the timeout is recorded as null.

The service target is a response within 20 milliseconds. The first six requests meet this target when the client waits long enough. The two slower requests can move from late successes to timeouts without changing how many meet the target.

The 90th percentile uses only completed responses. With eight or fewer successes, the nearest-rank 90th percentile is the largest successful time. Removing the slowest success can therefore make the percentile look better even when the workload has stayed exactly the same.

Compare the first and third reports. Which measurement would make the service appear to have improved? Which measurement tells you what happened to the users?

### Inputs

~~~json
[
  ["Wait for all responses",[[9,10,12,12,15,18,40,60],20,90]],
  ["Timeout at fifty",[[9,10,12,12,15,18,40,null],20,90]],
  ["Timeout at twenty",[[9,10,12,12,15,18,null,null],20,90]],
  ["Timeout at sixteen",[[9,10,12,12,15,null,null,null],20,90]]
]
~~~

### Predict

In the third trial, what percentage of all requests both succeed and take longer than the 20-millisecond deadline?

### Hint

Count successful times above twenty. A timeout is a failed request even if its underlying service might eventually finish.

### Answer

**0**. Every recorded success took at most eighteen milliseconds. The other two observations are timeouts, so there are no late successes.

### Observations

~~~json
[
  [[0.75,0,60],"Six of eight requests meet the deadline. All eight complete and the largest successful time is sixty."],
  [[0.75,1,40],"The sixty-millisecond response disappears from the percentile. The on-time fraction stays fixed."],
  [[0.75,2,18],"All remaining successes are on time. Two users still received no successful response."],
  [[0.625,3,15],"A previously on-time request now times out. The reported percentile drops again as fewer users succeed."]
]
~~~

### Transfer

Compare the first and third trials with a relaxed deadline of 50 milliseconds. Find the on-time fraction for each. Is there evidence that the server itself became faster?

### Worked solution

In the first trial seven of eight requests meet the new deadline, for 87.5 percent. In the third, only the six retained successes qualify, for 75 percent. The 40-millisecond response would meet the relaxed target but the client stopped waiting. The underlying completion times were fixed. The shorter timeout changed which responses could reach the client.
