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

## Set a false-alarm budget for a dispatch team

A dispatch team can investigate only a small number of warnings. Long delays occur in one out of ten periods. A monitor detects nine tenths of those delays. Engineers try different ways to remove spurious warnings while preserving this detection rate.

Think in batches of 1000 periods. Expect 100 delays and 900 ordinary periods. The sensitivity fixes the expected number of true warnings at 90. The false-alert rate determines how many of the 900 ordinary periods also produce a warning.

The fraction of warnings that are true is called **precision**. A team that checks every warning experiences this fraction directly. A high sensitivity can coexist with a low precision if ordinary periods produce many alerts.

Read each trial with the 90 true warnings in mind. Each reduction in the false-alert rate changes the denominator of the precision calculation. In a real monitor, test the assumption of fixed sensitivity against labeled periods.

### Inputs

~~~json
[
  ["Twenty percent false rate",[0.1,0.9,0.2]],
  ["Ten percent false rate",[0.1,0.9,0.1]],
  ["Five percent false rate",[0.1,0.9,0.05]],
  ["Two percent false rate",[0.1,0.9,0.02]]
]
~~~

### Predict

The team requires at least 80 percent of warnings to be true. What is the largest false-alert rate it can accept, expressed as a percentage?

### Hint

There can be at most one false warning for every four true warnings. Divide the allowed number by the number of ordinary periods.

### Answer

**2.5**. Ninety true warnings permit 22.5 false warnings in expectation. Dividing 22.5 by 900 gives 0.025, or 2.5 percent.

### Observations

~~~json
[
  [0.3333333333333333,"Expect 180 false warnings for 90 true warnings. One third of investigations find a delay."],
  [0.5,"The expected counts are 90 true and 90 false. Half the warnings correspond to delays."],
  [0.6666666666666666,"Only 45 ordinary periods trigger a warning. Two thirds of all warnings are true."],
  [0.8333333333333334,"The team gets 18 false warnings for every 90 true warnings. Precision reaches five sixths."]
]
~~~

### Transfer

Two monitors operate on the same workload. Monitor X has sensitivity 0.9 and false-alert rate 0.05. Monitor Y has sensitivity 0.7 and false-alert rate 0.01. The team wants to catch at least 80 percent of delays and investigate at most 150 warnings per 1000 periods in expectation. Which monitor qualifies?

### Worked solution

X catches 90 of the 100 expected delays and adds 45 false warnings, for 135 total. Y catches 70 delays and adds nine false warnings, for 79 total. Y has higher precision, 70/79 compared with 90/135. Only X meets both constraints because the required detection rate is 80 percent.
