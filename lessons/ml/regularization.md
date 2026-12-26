# Why would a model deliberately accept a larger training error?

A sensor has two features that report nearly the same quantity. A fitted linear model assigns one a weight of 80 and the other a weight of −79.9. On the training data the two large contributions mostly cancel. A slight calibration change in one sensor now causes a large shift in the output. How could a training objective express a preference for a less sensitive solution?

## Add a price for large slopes

Let a predictor use an intercept b and slopes w₁ through wₚ. A squared-coefficient penalty adds λ times the sum of squared slopes to the training loss. In the convention here the training loss is the mean squared error and the intercept is unpenalized. Specify that convention because using the sum of errors or including a factor of one half changes the numerical interpretation of λ.

~~~text
J(b, w) = mean((yᵢ − ŷᵢ)²) + λ Σ wⱼ²
~~~

At λ = 0 the training fit alone determines the choice. A positive λ makes a large coefficient more costly. For two exactly identical features, predictions depend only on the sum of their two slopes. Among all pairs summing to a fixed s, the smallest squared penalty occurs when both equal s/2. To see this, write the pair as s/2 + d and s/2 − d. Their squared sum is s²/2 + 2d².

This preference can reduce sensitivity to accidental training variation. It can also suppress a genuine large effect. The penalty is a design choice whose effect on unseen data must be checked. A lower penalized training objective does not guarantee a lower error for future devices.

## Inspect the units before choosing a penalty

A trip model uses distance in kilometers with a slope of three minutes per kilometer. Rewriting the input in meters changes the slope to 0.003 while preserving every prediction. Its squared contribution to the penalty falls from nine to 0.000009. The data have not become simpler because a measurement unit changed.

To give features comparable scales, a common approach subtracts each training mean and divides by its training standard deviation. Apply those stored transformations to validation, test and future inputs. Decide how to handle a feature that is constant in training, since dividing by zero is undefined. Keep the intercept separate so it can express the baseline level.

For each slope, differentiating the added penalty contributes 2λwⱼ to the gradient. A gradient step therefore includes a term pulling weights toward zero. When the data gradient pulls in the opposite direction the optimum balances both forces. Squared penalties usually shrink coefficients continuously. They do not inherently require unimportant coefficients to become exactly zero.

## Compare two candidate fits

Two models have already been fitted on the same standardized training features. A has training MSE 1.0 and slopes (3, 4). B has training MSE 1.6 and slopes (1, 2). Calculate the objective at several penalty weights. For this comparison hold the candidate slopes fixed.

| Weight λ | A penalty | B penalty | A objective | B objective |
| --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 1.0 | 1.6 |
| 0.01 | 0.25 | 0.05 | 1.25 | 1.65 |
| 0.03 | 0.75 | 0.15 | 1.75 | 1.75 |
| 0.10 | 2.50 | 0.50 | 3.50 | 2.10 |

The tie occurs where 1 + 25λ = 1.6 + 5λ, so λ = 0.03. If you actually refit the model for every λ, the slopes themselves will usually change. Compare those refitted candidates on the same unpenalized validation metric that describes the deployment goal.

## A misleading model selection table

A team trains one model at λ = 0 and one at λ = 1. It compares the two reported training objectives including each model’s own penalty.

1. The lower objective across these different penalty settings identifies the best generalizing model.
2. A zero penalty that gives the smallest training objective should therefore always be selected.
3. Validation data can be skipped.

### Feedback

1. **First error.** Different λ values define different objectives. Training fit also measures performance on data used to choose the coefficients. Evaluate all candidates with one common validation criterion.
2. The unpenalized fit often has the smallest training error precisely because it faces no coefficient cost. That does not establish its unseen error.
3. Validation supplies evidence about the tradeoff between fit and sensitivity. Preserve a separate test set for the selected approach.

## Solve a one-weight shrinkage problem

Suppose a centered one-feature problem has training MSE (w − 4)² + 1. Add λw² with λ ≥ 0. Derive the minimizing weight and compute it for λ = 0, 1 and 3. A separate validation loss equals (w − 2.5)² + 2. Which of these three settings wins on validation? Does the best training fit agree?

### Hint

Differentiate the entire training objective with respect to w. Set that derivative to zero, then substitute the resulting weights into the separate validation expression.

### Solution

The derivative is 2(w − 4) + 2λw. Setting it to zero gives w = 4/(1 + λ). The second derivative is 2(1 + λ), positive for all allowed λ, so the stationary point is the unique minimum.

The three fitted weights are 4, 2 and 1. Their validation losses are 4.25, 2.25 and 4.25. Among these candidates λ = 1 wins. Their unpenalized training errors are 1, 5 and 10, so the best training fit occurs at λ = 0. The disagreement illustrates why the selection stage needs its own observations.
