# Which queue has the higher risk of a long wait?

A support desk has two queues. Over one day, 80 people use the general queue and 20 use the priority queue. Sixteen general customers and two priority customers wait longer than ten minutes.

The table separates the queue from the outcome.

~~~text
Queue        Long wait    Shorter wait    Total
General         16             64           80
Priority         2             18           20
All             18             82          100
~~~

For a general customer, the observed long-wait frequency is 16/80 = 0.2. For a priority customer it is 2/20 = 0.1. The conditional rate compares customers inside a group. The raw number of long waits also depends on how many customers entered that group.

Now ask which queue most long-wait customers came from. The relevant population is the 18 long-wait cases. Sixteen came from the general queue, giving about 88.9 percent. That proportion cannot be compared directly with the general queue’s 20 percent long-wait rate.

A useful habit is to describe the population after the word “given” before calculating. Everything outside that population disappears from the denominator.

### Predict

For the table above, enter the long-wait percentage among priority customers and the long-wait percentage among all customers.

### Hint

The first denominator is 20. The second includes all 100 customers.

### Answer

**10, 18**. Two of twenty priority customers waited a long time. Eighteen of the hundred customers did so overall.

## Discover a reversal caused by the mix of work

A team compares two scheduling policies on short and long jobs. Under policy A, one of ten short jobs and 27 of 90 long jobs have a long wait. Under policy B, 18 of 90 short jobs and four of ten long jobs have a long wait.

A has lower risk within both job types. Its short-job rate is 10 percent against B’s 20. Its long-job rate is 30 percent against B’s 40. The aggregate result reverses. A has 28 long waits among 100 customers, while B has 22.

The reversal occurs because A handled mostly long jobs and B handled mostly short jobs. This is a form of **Simpson’s paradox**. The two policies were evaluated on different mixtures, so their aggregate rates combine policy effects and workload differences.

Use a matched workload or report both policies under a common set of weights. With a fifty-fifty mixture, A’s weighted rate is 20 percent and B’s is 30 percent. This comparison still assumes that the within-group rates apply to the chosen mixture.

### Predict

Using the stated within-group rates, estimate the long-wait percentages for A and B on a workload of 75 percent short jobs and 25 percent long jobs.

### Hint

Multiply each group rate by its share of the common workload. Add the weighted rates for each policy.

### Answer

**15, 25**. A gives 0.75 × 10 + 0.25 × 30 = 15 percent. B gives 0.75 × 20 + 0.25 × 40 = 25 percent.

## Calculate conditional and pooled rates

Write `waitRates(groups)` for rows [total arrivals, long waits]. Return the proportion with a long wait for each group, followed by the pooled proportion. Use `null` when a denominator is zero.

### Starter

~~~js
function waitRates(groups) {
  const rates = groups.map(([total, long]) => total ? long / total : null)
  const defined = rates.filter(rate => rate !== null)
  const pooled = defined.reduce((a, b) => a + b, 0) / (defined.length || 1)
  return [...rates, pooled]
}
~~~

### Test cases

~~~json
[
  [[[[80,16],[20,2]]],[0.2,0.1,0.18]],
  [[[[2,1],[8,0]]],[0.5,0,0.1]],
  [[[[0,0],[5,2]]],[null,0.4,0.4]],
  [[[[0,0]]],[null,null]],
  [[[]],[null]]
]
~~~

### Hint

Accumulate total arrivals and total long waits separately. The ratio of sums gives the pooled rate.

### Solution

~~~js
function waitRates(groups) {
  let total = 0, long = 0
  const rates = []
  for (const [n, slow] of groups) {
    total += n
    long += slow
    rates.push(n ? slow / n : null)
  }
  return [...rates, total ? long / total : null]
}
~~~

A group of size zero has no observed rate. A group of positive size with no long waits has rate zero. The distinction keeps missing evidence separate from a measured outcome.

For the queue project, report the count behind each rate. It lets a reader reproduce the pooled result and see which groups carry the most weight.

## Find out when a dashboard hides an empty group

A lab reports the fraction of visitors waiting more than ten minutes. It lists daytime and evening visitors, then the combined rate. A holiday timetable gradually shifts all visits into the evening.

In the daytime, one visitor in four waits a long time. In the evening, one in ten does. The first three trials keep those rates fixed and move visitors from one shift to the other. Each trial covers 100 visitors.

For a group with arrivals, zero long waits is a measured rate of zero. A group with zero arrivals has no sample from which to calculate a rate. The last trial closes the daytime desk. The overall report still has a denominator.

Read the final entry of each output as the probability for a visitor drawn uniformly from that day’s arrivals. To predict it, imagine choosing a shift in proportion to its share of visitors and then choosing a visitor within that shift.

### Inputs

~~~json
[
  ["Eighty daytime",[[[80,20],[20,2]]]],
  ["Forty daytime",[[[40,10],[60,6]]]],
  ["Twenty daytime",[[[20,5],[80,8]]]],
  ["Evening only",[[[0,0],[100,10]]]]
]
~~~

### Predict

In the third trial, what percentage of visitors who waited a long time came in the evening? Round to one decimal place.

### Hint

Restrict the denominator to customers who waited a long time across both shifts.

### Answer

**61.5**. Eight of the 13 long waits occurred in the evening. The ratio 8/13 is about 61.5 percent.

### Observations

~~~json
[
  [[0.25,0.1,0.22],"The 20 daytime cases and two evening cases contribute 22 long waits."],
  [[0.25,0.1,0.16],"The evening group supplies three fifths of the visitors and six of the 16 long waits."],
  [[0.25,0.1,0.13],"The evening shift has more long waits in absolute numbers despite its lower rate."],
  [[null,0.1,0.1],"The daytime rate is undefined and the evening group supplies every observation."]
]
~~~

### Transfer

Compare two reports. On Monday, the daytime row is [0, 0] and the evening row is [40, 4]. On Tuesday, the rows are [20, 0] and [20, 4]. What would a dashboard lose by turning every missing rate into a zero? What is the pooled rate on each day?

### Worked solution

Both days have four long waits among 40 visitors, so both pooled rates are 10 percent. Monday offers no evidence about daytime service. Tuesday records 20 daytime visits without a long wait. Replacing the missing value with zero makes those two daytime histories look identical and hides the change in the evening rate from 10 to 20 percent.
