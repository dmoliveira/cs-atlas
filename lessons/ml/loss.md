# Which model should pay more for a single large miss?

Two trip-time predictors are tested on the same five rides. One is usually almost exact and occasionally misses by ten minutes. The other misses by three minutes on every ride. A commuter planning a transfer and an engineer estimating total correction effort might prefer different models. How does a loss function turn that preference into a calculation?

## Describe what one error costs

Let e = y − ŷ be the observed time minus the prediction. A signed average can be useful for detecting systematic underprediction, yet a positive and a negative miss can cancel. A **loss** assigns a cost to each outcome. The mean over the evaluated examples then summarizes that cost on the chosen data.

Mean absolute error, MAE, averages the magnitudes of the residuals. A ten-minute error contributes twice as much as a five-minute error. Mean squared error, MSE, averages the squares. The ten-minute error contributes four times as much as a five-minute error. Taking the square root of MSE gives RMSE in minutes while preserving the ranking of models evaluated by MSE on the same set.

~~~js
function errors(actual, predicted) {
  if (!actual.length || actual.length !== predicted.length) {
    throw new Error('Expected matching nonempty samples')
  }
  const e = actual.map((y, i) => y - predicted[i])
  const mean = xs => xs.reduce((s, x) => s + x, 0) / xs.length
  const mse = mean(e.map(x => x * x))
  return { bias: mean(e), mae: mean(e.map(Math.abs)),
           mse, rmse: Math.sqrt(mse) }
}
~~~

~~~try
// Construct predictions with zero average signed error but a positive absolute error. Which measure reacts most to a single large miss?
console.log(errors([5, 5, 5], [3, 5, 7]))
console.log(errors([5, 5, 5], [5, 5, 11]))
~~~

Assume finite numeric values in corresponding positions. In a real evaluation, match predictions and observations by trip identifier first. A perfect set of predictions paired with the wrong rides can produce a large apparent error.

## Derive the best constant for two losses

Suppose a system must give the same estimate c for every trip. The squared error sum can be decomposed into the squared deviations from the sample mean plus n(c − ȳ)². The mixed term vanishes because the deviations from the mean sum to zero. The second term is minimized at c = ȳ. The mean is therefore the best constant under squared loss.

For absolute loss, moving c slightly to the right increases the distance to every observation on its left and decreases the distance to every observation on its right. If more than half the observations lie to the right, that move decreases the total. The balance occurs at a median. With an even number of distinct middle observations, every point between them minimizes the absolute sum.

The two rules respond differently to an extreme delay. Raising a single largest observation by an hour can shift the mean substantially while leaving the central observation fixed. Choosing a loss affects the fitted model itself as well as how you evaluate it.

## Compare two five-ride forecasts

Model A has residuals [0, 0, 0, 0, 10] minutes. Model B has [3, −3, 3, −3, 3]. Calculate each quantity using all five rides. Decide which model wins under each cost before comparing their signed means.

| Quantity | A | B |
| --- | --- | --- |
| Absolute sum | 10 | 15 |
| Squared sum | 100 | 45 |
| MAE | 2 min | 3 min |
| MSE | 20 min² | 9 min² |
| RMSE | About 4.47 min | 3 min |
| Mean signed residual | 2 min | 0.6 min |

A has the lower average absolute miss. B has the lower squared loss and a smaller largest miss. The signed means indicate overall direction and cannot describe how often either model crossed a particular deadline. Retain individual errors when an application needs a decision-specific metric.

## A square root taken in the wrong place

An analyst wants RMSE for errors 0 and 6 minutes.

1. The order of averaging and taking a square root is interchangeable for nonnegative squares.
2. The two squared errors are 0 and 36 square minutes.
3. Taking the roots separately and averaging gives an RMSE of three minutes.

### Feedback

1. **First error.** The square root is nonlinear. For 0 and 36, the square root of the average is √18, while the average of their roots is 3.
2. Both squares and their units are right. Their mean is 18 square minutes.
3. That calculation gives mean absolute error. RMSE is √18 minutes, about 4.24 minutes. If both magnitudes had been 3, these two measures would have agreed.

## Choose a forecast when late arrivals cost more

A service must give one constant estimate for observed times [4, 6, 7, 8, 30]. Charge three credits for each minute the estimate is too short and one credit for each minute it is too long. Compare estimates 7, 8 and 11. Show which value minimizes the total over all real estimates, using the effect of a small move to the right.

### Hint

Between observations, add one unit of cost per point below the estimate and subtract three per point above it for every minute you move right. Look for the change of sign.

### Solution

At 7 the overestimates cost 3 + 1 = 4 and the underestimates cost 3 × (1 + 23) = 72, totaling 76. At 8 the cost is 4 + 2 + 1 + 3 × 22 = 73. At 11 it is 7 + 5 + 4 + 3 + 3 × 19 = 76.

Between 7 and 8 the total changes at rate 3 − 3 × 2 = −3 per minute. Between 8 and 30 the rate is 4 − 3 = 1. Each crossed observation increases the slope by four, so the minimum occurs at 8. The asymmetric policy differs from both the median seven and the mean eleven.
