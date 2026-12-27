# How reliable is a congestion warning?

A queue monitor raises an alert when a backlog looks unusual. In a set of 1000 periods, 100 actually experienced a long delay. The monitor flagged 80 of those periods. It also flagged 90 of the remaining 900.

The sensitivity is 80/100 = 0.8. The false-alert rate among ordinary periods is 90/900 = 0.1. A user who receives an alert wants a third quantity. Among all the alerts, how many correspond to a long delay?

~~~text
Period         Alert     No alert    Total
Long delay       80         20        100
Ordinary         90        810        900
Total           170        830       1000
~~~

The answer is 80/170, about 47.1 percent. Even with an 80 percent detection rate, more than half the warnings in this workload are false. The ordinary periods are much more common.

Bayes’ rule gives the same result by weighting the alert rates by their base frequencies. The contribution of a real delay is 0.1 × 0.8 = 0.08. The contribution of an ordinary period is 0.9 × 0.1 = 0.09. Divide the first by their sum.

The calculation describes a specific workload. Before reusing a warning threshold in another queue, check whether long delays occur at a similar rate.

### Predict

Among the 830 periods with no alert, how many actually experienced a long delay?

### Hint

Subtract the detected long delays from the total number of long delays.

### Answer

**20**. The monitor detected 80 of the 100 long delays. The remaining twenty were missed.

## Find the base rate that makes an alert credible

Keep sensitivity at 0.8 and the false-alert rate at 0.1. Let p denote the probability of a long delay. The probability that an alert corresponds to a delay is 0.8p divided by 0.8p + 0.1(1 − p).

A warning is more likely true than false when the real-delay contribution is larger than the ordinary contribution. Solve 0.8p > 0.1(1 − p). Collecting the terms gives 0.9p > 0.1, so p must exceed one ninth.

At exactly one ninth the warning is equally likely to be true or false. A service with fewer incidents can have less reliable alerts even though the monitor’s sensitivity and false-alert rate remain identical.

To test a change in the monitor itself, hold the underlying periods fixed. Compare both policies against the same known outcomes and report the actual counts of misses and false alerts. A change in base rate can otherwise masquerade as a change in detector performance.

### Predict

A service has a long-delay probability of 0.2, sensitivity 0.8 and false-alert rate 0.1. What percentage of alerts correspond to a long delay? Round to the nearest whole percent.

### Hint

Compute the two contributions 0.2 × 0.8 and 0.8 × 0.1. Divide the first by their sum.

### Answer

**67**. The contributions are 0.16 and 0.08. The posterior probability is two thirds, or approximately 67 percent.

## Estimate the probability after an alert

Implement `alertRisk(prior, sensitivity, falseRate)` with each probability between zero and one. Return the probability of a real delay conditional on an alert. If the model gives alerts zero probability, return `null`.

### Starter

~~~js
function alertRisk(prior, sensitivity, falseRate) {
  return sensitivity / (sensitivity + falseRate || 1)
}
~~~

### Test cases

~~~json
[
  [[0.1,0.8,0.1],0.47058823529411764],
  [[0.2,0.8,0.1],0.6666666666666666],
  [[0,1,0.2],0],
  [[1,0.5,0.3],1],
  [[0.5,0,0],null]
]
~~~

### Hint

Compute the joint probability of an alert with a real delay and the joint probability of an alert without one. Their sum is the probability of any alert.

### Solution

~~~js
function alertRisk(prior, sensitivity, falseRate) {
  const real = prior * sensitivity
  const ordinary = (1 - prior) * falseRate
  const total = real + ordinary
  return total === 0 ? null : real / total
}
~~~

The denominator must include both ways an alert can occur. When it is zero, the observation cannot arise under the assumed model. An observed alert would then force you to revisit the model.

In the queue project, count how often a backlog threshold predicts an actual long delay. Keep the prior, sensitivity and ordinary false-alert rate alongside the conditional result.
