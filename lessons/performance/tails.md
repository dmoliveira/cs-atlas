# What happened to the students behind a good average?

A classroom application usually opens a lesson in twenty milliseconds. Occasionally a learner waits two seconds. A weekly dashboard gives one average, and a developer proposes showing the 99th percentile instead. Which delays would that statistic reveal, which could it hide, and how much can a small sample tell us about rare experiences?

## Choose an explicit percentile convention

Sort n observations in ascending order. For a fraction p greater than zero and at most one, the **nearest-rank percentile** is the value at one-based rank ceil(pn). In a zero-indexed array the selected index is one smaller. At least fraction p of the observed values are less than or equal to this threshold. Ties can make the actual fraction larger.

~~~js
function percentile(times, p) {
  if (!times.length || !(p > 0 && p <= 1)) {
    throw new RangeError('Check sample and fraction')
  }
  const sorted = [...times].sort((a, b) => a - b)
  return sorted[Math.ceil(p * sorted.length) - 1]
}
~~~

~~~try
// Add one slow observation to the sample. Which percentile changes most? Compare the median with the 95th percentile.
const times = [9, 10, 10, 11, 11, 12, 12, 14, 18]
console.log([0.5, 0.9, 0.95, 1].map(p => percentile(times, p)))
~~~

Assume finite measured times. The numeric comparison in sort keeps 100 after 20. The copy preserves the original arrival order for later analysis. Different software can interpolate between ranks, producing different answers on the same short sample. Report the convention, sample size, measurement unit and treatment of timeouts.

For ten observations the nearest-rank 99th percentile selects the maximum. For a hundred observations it selects the second-largest observation. A single especially large delay can therefore disappear from the latter statistic. Percentiles describe locations in the observed distribution. They do not place an upper bound on every request.

## A page that waits for several services

Suppose opening a page waits for ten independent requests made in parallel. Each request finishes within a threshold with probability 0.99. The page meets the same threshold only if all ten finish within it, assuming a simultaneous start and no extra work. The probability is 0.99¹⁰, roughly 0.904. About 9.6 percent of page loads miss the threshold in this model.

Calls to the same backend can be correlated by a common queue or a network pause. The product rule needs the independence assumption. In practice, record the actual user-visible page time as well as its components. A component percentile by itself cannot reconstruct the page’s distribution.

When a load generator waits until each request completes before sending another, a long pause reduces the number of new requests it attempts during that pause. A real classroom may keep arriving. Choose an arrival model that matches the question and record scheduled starts when waiting before a request is part of the user’s experience.

## Locate a tail by rank

The sorted sample in milliseconds is [9, 10, 10, 11, 11, 12, 12, 14, 18, 900]. Use nearest rank. Predict which results will change if the single 900 ms observation is replaced with 1900 ms.

| Statistic | Rank or rule | Original | After change |
| --- | --- | --- | --- |
| p50 | 5 | 11 | 11 |
| p80 | 8 | 14 | 14 |
| p90 | 9 | 18 | 18 |
| p99 | 10 | 900 | 1900 |
| Mean | Sum / 10 | 100.7 | 200.7 |

The nine smaller values sum to 107. Increasing the final observation by a thousand milliseconds raises the mean by a hundred. The p90 does not move at all. Plotting individual requests in time order can reveal whether the extreme value coincided with startup, a batch or a recurring pause.

## A percentile assembled from hourly summaries

Two hours have different traffic volumes. The first contains one request at 500 ms. The second contains ninety-nine requests at 10 ms.

1. The 95th percentile of all requests is the arithmetic mean of the two hourly 95th percentiles.
2. The two hourly 95th percentiles are 500 ms and 10 ms.
3. The arithmetic mean of those values is 255 ms, so report that as the pooled percentile.

### Feedback

1. **First error.** A percentile selects a rank in the combined observations. Hourly summaries alone generally lack the information needed for that selection, even with equal traffic volumes.
2. The first hour has a single value and the second has only copies of 10 ms. Each hourly percentile is therefore clear.
3. The arithmetic gives 255, but no request took that long. Under the nearest-rank rule, rank 95 in this pooled list still belongs to the 99 copies of 10 ms.

## Detect a rare pause with repeated trials

Assume independent requests and a fixed probability of 0.01 that a request experiences a pause. Find the probability that a sample of 100 contains no pause. What is the smallest integer sample size giving at least a 95 percent chance of seeing at least one pause? Explain why observing one pause is still insufficient for a precise estimate of its rate.

### Hint

Use the complement. For n independent trials the probability of no pause is 0.99ⁿ. Solve the inequality with logarithms and check the direction when dividing by a negative number.

### Solution

For one hundred requests the probability of no pause is 0.99¹⁰⁰ ≈ 0.366. A run without an observed pause is quite plausible. Requiring 1 − 0.99ⁿ ≥ 0.95 gives 0.99ⁿ ≤ 0.05. Dividing log(0.05) by log(0.99) gives about 298.07, so the smallest suitable integer is 299.

This design gives a high chance of encountering the problem at least once under the assumed rate. Estimating the rate precisely requires enough observed events to control sampling uncertainty. Bursty or time-dependent pauses also violate the independence model.
