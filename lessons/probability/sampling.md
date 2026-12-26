# Why did repeating the benchmark a hundred times give the wrong answer more precisely?

A lab wants to estimate the average response time experienced by students over a full day. An engineer runs a hundred probes between 2 and 3 am, when the service is nearly idle. The results cluster tightly around 40 milliseconds. The afternoon class sees delays closer to 120. Which uncertainty shrank with repetition, and which problem remained untouched?

## State what one observation represents

A **population** describes the units about which you want to make a claim. The mean response time per request over a day weights busy hours heavily because more requests occur then. The mean of twenty-four hourly averages gives every hour equal weight. Both are well-defined quantities. They answer different questions even if every recorded response time is correct.

A sample is a collection of selected units. Specify the selection mechanism before interpreting the summary. Choosing requests uniformly from a complete daily log targets a typical request in that log. Probing a quiet hour repeatedly targets the quiet period. The difference between the expected estimate and the target quantity is called bias.

Suppose a day consists of 20 percent quiet-period requests averaging 40 ms and 80 percent busy-period requests averaging 120 ms. The request-weighted mean is 0.2 × 40 + 0.8 × 120 = 104 ms. A quiet-only estimate centered at 40 ms is biased downward by 64 ms for that target. More precise measurement of the quiet hour leaves the sampling choice unchanged.

## Derive the square-root rule

Now assume n independent observations from the same distribution with mean μ and finite variance σ². The sample mean is the sum divided by n. Adding independent observations adds their variances. Scaling a random variable by a factor scales its variance by the square of that factor.

~~~text
Variance of sum  = nσ²
Variance of mean = nσ² / n² = σ² / n
Standard error   = σ / √n
~~~

The **standard error** is the standard deviation of the estimate over repeated samples of the same design. It differs from the spread of individual observations. Halving this source of uncertainty requires four times as many independent observations. If σ is unknown, it is often estimated from the sample, bringing additional uncertainty.

Repeated measurements can share a cache, a network queue or a burst of background work. Positive dependence adds covariance terms to the variance of the sum. Treating all such readings as independent may understate the uncertainty. Spread measurements across runs, devices or time periods that reflect the intended population. With a finite population sampled without replacement, a finite-population adjustment may also be relevant.

## Budget observations for a target precision

A controlled experiment has independent observation times with population standard deviation 24 ms. Find the standard error for several sample sizes. Assume the response distribution is stable across the trials.

| Observations | Square root | Standard error | Change from first |
| --- | --- | --- | --- |
| 9 | 3 | 8 ms | Baseline |
| 36 | 6 | 4 ms | Half |
| 81 | 9 | 8/3 ms | One third |
| 144 | 12 | 2 ms | One quarter |
| 576 | 24 | 1 ms | One eighth |

A target standard error of at most 3 ms requires √n ≥ 8, or n ≥ 64. This is a statement about the distribution of an estimator across many trials. It does not promise that a particular observed mean is within three milliseconds of the target.

## Repetition mistaken for independence

A researcher collects ten independent response times, then copies each measured value into a spreadsheet ten times.

1. The sheet now contains one hundred entries.
2. The new average equals the old average for every possible set of measurements.
3. Because there are now one hundred rows, the standard error has fallen from σ/√10 to σ/10.

### Feedback

1. Ten measured values appear in ten rows each. Count entries separately from independent observations.
2. Each measurement contributes ten times to the numerator while the denominator increases by the same factor. The mean stays identical.
3. **First error.** Identical averages in every possible sample have identical sampling distributions. Ten copies of one measurement move together. You need more independent observations to justify the smaller standard error.

## Combine two sampling periods deliberately

Quiet hours account for 20 percent of daily requests and busy hours for 80 percent. You independently sample 25 requests within each period. Their sample means are 44 and 116 ms. Assume known within-period standard deviations of 10 and 30 ms, independent observations and fixed population weights. Estimate the request-weighted mean and its standard error. What estimate would simply pooling all fifty readings produce?

### Hint

The estimate is a weighted sum of two independent sample means. Compute each mean’s variance first, then multiply by the square of its population weight.

### Solution

The weighted estimate is 0.2 × 44 + 0.8 × 116 = 101.6 ms. The two sample means have variances 10²/25 = 4 and 30²/25 = 36 in squared milliseconds. Independence gives combined variance 0.2² × 4 + 0.8² × 36 = 0.16 + 23.04 = 23.2. Taking the square root gives about 4.82 ms.

Equal-sized samples pooled directly would give (44 + 116)/2 = 80 ms. The sampling plan deliberately overrepresented quiet hours, so the population weights must be restored for a per-request estimate.
