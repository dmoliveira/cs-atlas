# Measure the cost of a late prediction

A passenger needs a reliable transfer estimate. Underestimating travel time by four minutes may make them miss the next bus. Overestimating by four minutes may make them wait longer than necessary. The application assigns a cost of three units per minute of underestimation and one unit per minute of overestimation.

Use residual r = observed minutes − predicted minutes. Positive residuals get charged at three times their magnitude. Negative residuals get charged at their magnitude. A perfect prediction costs zero.

~~~text
Journey    Actual    Forecast A    Forecast B
   1         10          8            12
   2         14         12            16
   3         18         18            20
~~~

A has residuals [2, 2, 0] and costs [6, 6, 0]. B has residuals [−2, −2, −2] and costs [2, 2, 2]. A has the smaller mean absolute error, 4/3 minutes compared with two. B has the smaller mean decision cost, two units compared with four.

The choice of loss changes the ranking because the application charges the two directions differently. Keep the individual residuals and the ordinary error measure beside the decision cost. A reader can then see which trade-off produced the selected forecast.

### Predict

For an actual trip of 15 minutes, enter the cost of forecasting 12 and the cost of forecasting 18, in that order.

### Hint

The two forecasts miss by the same magnitude. The earlier prediction underestimates the time.

### Answer

**9, 3**. A three-minute underestimate costs nine units and a three-minute overestimate costs three.

## Choose a single forecast for four possible journeys

Imagine four equally likely travel times of 8, 10, 14 and 20 minutes. You must publish one forecast for all four. Using the stated cost rule, try a forecast of fourteen minutes.

The first two trips cost six and four units, the third costs zero and the last costs eighteen. The total is 28. Now increase the forecast by one minute. The first three trips each cost one unit more, while the last trip costs three units less. The total remains 28.

Any forecast from fourteen through twenty gives the same minimum. Below fourteen, at least two trips remain underestimated, so a small increase saves at least six units per minute while adding at most two. Above twenty, every journey incurs another unit per minute.

The interval of optimal forecasts is a consequence of this small, equally weighted dataset. A different distribution or a different cost ratio can move it. Choose the rule using the intended application before evaluating the held-out journeys.

### Predict

What total cost does a single forecast of 10 minutes incur on these four trips?

### Hint

The first trip costs two units. The longer trips miss by four and ten minutes in the expensive direction.

### Answer

**44**. The individual costs are 2, 0, 12 and 30, totaling 44.

## Return the best constant forecast and its cost

Write `bestForecast(times, late, early)` for a nonempty list of observed durations and positive costs per minute. An underestimate costs late per minute, and an overestimate costs early per minute. Return [smallest optimal constant forecast, total cost]. Use integer inputs and allow ties.

### Starter

~~~js
function bestForecast(times, late, early) {
  return [times[0], 0]
}
~~~

### Test cases

~~~json
[
  [[[8,10,14,20],3,1],[14,28]],
  [[[20,8,10,14],1,1],[10,16]],
  [[[4,12],3,1],[12,8]],
  [[[4,12],1,3],[4,8]],
  [[[6,6,6],3,2],[6,0]],
  [[[2,2,5,9],2,1],[5,14]]
]
~~~

### Hint

Between adjacent observed times the total cost is a straight line. The smallest point reaching the minimum is one of the observations. Check each distinct time.

### Solution

~~~js
function bestForecast(times, late, early) {
  let best = times[0]
  let lowest = Infinity
  for (const forecast of new Set(times)) {
    let cost = 0
    for (const actual of times) {
      const error = actual - forecast
      cost += error > 0 ? late * error : -early * error
    }
    if (cost < lowest || (cost === lowest && forecast < best)) {
      lowest = cost
      best = forecast
    }
  }
  return [best, lowest]
}
~~~

The rule checks both endpoints of any flat minimum and chooses the earlier one. It also handles identical observations, where the only candidate predicts every duration exactly.

The direct search takes up to quadratic time. For a larger sample, sorting allows you to track how many observations fall on either side of the forecast as it moves. In the project, fit the constant only on training data and evaluate its cost independently on the held-out journeys.
