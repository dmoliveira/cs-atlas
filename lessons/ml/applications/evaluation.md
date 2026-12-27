# Compare a model and baseline on the same unseen route

A journey dataset contains three routes. The model will be used on a route absent from training. A simple baseline predicts the average duration of the training journeys.

~~~text
Route    Distances in km    Times in minutes
  A           1, 2                4, 6
  B           3, 4                8, 10
  C           2, 4               11, 15
~~~

Hold out route C. The four training times sum to 28, so the baseline predicts seven minutes. The training points lie on the line 2 + 2 × distance. The line predicts six and ten minutes for C.

The baseline misses by four and eight minutes, giving a mean absolute error of six. The line misses by five minutes on both journeys, giving a mean absolute error of five. It improves the average by one minute while consistently underestimating this route.

The same split matters. Comparing the line on route C with the baseline on the easier training routes would mix the effect of the model with the difficulty of the examples. Use identical test observations and compute the baseline using training data alone.

Plot the residuals against stop count. If C has more stops than the other routes, the persistent five-minute gap is worth investigating. The route labels alone cannot prove the cause.

### Predict

Suppose a third journey on route C has distance three kilometers and takes 13 minutes. What is the line’s mean absolute error across all three held-out journeys?

### Hint

The model predicts eight minutes for the new journey. Add that miss to the two original misses.

### Answer

**5**. Each held-out journey has an absolute error of five minutes.

## Decide what one vote represents

Repeat the experiment with each route held out in turn. Now suppose the errors are one minute on each of two journeys from A, two minutes on each of three journeys from B and six minutes on each of five journeys from C.

Giving each journey equal weight produces (2 × 1 + 3 × 2 + 5 × 6)/10 = 3.8 minutes. Giving each route equal weight produces (1 + 2 + 6)/3 = 3 minutes.

The first number estimates the error for a journey drawn from the sample’s traffic mix. The second gives a small route the same influence as a large one. Use the second when the deployment question treats a newly added route as the unit of interest.

Keep the separate route scores visible. A single average can conceal serious underestimation on a particular route, even when it represents the chosen population accurately.

### Predict

If route C contributes ten journeys instead of five, all with error six minutes, what is the average that weights the three routes equally?

### Hint

The mean error within each route stays at one, two and six.

### Answer

**3**. Each route still contributes one third of the overall average.

## Evaluate a baseline and a line on one held-out group

Write `scoreRoute(rows, held, b, w)` for rows [route, distance, minutes] and a route label held. At least one training row and one held-out row exist. The supplied line b + w × distance has already been fitted without the held route. Return [training mean, baseline test MAE, line test MAE] in minutes.

### Starter

~~~js
function scoreRoute(rows, held, b, w) {
  const mean = rows.reduce((sum, row) => sum + row[2], 0) / rows.length
  return [mean, 0, 0]
}
~~~

### Test cases

~~~json
[
  [[[["A",1,4],["A",2,6],["B",3,8],["B",4,10],["C",2,11],["C",4,15]],"C",2,2],[7,6,5]],
  [[[["A",1,4],["B",2,8]],"A",2,2],[8,4,0]],
  [[[["N",0,10],["E",1,8],["N",2,6]],"E",7,1],[8,0,0]],
  [[[["A",1,3],["B",2,2],["A",3,9]],"A",0,3],[2,4,0]],
  [[[["X",1,6],["X",3,8],["Y",2,5]],"Y",4,1],[7,2,1]]
]
~~~

### Hint

Build the training mean first. Then use the same held-out rows for both absolute error sums.

### Solution

~~~js
function scoreRoute(rows, held, b, w) {
  const train = rows.filter(row => row[0] !== held)
  const test = rows.filter(row => row[0] === held)
  const mean = train.reduce((sum, row) => sum + row[2], 0) / train.length
  let baseline = 0
  let line = 0
  for (const [, km, minutes] of test) {
    baseline += Math.abs(minutes - mean)
    line += Math.abs(minutes - (b + w * km))
  }
  return [mean, baseline / test.length, line / test.length]
}
~~~

The split is based on the route label, so rows from the same route can appear anywhere in the input. The two errors have the same denominator and test population. Changing any held-out duration changes the scores but leaves the training mean fixed.

In the project, also record which rows were used to fit the supplied coefficients. The scoring function cannot detect whether an upstream training step used the test data.
