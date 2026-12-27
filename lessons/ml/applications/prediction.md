# Explain why the same distance can take twice as long

A transit model predicts minutes from distance. The training table below uses kilometers and counts intermediate stops. The three journeys are deliberately simple so you can recover a model by hand.

~~~text
Journey    Distance    Stops    Minutes
   A          2          1         9
   B          2          3        13
   C          5          1        18
~~~

A and B have the same distance. Two additional stops cost four minutes, suggesting two minutes per stop. A and C have the same stop count. Three additional kilometers cost nine minutes, suggesting three minutes per kilometer.

Start with the model time = b + 3 × distance + 2 × stops. Substituting journey A gives 9 = b + 6 + 2. The intercept b is one minute. It represents the fixed part of the model, such as preparation at departure.

Predict a new journey of four kilometers with two stops. The calculation is 1 + 12 + 4 = 17 minutes. The prediction combines two changes relative to A, adding six minutes for distance and two for the extra stop.

Three observations can determine the three coefficients here because the comparisons vary one feature at a time. A perfect fit to these observations leaves open how well the rule predicts new journeys. The course project uses held-out routes to investigate that question.

### Predict

The four-kilometer journey with two stops actually took 20 minutes. Enter the prediction and the residual in minutes, using observed minus predicted.

### Hint

Compute the fixed time and both feature contributions before subtracting from the observation.

### Answer

**17, 3**. The model predicts seventeen minutes and underestimates the actual time by three.

## Separate two effects that move together

Suppose every training journey has exactly one intermediate stop per kilometer. The data now lie on the line stops = distance. In the model, the two contributions combine into (3 + 2) × distance.

A different model with four minutes per kilometer and one minute per stop gives the same predictions on every such training journey. Even hundreds of additional examples on the same line would leave the two slopes ambiguous.

Now consider two kilometers with four stops. The original model gives 1 + 6 + 8 = 15 minutes. The alternative gives 1 + 8 + 4 = 13 minutes. The new point separates the predictions because the stop count differs from the distance.

When designing synthetic data, vary the number of stops at a fixed distance. Then vary distance while holding stops fixed. This helps identify distinct effects in the model. Real travel times can still depend on unmeasured factors such as traffic.

### Predict

For a five-kilometer journey with two stops, enter the original model’s prediction followed by the alternative model’s prediction.

### Hint

Both models include one fixed minute. Use the first pair of slopes 3 and 2, then the second pair 4 and 1.

### Answer

**20, 23**. The first calculation is 1 + 15 + 4. The second is 1 + 20 + 2.

## Recover coefficients from three controlled journeys

Implement `fitTrip(base, farther, extra)`. Each input is [kilometers, stops, minutes]. The farther journey differs from base by a positive increase in distance, at the same stop count. The extra journey has the base distance and more stops. Return [fixed minutes, minutes per kilometer, minutes per stop] under an exact linear model.

### Starter

~~~js
function fitTrip(base, farther, extra) {
  return [base[2], 0, 0]
}
~~~

### Test cases

~~~json
[
  [[[2,1,9],[5,1,18],[2,3,13]],[1,3,2]],
  [[[0,0,4],[2,0,9],[0,2,5]],[4,2.5,0.5]],
  [[[2,2,12],[6,2,20],[2,5,21]],[2,2,3]],
  [[[7,3,10],[8,3,10],[7,5,14]],[4,0,2]],
  [[[1,1,7],[3,1,11],[1,2,7]],[5,2,0]]
]
~~~

### Hint

Subtract the base time from each changed time and divide by the corresponding feature change. Remove both feature contributions from the base time to find the intercept.

### Solution

~~~js
function fitTrip(base, farther, extra) {
  const [distance, stops, time] = base
  const perKm = (farther[2] - time) / (farther[0] - distance)
  const perStop = (extra[2] - time) / (extra[1] - stops)
  const fixed = time - perKm * distance - perStop * stops
  return [fixed, perKm, perStop]
}
~~~

The controlled comparisons make the denominators positive and cancel the intercept and the unchanged feature. The recovered model reproduces all three training times. A zero slope is valid when changing the corresponding feature has no effect in the data.

For the project, use these coefficients as a hand-calculated reference for a small synthetic dataset. Then add random variation and compare the three-point estimate with a fit using all training journeys.

## Measure how a timing error changes a fitted slope

A transit analyst records a base trip of two kilometers with one stop in twelve minutes. A trip with two additional stops takes eighteen minutes. The analyst uses a third trip at a greater distance to estimate the travel time per kilometer.

The underlying model has three fixed minutes, three minutes per kilometer and three per stop. In each trial, the timer on the longer trip accidentally includes two minutes of waiting before departure. The other two observations are accurate.

A difference in time divided by a difference in distance estimates the slope. The extra two minutes therefore add 2 divided by the distance increase to the fitted slope. The intercept shifts to keep the prediction for the base trip exact.

A negative fitted intercept is a clue to investigate the measurements. With only three observations, the model can reproduce all three reported times even when one measurement is wrong.

### Inputs

~~~json
[
  ["One extra kilometer",[[2,1,12],[3,1,17],[2,3,18]]],
  ["Two extra kilometers",[[2,1,12],[4,1,20],[2,3,18]]],
  ["Four extra kilometers",[[2,1,12],[6,1,26],[2,3,18]]],
  ["Eight extra kilometers",[[2,1,12],[10,1,38],[2,3,18]]]
]
~~~

### Predict

Using the first trial’s fitted coefficients, how many minutes too high is the prediction for a trip of eight kilometers with one stop?

### Hint

Compare the fitted and true times. Both lines agree at two kilometers, so the error grows only over the next six.

### Answer

**12**. The fitted slope exceeds the true slope by two minutes per kilometer. Six additional kilometers give an error of twelve minutes. The predictions are 42 and 30 minutes.

### Observations

~~~json
[
  [[-1,5,3],"The timing error adds two minutes per kilometer. The intercept falls below zero to compensate."],
  [[1,4,3],"The slope error falls to one minute per kilometer. The stop coefficient stays at three."],
  [[2,3.5,3],"The same two-minute error now changes the slope by half a minute per kilometer."],
  [[2.5,3.25,3],"The largest distance contrast brings both the slope and the intercept closest to their true values."]
]
~~~

### Transfer

The analyst can choose one more accurately timed journey. Should it have two kilometers and five stops or ten kilometers and one stop? Use the first trial to show which observation would reveal the timing problem.

### Worked solution

At two kilometers and five stops, both models predict 24 minutes. Changing only stops leaves the distance error hidden. At ten kilometers and one stop, the fitted model predicts −1 + 50 + 3 = 52 minutes. The accurate time is 3 + 30 + 3 = 36. The longer trip separates the two explanations by sixteen minutes.
