# Why does a service average two milliseconds when no request takes two?

A cache returns a hit in one millisecond. A miss takes eleven. A timing report gives a mean of two milliseconds, and a student suspects that a third path is missing from the traces. What does a mean represent when it lies between all the outcomes a single request can have?

## Build a weighted sum from repeated work

Let X be the elapsed time for one request in milliseconds. Suppose the probability of a hit is 0.9 and the probability of a miss is 0.1. Imagine a batch with exactly ninety hits and ten misses. The total time for sequential work would be 90 × 1 + 10 × 11 = 200 ms. Dividing by a hundred produces two milliseconds per request.

A real batch may contain more or fewer misses. The **expected value** replaces the observed fractions with the probabilities in the model. For finitely many possible values, multiply each value by its probability and add the products. The result has the same units as the quantity measured.

~~~text
E[X] = 1 × 0.9 + 11 × 0.1 = 2 ms
~~~

There is another way to account for the same cost. Every request spends one millisecond reaching the cache. A miss adds ten more. Define an indicator I that equals one on a miss and zero on a hit. Then X = 1 + 10I and E[I] = 0.1. Writing the cost this way separates the unavoidable work from the penalty you can try to reduce.

## Add expectations without assuming independence

Suppose a page requires five cache lookups. If you sum their processing times, the expected total is the sum of their individual expectations. With the same two-millisecond mean for each, the expected work is ten milliseconds. **Linearity of expectation** holds even if the results are correlated.

To see why, imagine a table with one row per possible combined outcome and one column per lookup. Multiply each row by its probability. Adding across the row and then down the table gives the same sum as adding down each column and then across. The second order is exactly the sum of the separate expectations.

Correlation still matters for how often an entire batch is slow. If all five lookups either hit together or miss together, the total is five or fifty-five milliseconds. Independent hits would produce several intermediate totals. If lookups execute in parallel, page latency may depend on their maximum rather than their sum. Define the quantity of interest before adding anything.

## Decide whether a second cache is worthwhile

A new design spends 0.5 ms checking a small local cache. It hits 60 percent of the time. On a local miss the system spends another 2 ms checking a shared cache. Of those remaining requests, 75 percent hit there. A shared miss adds 12 ms to fetch the data. Find the total mean.

| Outcome | Probability | Time | Contribution |
| --- | --- | --- | --- |
| Local hit | 0.60 | 0.5 ms | 0.30 ms |
| Shared hit | 0.40 × 0.75 | 2.5 ms | 0.75 ms |
| Both miss | 0.40 × 0.25 | 14.5 ms | 1.45 ms |
| All paths | 1 | Varies | 2.50 ms |

Check by counting visits to each stage. Everyone pays 0.5, forty percent pay another 2 and ten percent pay another 12. The total is 0.5 + 0.8 + 1.2 = 2.5 ms. A large local hit fraction can coexist with a higher mean than the original two-millisecond design.

## A probability counted twice

A student estimates how many requests reach the final fetch in a batch of 1000 using the two-cache design.

1. The shared cache misses on one quarter of the requests that reach it.
2. Therefore 250 of the original 1000 requests are expected to reach the final fetch.
3. The final fetch contributes 3 ms to the average request.

### Feedback

1. The complement of the 75 percent shared hit rate is 25 percent among shared-cache visitors.
2. **First error.** Only 40 percent of the original requests reach that stage. Multiply 1000 × 0.40 × 0.25 to obtain 100 expected final fetches.
3. Each final fetch adds twelve milliseconds to ten percent of requests. Its mean contribution is 1.2 ms.

## Buy a faster lookup or reduce misses?

The original one-millisecond check has a ten-millisecond additional miss penalty and a miss probability of 0.1. Option A reduces the check to 0.7 ms and leaves everything else unchanged. Option B keeps the old check, lowers the miss probability to 0.04 and increases the extra penalty to 15 ms. Choose the lower expected time. Find the largest miss probability at which B is at least as good as A and compare their single-request worst cases.

### Hint

Write both means as a fixed check plus a probability times the additional penalty. Replace B’s probability with a variable before comparing the two expressions.

### Solution

A has expected cost 0.7 + 0.1 × 10 = 1.7 ms. B has expected cost 1 + 0.04 × 15 = 1.6 ms. B wins on the mean. For B to remain at least as good, 1 + 15p ≤ 1.7, giving p ≤ 0.7/15, about 4.67 percent.

On a miss A takes 10.7 ms and B takes 16 ms. A requirement that every modeled lookup finish within twelve milliseconds would favor A despite its higher mean. Specify both average and individual requirements when a slow request has a separate cost.
