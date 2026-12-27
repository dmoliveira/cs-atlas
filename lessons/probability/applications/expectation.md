# What is the expected wait when work arrives together?

Three customers arrive at a queue at the same instant. Each independently needs one minute of service with probability 0.75 or three minutes with probability 0.25. They are served in arrival order. How long should the last customer expect to wait?

The mean service time is 0.75 × 1 + 0.25 × 3 = 1.5 minutes. The first customer starts immediately. The second waits for the first service. The third waits for the sum of the first two services.

The expected waits are zero, 1.5 and three minutes. Their average is 1.5. It is possible to obtain these results without enumerating all eight outcomes for the three service times.

The reason is **linearity of expectation**. The expected value of a sum is the sum of the individual expected values. Even if an equipment slowdown makes the service times correlated, this identity still holds for a sum with finite expectations.

Independence does matter if you want the probability of a particular wait. Under the original model, the last customer waits six minutes only if both preceding services are long. That happens in one sixteenth of trials. The expected wait alone cannot establish that probability.

### Predict

Four customers arrive together under the same service distribution. Enter the expected wait of the fourth customer and the mean of all four expected waits.

### Hint

The waits are sums of zero, one, two and three preceding service times. Use 1.5 minutes for each expected service.

### Answer

**4.5, 2.25**. The fourth waits for three services on average. The four expected waits sum to 0 + 1.5 + 3 + 4.5 = 9 minutes, which gives a mean of 2.25.

## Account for idle gaps between arrivals

The first customer now arrives at zero and the second at time two. If the first service takes one minute, the second waits zero. If it takes three, the second waits one minute. The expected wait is 0.25 minutes.

A shortcut uses the mean service time of 1.5 and subtracts the two-minute gap. Clamping the result to zero gives a predicted wait of zero. The shortcut fails because the maximum with zero is a nonlinear operation.

The exact wait is max(0, service − gap). Apply that expression to each possible service time before taking the weighted average. Here the short outcome contributes zero and the long outcome contributes one minute with probability one quarter.

For an arbitrary sequence of arrivals, the next waiting time also depends on unfinished work from earlier customers. A simulator should preserve that state. Treating each pair of adjacent arrivals as an independent two-customer queue can miss a backlog.

### Predict

The first service takes one minute with probability 0.75 and three with probability 0.25. The second arrival is 1.5 minutes later. What is its expected wait?

### Hint

Compute the waits for the two service outcomes first. The short outcome contributes zero.

### Answer

**0.375**. The long outcome leaves 1.5 minutes of work. Its probability is one quarter, giving 0.375 minutes in expectation.

## Evaluate the expected wait from a discrete distribution

Implement `expectedWait(outcomes, gap)` for [service time, probability] rows whose probabilities sum to one. The first customer starts immediately. Return the expected waiting time of a second customer arriving gap time units later.

### Starter

~~~js
function expectedWait(outcomes, gap) {
  const mean = outcomes.reduce((sum, [s, p]) => sum + s * p, 0)
  return Math.max(0, mean - gap)
}
~~~

### Test cases

~~~json
[
  [[[[1,0.75],[3,0.25]],2],0.25],
  [[[[1,0.75],[3,0.25]],1.5],0.375],
  [[[[4,1]],1],3],
  [[[[2,0.5],[8,0.5]],0],5],
  [[[[2,0.5],[8,0.5]],10],0]
]
~~~

### Hint

Apply the nonnegative wait rule to each service time, then weight those results.

### Solution

~~~js
function expectedWait(outcomes, gap) {
  let total = 0
  for (const [service, probability] of outcomes) {
    total += Math.max(0, service - gap) * probability
  }
  return total
}
~~~

The function sums the contribution of each outcome. With gap zero, the result equals the mean service time. With a gap at least as large as the longest service, no customer waits.

Use this two-arrival experiment to validate the simulator before running longer queues. A model with no idle periods can hide the error in the starter.

## Price a minute of extra spacing between appointments

A workshop books two repairs. The first job takes two minutes with probability 0.75 and eight minutes with probability 0.25. A technician wants to decide how far apart to schedule the two arrivals.

With no gap, the second customer waits through the entire first repair. Increasing the gap by a minute saves a full minute of waiting in either outcome until the gap reaches two. Beyond that point, extra spacing helps only when the first repair is long.

This creates a bend in the graph of expected waiting time against the gap. The slope starts at −1, changes to −0.25 at two minutes and becomes zero at eight. Each slope is the negative of the probability that the first job still occupies the technician just after that time.

Use the trials to compare equal increases in the gap. The last two gaps are both larger than the mean repair time of 3.5 minutes.

### Inputs

~~~json
[
  ["Back to back",[[[2,0.75],[8,0.25]],0]],
  ["Two minutes",[[[2,0.75],[8,0.25]],2]],
  ["Four minutes",[[[2,0.75],[8,0.25]],4]],
  ["Six minutes",[[[2,0.75],[8,0.25]],6]]
]
~~~

### Predict

How many minutes of expected waiting does the customer save by moving the gap from three minutes to five?

### Hint

Both gaps fall between the two possible service times. Only one outcome benefits from the change.

### Answer

**0.5**. In the long case, the wait drops from five minutes to three. The expected saving is 0.25 × 2 = 0.5 minutes.

### Observations

~~~json
[
  [3.5,"The expected wait equals the mean duration of the first repair."],
  [1.5,"Only the long repair leaves work, with six minutes remaining one quarter of the time."],
  [1,"The short repair has finished and the long repair leaves four minutes."],
  [0.5,"There are two minutes left in the long case and no wait in the short case."]
]
~~~

### Transfer

Each minute of gap costs the workshop one credit in reserved time. Each minute of customer waiting costs three credits. Find the gap between zero and eight that minimizes the expected total cost. Explain why adding a minute on either side of your chosen gap has a different effect.

### Worked solution

Choose two minutes. Below two, each extra minute costs one credit and saves three in waiting costs. Above two, it saves only 3 × 0.25 = 0.75 credits, so the total rises. At two the expected bill is 2 + 3 × 1.5 = 6.5 credits. The change in slope identifies the minimum without checking every gap.
