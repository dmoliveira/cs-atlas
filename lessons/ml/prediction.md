# What does a prediction of four minutes mean for a journey of zero kilometers?

A bike-share team fits a straight line to trip distance and elapsed time. The line predicts four minutes before the bike has traveled a single meter. One student calls that an obvious error. Another says it must be the time required to unlock the bike. How much can the measurements alone establish about the slope and intercept?

## Write the model in meaningful units

Let x be distance in kilometers and y the observed time in minutes. A linear predictor with one feature uses ŷ = b + wx. The hat marks an estimate. The intercept b has units of minutes, and the slope w has units of minutes per kilometer. Changing distance by Δx changes the prediction by wΔx for every starting value of x.

Use b = 4 and w = 3. At five kilometers the prediction is 19 minutes. If the actual trip took 21 minutes, the **residual** y − ŷ is +2 minutes. A positive residual means the model predicted too little time under this sign convention. A negative residual means it predicted too much. Label the convention because other implementations store prediction minus observation.

The intercept is the value of the fitted line at x = 0. If the observed trips range from two to eight kilometers, zero lies outside the observed range. A fixed unlock delay is one possible explanation. The intercept could also reflect other omitted effects or the approximation of a curved relationship by a straight line. A fitted coefficient alone cannot identify the cause.

## Estimate a slope from a collection of points

With just two distinct distances, the line through both observations has slope equal to the change in time divided by the change in distance. With several noisy observations, a common fit minimizes the sum of squared residuals. When the distances vary, the resulting slope and intercept can be written using centered differences.

~~~text
w = Σ (xᵢ − x̄)(yᵢ − ȳ) / Σ (xᵢ − x̄)²
b = ȳ − w x̄
~~~

The denominator measures how much the feature varies. If all rides have the same distance, it is zero. Many slopes with different intercepts can predict the same mean at that one distance. Extra rides at exactly that distance help estimate the mean there, but cannot determine how the mean changes with distance.

For a fixed slope, choose b so the residuals sum to zero. That centers the line through (x̄, ȳ). After centering, the slope formula is precisely the coefficient that projects the vector of centered times onto the vector of centered distances. The same perpendicular-residual argument used in geometry gives the least-squares fit.

## Fit three rides by hand

Use observed pairs (1 km, 7 min), (2 km, 11 min) and (3 km, 12 min). The mean distance is 2 and the mean time is 10. Work out the products and squares that enter the slope.

| Ride | Centered x | Centered y | Product | Squared x |
| --- | --- | --- | --- | --- |
| 1 | −1 | −3 | 3 | 1 |
| 2 | 0 | 1 | 0 | 0 |
| 3 | 1 | 2 | 2 | 1 |
| Sum | 0 | 0 | 5 | 2 |

The slope is 5/2 = 2.5 and the intercept is 10 − 2.5 × 2 = 5. Predictions are 7.5, 10 and 12.5 minutes. The residuals −0.5, 1 and −0.5 sum to zero. Their dot product with the centered distance vector is also zero. These checks verify the fitted arithmetic on this dataset.

## A claim about human behavior

A report discusses the fitted model from the three rides.

1. The line predicts two and a half additional minutes for a one-kilometer difference in input.
2. This proves that extending any particular student’s route by one kilometer will cause exactly two and a half more minutes of travel.
3. The same guarantee applies to a thirty-kilometer trip.

### Feedback

1. The slope describes the difference between two model outputs. Its units are minutes per kilometer.
2. **First error.** The fit uses observations of different journeys. It provides neither a controlled intervention nor an exact statement about every rider’s speed and stops.
3. Thirty kilometers is far beyond the examples. Validate on relevant journeys before trusting that extrapolation.

## Change units and choose a better origin

Use the fitted line ŷ = 5 + 2.5x with x in kilometers. Rewrite it first for distance m in meters and then for a centered input z = x − 2 in kilometers. Predict a 2500-meter trip with all three representations. Explain how centering changes the interpretation of the intercept and whether it changes any residuals.

### Hint

Replace x by m/1000 or by z + 2 in the original expression. Keep the output units in minutes.

### Solution

With meters the predictor becomes 5 + 0.0025m. With centered kilometers it becomes 5 + 2.5(z + 2) = 10 + 2.5z. At x = 2.5, m = 2500 and z = 0.5, all three predict 11.25 minutes.

The centered intercept now describes a two-kilometer ride, right at the mean observed distance. It has a direct in-range interpretation. The predictions agree point for point, so subtracting them from the same observations leaves every residual unchanged. Changing the coordinates alone cannot improve the fit.
