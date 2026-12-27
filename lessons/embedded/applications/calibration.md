# Measure the uncertainty introduced by rounding

A probe’s model is T = 5 + 0.1 × count, in degrees Celsius. The analog reading is rounded to the nearest integer count before the controller receives it. Assume for now that the model itself is exact.

If the displayed count is 240, the central estimate is 29 degrees. Any analog reading from 239.5 through 240.5 could produce that count, depending on the tie rule at the endpoints.

The corresponding temperature interval has endpoints 28.95 and 29.05 degrees. This half-count uncertainty follows from multiplying the count uncertainty by 0.1 degree per count.

Suppose a second check establishes that the calibration formula can also be off by at most 0.2 degree across this operating range. The unknown error can have the same sign as the rounding error. For a conservative bound add the two magnitudes, giving 0.25 degree.

The final interval is [28.75, 29.25]. It describes what the assumed bounds permit. It makes no claim about how likely each value is inside the interval.

The interval can be more useful than the displayed decimal places when a fan threshold lies close to the estimate.

### Predict

With the same model and error bounds, enter the lowest and highest possible temperatures for a count of 250.

### Hint

The central estimate is thirty. Subtract and add 0.25 degree.

### Answer

**29.75, 30.25**. Rounding and calibration together allow a quarter degree of error on either side.

## Decide whether a threshold has definitely been crossed

A controller should switch the fan on when the true temperature reaches at least 30 degrees. With a count of 250, the uncertainty interval crosses that threshold. The current measurement alone cannot establish which side the true temperature occupies.

At count 253, the central estimate is 30.3. The lower bound is 30.05, so the entire interval satisfies the rule. At count 247, the upper bound is 29.95, so the whole interval lies below the threshold.

A control policy must specify what happens in the ambiguous region. A conservative overheating policy might start the fan whenever the upper bound reaches the threshold. A policy that avoids unnecessary switching might require the lower bound to reach it.

Choose the rule using the cost of the two possible mistakes. Then replay the same sequence under both policies and compare the resulting transitions.

### Predict

For a count of 252, is the temperature guaranteed to be at least 30 degrees under the stated bounds? Answer yes or no.

### Hint

Subtract the quarter-degree uncertainty from the estimate of 30.2.

### Answer

**no**. The lower bound is 29.95, which is below the threshold.

## Classify a reading using an error interval

Write `classify(count, slope, offset, modelError, threshold)` for an integer count rounded to the nearest unit, any linear slope, an offset and a nonnegative calibration error bound. Compute the temperature interval around offset + slope × count. Return `"above"` if every possible value is at least the threshold, `"below"` if all are smaller, and `"uncertain"` otherwise.

### Starter

~~~js
function classify(count, slope, offset, modelError, threshold) {
  return offset + slope * count >= threshold ? "above" : "below"
}
~~~

### Test cases

~~~json
[
  [[250,0.1,5,0.2,30],"uncertain"],
  [[253,0.1,5,0.2,30],"above"],
  [[247,0.1,5,0.2,30],"below"],
  [[10,-2,50,0,30],"uncertain"],
  [[10,2,0,0,19],"above"],
  [[10,2,0,0,21],"uncertain"],
  [[0,0,30,0,30],"above"]
]
~~~

### Hint

The rounding contribution is half the magnitude of the slope. Check the lower bound using greater than or equal and the upper bound using strict less than.

### Solution

~~~js
function classify(count, slope, offset, modelError, threshold) {
  const estimate = offset + slope * count
  const radius = Math.abs(slope) / 2 + modelError
  if (estimate - radius >= threshold) return "above"
  if (estimate + radius < threshold) return "below"
  return "uncertain"
}
~~~

A negative slope reverses the effect of a count error, but the maximum magnitude is still half its absolute value. A zero slope removes rounding uncertainty entirely. The strict upper comparison keeps equality in the ambiguous region when the lower bound is smaller.

In your greenhouse model, use separate start and stop thresholds. Test a sensor trace that stays near one threshold for several readings and compare the uncertainty-aware decisions with those based on the central estimate.

## Set alarm boundaries for a sensor with a negative slope

A cooling probe estimates temperature as 50 minus twice the recorded count. A higher count therefore indicates a lower temperature. The controller needs to know whether the actual temperature is at least 30 degrees.

Rounding to the nearest count contributes one degree of uncertainty because the slope has magnitude two. Calibration adds another degree. Use a closed interval extending two degrees on either side of each estimate.

The lower endpoint decides whether the alarm is definitely justified. The upper endpoint decides whether the temperature is definitely below the threshold. Equality counts as reaching the threshold.

The trials move the count by one unit each time. Watch the case where an interval just touches 30 from below. A single possible reading at the threshold is enough to prevent a definite below classification.

### Inputs

~~~json
[
  ["Count nine",[9,-2,50,1,30]],
  ["Count ten",[10,-2,50,1,30]],
  ["Count eleven",[11,-2,50,1,30]],
  ["Count twelve",[12,-2,50,1,30]]
]
~~~

### Predict

What is the largest integer count that still gives a definite above result?

### Hint

The lower endpoint is 50 − 2 times the count, minus two degrees. Require that endpoint to be at least 30.

### Answer

**9**. The inequality 48 − 2c ≥ 30 gives c ≤ 9. Count nine is the largest qualifying integer.

### Observations

~~~json
[
  ["above","The estimate is 32 and the interval is [30, 34]. Every possible reading reaches the threshold."],
  ["uncertain","The estimate is 30. The interval [28, 32] includes values on both sides."],
  ["uncertain","The interval [26, 30] touches the threshold. Its upper endpoint still qualifies for an alarm."],
  ["below","The interval [24, 28] lies entirely below 30."]
]
~~~

### Transfer

A new calibration reduces the model error bound to zero while the count resolution stays the same. Find all integer counts that produce an uncertain result. Which of the four trials changes classification?

### Worked solution

The remaining radius is one degree from rounding. Uncertainty requires 49 − 2c < 30 and 51 − 2c ≥ 30. Together these give 9.5 < c ≤ 10.5, so only count ten is uncertain. Count eleven now has interval [27, 29] and becomes definitely below. Counts nine and twelve retain their previous classifications.
