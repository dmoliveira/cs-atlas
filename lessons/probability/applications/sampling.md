# How many independent observations does a queue run supply?

A researcher runs a queue simulation 20 times. Each run starts from the same empty state, uses a fresh random stream and records 100 waiting times. The dataset contains 2000 rows. Are there 2000 independent observations of the mean wait?

Within one run, a long service can delay several later customers. Their waits share a cause. A run with an unusual burst can raise many waiting times together. Counting these related observations as independent can make uncertainty appear much smaller than it is.

One defensible design treats each independently generated run as the sampling unit. For each run, calculate its average wait. Use the 20 run averages to estimate the mean for this simulation protocol. The standard error of their mean is their sample standard deviation divided by the square root of 20.

Suppose the run averages have a sample standard deviation of two minutes. The estimated standard error is 2/√20, approximately 0.447 minutes. This calculation describes uncertainty in the mean across independent runs. The variation of individual customer experiences can be much larger.

Equal numbers of customers per run make the average of run means equal to the pooled customer mean. With varying run sizes the two quantities can differ. Decide whether the target is an equally weighted run or an equally weighted customer.

### Predict

A second experiment has 25 independent run means with sample standard deviation three minutes. What is the estimated standard error in minutes?

### Hint

The square root of the number of independent runs is five.

### Answer

**0.6**. Divide the standard deviation of the run means by √25 to obtain 3/5.

## Compare two policies on matched runs

Run the same arrival and service trace under policies A and B. Record the two means in one row. The next independent trace gets a second row. This design controls for differences in workload between the two policies.

Suppose the matched means are [5, 4], [11, 10], [8, 7] and [4, 3]. The individual means vary substantially. Every paired difference is exactly one minute. The estimate of the mean improvement is one, and the observed variation of the differences is zero.

That result is a property of the four observations. It does not establish that all future differences are exactly one. A new workload may behave differently. The example demonstrates why pairing can reduce the influence of common variation.

For a paired comparison, compute the difference within each run first. Estimate uncertainty using the sample standard deviation of those differences. If the simulator changes the random stream for one policy, the rows may no longer represent matched workloads.

### Predict

Three matched runs produce mean wait pairs [7, 5], [10, 8] and [5, 3]. Enter the average saving of B and the observed standard error of the paired differences.

### Hint

Subtract B from A within each row. All three differences are equal.

### Answer

**2, 0**. Every observed saving is two minutes. The sample variance of the three differences is zero, so the estimated standard error is also zero.

## Estimate a matched mean difference and its uncertainty

Write `paired(runs)` for at least two independent [A, B] mean pairs. Return [mean saving of B, estimated standard error] using the sample variance of A minus B. All values are finite.

### Starter

~~~js
function paired(runs) {
  const diff = runs.map(([a, b]) => a - b)
  const mean = diff.reduce((sum, x) => sum + x, 0) / diff.length
  const squares = diff.reduce((sum, x) => sum + (x - mean) ** 2, 0)
  return [mean, Math.sqrt(squares / diff.length)]
}
~~~

### Test cases

~~~json
[
  [[[[7,5],[10,8],[5,3]]],[2,0]],
  [[[[4,2],[5,5]]],[1,1]],
  [[[[8,5],[9,4],[10,9]]],[3,1.1547005383792517]],
  [[[[1,5],[3,3]]],[-2,2]]
]
~~~

### Hint

Divide the squared deviations by n − 1 to estimate the variance of the differences. Then divide that variance by n before taking its square root.

### Solution

~~~js
function paired(runs) {
  const diff = runs.map(([a, b]) => a - b)
  const n = diff.length
  const mean = diff.reduce((sum, x) => sum + x, 0) / n
  const squares = diff.reduce((sum, x) => sum + (x - mean) ** 2, 0)
  return [mean, Math.sqrt(squares / ((n - 1) * n))]
}
~~~

The starter reports the root mean squared deviation of the observed differences. The requested standard error also depends on the number of independent runs. For the two differences 2 and 0, the sample variance is two and the standard error is one.

Retain the paired rows in the project report. A reader can verify both the sign of the saving and the calculation of its uncertainty.

## Measure the cost of breaking a matched comparison

A team compares two queue policies on four trace files. Both policies respond to traffic peaks, so a busy trace tends to raise both mean waits. Each row records the mean for A and B on one trace.

A spreadsheet sorts the B column separately from the A column. The individual columns still contain all the measurements. The difference of their means stays fixed because the sum of the paired differences is the sum of A minus the sum of B.

The estimated standard error behaves quite differently. It measures the spread of the within-row differences. Moving a B measurement to a different trace changes those differences even when the average saving stays the same.

The first trial uses the real pairs. The next three deliberately scramble B to expose the damage. These scrambled calculations illustrate the formula. A valid matched estimate requires the original trace identities.

### Inputs

~~~json
[
  ["Original traces",[[[6,5],[8,5],[10,9],[12,9]]]],
  ["Swap middle rows",[[[6,5],[8,9],[10,5],[12,9]]]],
  ["Swap end rows",[[[6,9],[8,5],[10,9],[12,5]]]],
  ["Reverse B",[[[6,9],[8,9],[10,5],[12,5]]]]
]
~~~

### Predict

In the original traces, what is the sample variance of the four savings in square minutes? Round to two decimal places.

### Hint

Subtract the mean saving from each saving. Use three as the divisor for the sample variance.

### Answer

**1.33**. The savings are 1, 3, 1 and 3. Each differs from two by one in magnitude. Their squared deviations sum to four, giving 4/3.

### Observations

~~~json
[
  [[2,0.5773502691896257],"The four savings alternate between one and three minutes. The squared deviations sum to four."],
  [[2,1.2909944487358056],"A loss of one and a saving of five replace the two middle observations. The squared deviations now sum to 20."],
  [[2,2.0816659994661326],"The two extreme savings are minus three and seven. The squared deviations sum to 52."],
  [[2,2.3804761428476167],"The savings now span ten minutes and the squared deviations sum to 68."]
]
~~~

### Transfer

A colleague gives you only the two column means and their sample variances. Can you recover the matched standard error? Use the first and final trials to explain which piece of information you need.

### Worked solution

The two trials have identical column means and variances because they contain the same values in each column. Their standard errors differ because the covariance between the two columns changes with the pairing. The variance of A − B is the variance of A plus that of B minus twice their covariance. You need the original pairs or their sample covariance to recover the matched estimate.
