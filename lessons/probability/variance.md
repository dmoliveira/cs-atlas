# Would you choose a consistently slow service or an unpredictable one?

Two servers both report an average response of 40 milliseconds. One delivers every result in 40 ms. The other alternates between 10 and 70 ms. An animation has a 50 ms budget for each request. Before comparing the averages again, look at what the two distributions imply for the experience of a single user.

## Build a measure that notices both sides of the mean

Subtract the mean from each value. The resulting deviations describe how far and in which direction an observation differs from the center. Adding the signed deviations gives zero because the mean balances them exactly. For the second server, −30 and +30 cancel. This cancellation makes the ordinary mean deviation unhelpful as a measure of spread.

One choice is to square the deviations before averaging. For a complete equally weighted population x₁ through xₙ with mean μ, the **variance** is the sum of (xᵢ − μ)² divided by n. The units are squared milliseconds. The **standard deviation** is the square root of variance, returning to milliseconds. For a distribution with unequal probabilities, weight each squared deviation by its probability.

The first server has variance zero. The second has variance (900 + 900)/2 = 900 ms² and standard deviation 30 ms. Squaring gives a large deviation more influence than several small ones. If rare delays are the important part of a workload, inspect the actual fraction exceeding the deadline as well. A spread measure alone cannot recover the whole distribution.

## Choose a denominator that matches the question

When the listed data are the entire population of interest, dividing by n describes their exact variance. When they are an independent sample used to estimate the variance of a larger population, the situation changes. The same sample supplies an estimate of the mean, and the observed values tend to sit closer to their own mean than to an independently chosen center.

An identity explains the adjustment. The sum of squared deviations about the true mean equals the sum about the sample mean plus n times the squared difference between the two means. The cross term vanishes because the sample deviations sum to zero.

~~~text
Σ(xᵢ − μ)² = Σ(xᵢ − x̄)² + n(x̄ − μ)²
~~~

For independent identically distributed observations with variance σ², the expected left side is nσ². The expected final term is n × σ²/n = σ². That leaves (n − 1)σ² for the middle sum in expectation. Dividing by n − 1 gives an unbiased sample variance estimator for n greater than one. Taking its square root does not automatically preserve unbiasedness.

## Measure a complete batch and a sample estimate

Consider four observed task times, 2, 4, 4 and 10 seconds. Their total is 20 seconds and their mean is five. Compute each contribution before choosing the denominator.

| Task | Time | Deviation | Squared deviation |
| --- | --- | --- | --- |
| A | 2 | −3 | 9 |
| B | 4 | −1 | 1 |
| C | 4 | −1 | 1 |
| D | 10 | 5 | 25 |
| Sum | 20 | 0 | 36 |

For this complete four-task batch the variance is 36/4 = 9 seconds squared and the standard deviation is 3 seconds. As an independent sample from a wider process the variance estimate is 36/3 = 12 seconds squared. The last task alone contributes 25 of the 36 squared units. Look at the observations when a single contribution dominates.

## A unit conversion gone wrong

A measurement has a standard deviation of 3 seconds, and the team switches to milliseconds.

1. Every individual deviation is multiplied by 1000.
2. Each squared deviation is therefore multiplied by 1000.
3. The new variance equals 9000 squared milliseconds.

### Feedback

1. A difference of three seconds is a difference of three thousand milliseconds. The same linear conversion applies to all deviations.
2. **First error.** Squaring the scaled difference multiplies its square by 1000² = 1000000.
3. A variance of 9 seconds squared becomes 9000000 milliseconds squared. Its square root is 3000 ms, providing an independent unit check.

## Find equal spread with different deadline risks

Service A returns 20 or 60 ms with equal probability. Service B returns 30 ms with probability 0.8 and 80 ms with probability 0.2. Compute the mean, variance and standard deviation for each. Compare the probability of exceeding a 50 ms deadline and a 70 ms deadline. Which service is preferable if the only objective is to minimize missed deadlines?

### Hint

Use probability weights for both the values and their squared deviations. For each deadline sum only the probabilities of outcomes strictly above the threshold.

### Solution

A has mean 40 ms and deviations −20 and 20, giving variance 400 ms². B has mean 0.8 × 30 + 0.2 × 80 = 40 ms and deviations −10 and 40. Its variance is 0.8 × 100 + 0.2 × 1600 = 400 ms². Both standard deviations are 20 ms.

A misses the 50 ms deadline half the time while B misses it one fifth of the time, so B wins there. At 70 ms, A never misses and B still misses one fifth of the time. A wins at the longer deadline. The first two moments leave the decision unresolved until the threshold is specified.
