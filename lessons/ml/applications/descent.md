# Take a gradient step with two adjustable quantities

Fit a line to two journeys. The first travels one kilometer in four minutes. The second travels three kilometers in eight minutes. The model predicts b + wx minutes, where x is distance, b is an intercept and w is a slope.

Start at b = 1 and w = 1. The predictions are two and four minutes. For this calculation define e as prediction minus observation. The errors are −2 and −4.

Use half the mean squared error as the objective. Its initial value is (4 + 16)/4 = 5. Differentiating each squared error cancels the factor of one half. The derivative for b is the mean of the errors, and the derivative for w is the mean of each error multiplied by its distance.

~~~text
Journey     x     e     e × x
   1        1    −2      −2
   2        3    −4     −12
Mean             −3      −7
~~~

With learning rate 0.1, subtract one tenth of each derivative from its corresponding parameter. The new intercept is 1.3 and the slope is 1.7. Compute both derivatives from the same original model.

The next predictions are 3 and 6.4. Their errors are −1 and −1.6, so the new objective is (1 + 2.56)/4 = 0.89. Recalculating the loss gives a direct check on the update.

### Predict

At b = 1.3 and w = 1.7, enter the gradient for b and then the gradient for w.

### Hint

Use errors −1 and −1.6. The second gradient also multiplies each error by the corresponding distance.

### Answer

**-1.3, -2.9**. The mean error is −2.6/2. The mean distance-weighted error is (−1 − 4.8)/2.

## Keep one feature from dominating the update

Change the distance unit from kilometers to meters. The same initial line becomes b = 1 and w = 0.001. Its predictions and errors are identical to those of the initial model.

The slope gradient now averages −2000 and −12000, giving −7000. Applying the old rate of 0.1 would increase the slope by 700 minutes per meter. The next model would produce enormous travel times.

The slope is now expressed per meter, so a small numerical change has a much larger effect. Rescaling the input or choosing a different learning rate for this coefficient can make training manageable.

For this particular model, divide the original slope learning rate by a million. The gradient grows by a factor of a thousand and the numerical slope change needs to shrink by a factor of a thousand. The intercept can still use the original rate because the errors themselves have not changed.

### Predict

With a slope learning rate of 0.0000001 and a gradient of −7000, what is the updated slope in minutes per meter from an initial 0.001?

### Hint

Subtract the product of the rate and the gradient. The negative gradient increases the slope.

### Answer

**0.0017**. The change is +0.0007 minutes per meter, giving the same physical slope as 1.7 minutes per kilometer.

## Compute a simultaneous update on a batch

Implement `update(rows, b, w, rate)`. Each row is [distance, minutes]. The batch is nonempty. Return [new intercept, new slope] after one gradient step on half the mean squared error. Use the same learning rate for both parameters and compute both gradients before changing either.

### Starter

~~~js
function update(rows, b, w, rate) {
  return [b, w]
}
~~~

### Test cases

~~~json
[
  [[[[1,4],[3,8]],1,1,0.1],[1.3,1.7]],
  [[[[1,4],[3,8]],1.3,1.7,0.1],[1.43,1.99]],
  [[[[1,4],[3,8]],2,2,0.5],[2,2]],
  [[[[0,5],[0,7]],0,2,0.5],[3,2]],
  [[[[2,1]],1,1,0.25],[0.5,0]],
  [[[[1,4],[1,4]],1,1,0.1],[1.2,1.2]]
]
~~~

### Hint

Accumulate prediction minus observation and the same difference multiplied by distance. Average the two totals separately.

### Solution

~~~js
function update(rows, b, w, rate) {
  let intercept = 0
  let slope = 0
  for (const [x, y] of rows) {
    const error = b + w * x - y
    intercept += error
    slope += error * x
  }
  return [
    b - rate * intercept / rows.length,
    w - rate * slope / rows.length
  ]
}
~~~

A single pass over the batch produces both derivatives. Repeating every observation the same number of times leaves the update unchanged because each total and the batch size grow by the same factor.

For the journey project, save the parameters and training objective after each step. A falling objective checks the optimizer on those rows. Use a separate set of routes to decide whether the predictions transfer.

## Find a learning rate that overshoots the target

A planning model predicts b + wx minutes. Two training journeys take two minutes at distance zero and six minutes at distance two. Start each trial with b and w both zero. The initial half mean squared error is (4 + 36)/4 = 10.

The first batch has prediction errors −2 and −6. Their mean is −4, and the mean of the errors multiplied by distance is −6. A step with learning rate r therefore moves to b = 4r and w = 6r.

The returned pair contains parameters. To see whether the step helps, substitute those parameters into the prediction rule. The new predictions are 4r and 16r. Compare each with its target and divide the sum of squared errors by four.

Every run starts at the same point. This isolates the effect of step size from the effect of having taken more steps.

### Inputs

~~~json
[
  ["One eighth",[[[0,2],[2,6]],0,0,0.125]],
  ["One quarter",[[[0,2],[2,6]],0,0,0.25]],
  ["One half",[[[0,2],[2,6]],0,0,0.5]],
  ["One full step",[[[0,2],[2,6]],0,0,1]]
]
~~~

### Predict

At a learning rate of 0.375, what is the objective immediately after the first step?

### Hint

The new predictions are 4 × 0.375 and 16 × 0.375. Only one of those misses its target.

### Answer

**0.0625**. The predictions are 1.5 and six. The squared errors sum to 0.25, which gives 0.25/4 = 0.0625.

### Observations

~~~json
[
  [[0.5,0.75],"Predictions of 0.5 and 2 leave errors of −1.5 and −4. The objective falls to 4.5625."],
  [[1,1.5],"Predictions of one and four leave errors of −1 and −2. The objective falls to 1.25."],
  [[2,3],"The first prediction is exact and the second overshoots by two. The objective is one."],
  [[4,6],"The predictions jump to four and sixteen. The objective rises to 26, above the initial ten."]
]
~~~

### Transfer

Start from the third trial’s output and take a second step at rate 0.5. Compute both gradients, the new parameters and the loss. Does this second step undo the initial improvement?

### Worked solution

The errors are zero and two, so the intercept gradient is one and the slope gradient is two. Subtracting half of each gives b = 1.5 and w = 2. The predictions become 1.5 and 5.5. Both errors are −0.5, so the loss falls from one to 0.125. The second step improves the fit further.
