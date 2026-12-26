# Why can a bigger learning rate make a model move farther from the answer?

A model has one adjustable weight and a loss curve shaped like a bowl. An optimizer starts at zero, jumps to six, returns to zero and keeps repeating. Another run with the same starting weight approaches three smoothly. How can the very same derivative tell both runs which direction to go and still produce such different results?

## Derive a step from the local slope

For a differentiable loss L(w), the first-order approximation near the current weight is L(w + Δ) ≈ L(w) + L′(w)Δ. When the derivative is positive, a small negative change tends to reduce the loss. When it is negative, a small positive change tends to help. Choose Δ = −ηL′(w) for a positive learning rate η. The predicted first-order change is −η[L′(w)]².

The approximation explains the direction, but it ignores curvature over a long step. Consider L(w) = (w − 3)². Its derivative is 2(w − 3). Starting at zero, the gradient is −6. A rate of 0.25 moves the weight to 1.5. A rate of one moves it all the way to six, where the loss is just as large as before.

~~~js
function train(initial, rate, steps) {
  let w = initial
  const history = [w]
  for (let t = 0; t < steps; t++) {
    const grad = 2 * (w - 3)
    w -= rate * grad
    history.push(w)
  }
  return history
}
~~~

~~~try
// Try rates of 0.5, 0.75, 1 and 1.1 from the same starting value. Which traces cross the optimum while still moving closer?
console.log(train(0, 0.75, 6))
~~~

Recording the initial weight before the first update makes it possible to compare each step to the loss it started from. Plot both the weights and the losses. Opposite-side oscillation can be invisible in a loss plot.

## Prove the exact stability interval for this bowl

Define the signed distance from the optimum as e = w − 3. Substitute the derivative into the update and subtract three from both sides. The next error becomes e′ = (1 − 2η)e. The loss is e², so each step multiplies the loss by (1 − 2η)².

For convergence from every nonoptimal start, the magnitude of 1 − 2η must be less than one. Solving −1 < 1 − 2η < 1 gives 0 < η < 1. Below 0.5 the error keeps its sign and shrinks. At 0.5 a single step reaches the optimum in exact arithmetic. Between 0.5 and one, the sign alternates while the magnitude shrinks.

At one the sign flips without shrinkage. Above one the magnitude grows. These limits come from the curvature of this particular loss. Multiplying the loss by ten leaves its minimizer unchanged but multiplies each derivative by ten, reducing the corresponding stable learning rates. A rate without the scale of the objective is hard to interpret.

## Follow an oscillating but convergent run

Start at w = 1 and use η = 0.75. For each row calculate the gradient at the current weight and the loss before applying the update. Predict the next row from the factor −0.5.

| Step | Weight | Gradient | Loss | Next weight |
| --- | --- | --- | --- | --- |
| 0 | 1 | −4 | 4 | 4 |
| 1 | 4 | 2 | 1 | 2.5 |
| 2 | 2.5 | −1 | 0.25 | 3.25 |
| 3 | 3.25 | 0.5 | 0.0625 | 2.875 |
| 4 | 2.875 | −0.25 | 0.015625 | 3.0625 |

The weight crosses the optimum at every step. The loss decreases by a factor of four each time. Crossing the minimum is therefore compatible with convergence. For this quadratic, a better diagnostic than observing sign changes is to compare successive error magnitudes.

## A reversed update

A developer starts at w = 5 with rate 0.25 and loss (w − 3)².

1. The derivative at the current point is 4.
2. Add 0.25 × 4 to the current weight because the derivative gives the direction of improvement.
3. The next weight is 6 and the loss should be smaller.

### Feedback

1. Differentiating gives 2(w − 3), which is four at five. The positive derivative describes an uphill direction.
2. **First error.** Descent subtracts the scaled derivative. The new weight is 5 − 1 = 4.
3. Weight six has loss nine, larger than the original four. Weight four has loss one, providing a direct numerical check.

## Train a slope from two observations

A model predicts wx with no intercept. The data are (1, 2) and (2, 4). Use the mean squared loss over both cases. Derive the derivative and the range of constant positive learning rates that converge from any starting weight in exact arithmetic. Starting at zero with rate 0.1, compute the first two weights and losses after the updates.

### Hint

Factor (w − 2)² out of the two squared residuals before differentiating. Then write the next signed error as a multiple of the old one.

### Solution

The loss is [(w − 2)² + (2w − 4)²]/2 = 2.5(w − 2)². Its derivative is 5(w − 2). The updated error equals (1 − 5η)(w − 2), so convergence requires −1 < 1 − 5η < 1, or 0 < η < 0.4.

At zero the derivative is −10 and the first update gives w = 1, with loss 2.5. The next derivative is −5, giving w = 1.5 and loss 0.625. The error halves each time, just as the factor 1 − 5 × 0.1 predicts.
