# Why can the same sensor reading justify two different commands?

A simulation switches a cooling fan on when the measured temperature reaches 30 degrees. A noisy input alternates between 29.9 and 30.1. With a single threshold the controller sends a stream of opposite commands. The designer wants the fan to keep running until the simulated temperature falls to 26. What information is missing from a function that looks only at the current measurement?

## Make the previous state part of the rule

A system exhibits **hysteresis** when its response depends on the path by which it reached the present input. For this controller store one bit, running or stopped. When stopped, turn on at a reading greater than or equal to 30. When running, turn off at a reading less than or equal to 26. Between those boundaries preserve the earlier state.

~~~js
function updateFan(running, temperature) {
  if (temperature >= 30) return true
  if (temperature <= 26) return false
  return running
}
~~~

~~~try
// The trace visits 28 degrees three times. Predict which visits keep the fan on. Change the initial state and compare the sequence.
let on = false
console.log([28, 30, 29, 28, 26, 28, 31].map(t => {
  on = updateFan(on, t)
  return on
}))
~~~

Assume a valid finite reading. The boundaries are inclusive and distinct, so exactly one of the three branches applies. Initialization matters if the first reading is 28. Starting stopped and starting running can produce different outputs until the signal reaches a boundary. Write the startup policy explicitly instead of leaving the initial value to chance.

Draw temperature on a horizontal axis and the command on a vertical axis. As temperature rises from below 26, the stopped state continues until 30. As it falls from above 30, the running state continues until 26. The two paths form a loop. The same x coordinate in the middle can correspond to two y values.

## Compare the width of the band with disturbances

Let the true simulated temperature remain constant at T and suppose each measurement differs from T by at most ε. The largest possible separation between any two measurements is 2ε. To trigger both thresholds without a real change, a high reading must reach the upper boundary and a low reading must reach the lower one. Their separation must be at least the band width.

A band strictly wider than 2ε prevents alternating activation and deactivation from bounded noise around one constant value. It can still allow one transition if the true value lies near a threshold. If the band equals 2ε and both endpoints are attainable, the inclusive comparisons permit both transitions. A strict inequality matters in that proof.

The band describes amplitude, while a debounce rule describes persistence across time. One extreme sample can still switch this controller. Requiring several qualifying samples is a different policy and adds detection delay. In a simulation with rapid real changes, measure how the band, sample interval and delay interact before judging the result.

## Trace a cycle with exact boundary readings

The simulated fan starts stopped. Each row applies one reading using the previous state. Before revealing the row for 28, find which threshold was most recently reached.

| Reading | Before | Boundary action | After |
| --- | --- | --- | --- |
| 28 | Stopped | Retain | Stopped |
| 30 | Stopped | Upper reached | Running |
| 29 | Running | Retain | Running |
| 28 | Running | Retain | Running |
| 26 | Running | Lower reached | Stopped |
| 28 | Stopped | Retain | Stopped |
| 31 | Stopped | Upper exceeded | Running |

The same reading of 28 appears three times. It never changes the state by itself. The command differs because the stored history differs. The trace contains three changes, at readings 30, 26 and 31. Compare that with a controller that recomputes the output solely from whether the reading is at least 30.

## A middle branch that resets the controller

A programmer writes a rule that returns true at or above 30, returns false at or below 26 and returns false for all remaining readings.

1. Returning false inside the band implements the requirement to preserve the previous state.
2. Starting stopped and reading 31 then 29 should leave the fan stopped.
3. The lower boundary still prevents early shutoff.

### Feedback

1. **First error.** Preserving the old state requires returning the incoming running value. Returning false discards history whenever the input enters the band.
2. The faulty rule predicts this outcome, but the intended rule keeps the running state established by 31.
3. The middle branch already switches off at 29, so the lower threshold has lost its role. Test a falling sequence as well as a rising one.

## Design thresholds for a noisy simulation

A simulated signal is centered around a nominal value of 50. Measurement errors are bounded by ±1.5 units. Choose symmetric integer thresholds around 50 with the smallest gap that prevents repeated switching caused solely by noise at any fixed true value. Use inclusive comparisons. Give a counterexample for the next narrower symmetric integer choice and explain what changes if the true value itself moves.

### Hint

The thresholds must have the form 50 − k and 50 + k for a positive integer k. Compare 2k with the largest possible separation of two readings.

### Solution

Two readings can differ by at most three units at constant true input. Require 2k > 3, so the smallest integer k is two. Use 48 and 52. Their separation of four cannot be spanned by bounded noise at one fixed input.

With thresholds 49 and 51, true input 50 and errors alternating between +1 and −1, the readings hit both boundaries and toggle the command every time. If the true value moves, its change adds to the possible separation. The earlier proof no longer rules out switching, and responding to sustained real changes is the purpose of the controller.
