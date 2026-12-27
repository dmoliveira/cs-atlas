# Shrink a route estimate toward the network average

A small route has two observed delays of eight and ten minutes. The broader training network has a mean delay of three minutes. Using only this route gives an estimate of nine. Is that estimate stable when so few journeys have been observed?

Fit a constant c for the route by minimizing the sum of squared errors plus a penalty for moving away from three. Use a penalty weight of four.

~~~text
Objective = (c − 8)² + (c − 10)² + 4(c − 3)²
~~~

The derivative is 2(c − 8) + 2(c − 10) + 8(c − 3). Setting it to zero gives 12c − 60 = 0, hence c = 5. The positive quadratic coefficient guarantees a minimum.

The calculation has a simple interpretation. Treat the penalty as four extra observations at the network average. The two real observations contribute eighteen minutes and the four additional values contribute twelve. Divide by six to get five.

This form of regularization pulls a noisy estimate toward a shared reference. The reference comes from training data. If you estimate it using held-out journeys, the reported performance can be overly optimistic.

A network average may be a poor reference for a route with unusual traffic. Examine how the estimate changes as you collect more observations and compare predictions on later journeys.

### Predict

Keep the network average at three and the penalty weight at four. The route now has four delays of 8, 10, 8 and 10 minutes. What estimate does the rule produce?

### Hint

The real observations sum to 36. Add four copies of three and divide by the combined count.

### Answer

**6**. The adjusted sum is 48 and the effective count is eight.

## Distinguish total loss from average loss

Keep the original two delays and change the objective to the mean squared error plus four times the squared distance from three. The error terms now each have weight one half. The penalty has the same numerical coefficient as before.

Multiplying the entire objective by two preserves the minimizing value. The resulting expression has the original sum of squared errors plus eight times the penalty term. That is equivalent to eight extra observations at the network average, producing (18 + 24)/10 = 4.2.

With a fixed penalty on the sum, duplicating the dataset makes the real observations more influential. With a fixed penalty on the mean, exact duplication leaves the optimum unchanged. Both conventions are useful if you document which one you use.

When comparing implementations, check the reduction rule before comparing penalty weights. A setting of four can represent very different strengths.

### Predict

For two observations, what penalty weight on mean squared error gives the same estimate as a weight of four on the sum?

### Hint

Divide the original objective by the number of observations. Both terms must be rescaled.

### Answer

**2**. Dividing the sum by two produces the mean and divides its penalty weight by two as well.

## Fit a regularized estimate for a sparse route

Implement `routeDelay(times, reference, weight)` for a possibly empty list of delays. Minimize the sum of squared errors plus weight times the squared distance from reference. Weight is nonnegative. Return null when there are no observations and weight is zero, because the minimizer is then undetermined.

### Starter

~~~js
function routeDelay(times, reference, weight) {
  if (!times.length) return reference
  return times.reduce((sum, value) => sum + value, 0) / times.length
}
~~~

### Test cases

~~~json
[
  [[[8,10],3,4],5],
  [[[8,10,8,10],3,4],6],
  [[[8,10],3,0],9],
  [[[],3,4],3],
  [[[],3,0],null],
  [[[-2,0],1,2],0],
  [[[9],1,0.5],6.333333333333333]
]
~~~

### Hint

Add weight times reference to the observed sum and weight to the number of observations. The weight may be fractional.

### Solution

~~~js
function routeDelay(times, reference, weight) {
  const count = times.length + weight
  if (count === 0) return null
  const total = times.reduce((sum, value) => sum + value, 0)
  return (total + weight * reference) / count
}
~~~

The estimate is a weighted average between the route mean and the reference whenever both are present. With positive weight and no observations the reference alone determines the result. With observations and zero weight the ordinary mean returns.

For the project, compare several weights on a validation set of journeys. Inspect errors on routes with few observations and on routes with many. Their sensitivity to the same weight will differ.
