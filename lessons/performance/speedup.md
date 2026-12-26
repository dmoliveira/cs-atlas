# Why did an eightfold speedup save only half a second?

A renderer spends 0.6 seconds shading a scene and 1.4 seconds doing everything else. A new implementation makes shading eight times faster. Its author predicts that the whole two-second render will now take a quarter of a second. The stopwatch reports 1.475 seconds. How can both the shading claim and the stopwatch be right?

## Weight improvements by their share of the original time

Divide the original elapsed time into the part that changes and the part that stays fixed. Let p be the fraction spent in the improved region and s its speedup. Normalize the original time to one. The unchanged fraction costs 1 − p after the edit, and the improved fraction costs p/s. Overall speedup is original time divided by new time.

~~~text
relative time = (1 − p) + p/s
speedup       = 1 / ((1 − p) + p/s)
~~~

This is Amdahl’s law for fixed work under an additive time model with no new overhead. In the rendering example p = 0.6/2 = 0.3. The new shading time is 0.6/8 = 0.075 seconds. Adding the unchanged 1.4 gives 1.475. Overall speedup is 2/1.475 ≈ 1.36. The saved time is 0.525 seconds, exactly the reduction in the changed region.

For p below one, allowing s to grow without limit leaves total relative time 1 − p. The maximum possible speedup approaches 1/(1 − p). Improving only the shading in this example can never reduce the two-second render below 1.4 seconds. This bound can prevent weeks of effort on a target that needs a wider redesign.

## Add the cost of coordinating workers

A parallel implementation may need time to divide tasks, copy data, coordinate access and combine results. Let h be this additional elapsed time as a fraction of the original duration. If the costs occur sequentially, add h to the denominator. Compare the saved fraction p(1 − 1/s) with h. The overall job gets faster only when the saving exceeds the overhead.

~~~js
function speedup(fraction, factor, overhead = 0) {
  return 1 / (1 - fraction + fraction / factor + overhead)
}
~~~

~~~try
// Make the accelerated portion a hundred times faster. How close is the whole program to the limit set by serial work and overhead?
console.log([1, 4, 10, 100].map(k => speedup(0.8, k, 0.05)))
~~~

Use fractions between zero and one, positive speedup factors and nonnegative overhead. If the improved work and the supposedly fixed work overlap in time, their durations may sum to more than the observed elapsed time. Trace the critical path before applying a simple additive formula.

The fraction p must come from the baseline for this comparison. After an improvement, the remaining time shares change. Reprofile the new program before predicting the benefit of another optimization. An experiment that increases the problem size with the number of workers asks a different scaling question from this fixed-work model.

## Choose a worker count for a fixed scene

An original scene takes 100 ms, including 80 ms of perfectly divisible work and 20 ms of fixed work. The measured extra overhead for each worker count is given below. Assume the divisible section scales exactly with the worker count before adding that overhead.

| Workers | Divisible time | Overhead | Total | Overall speedup |
| --- | --- | --- | --- | --- |
| 1 | 80 ms | 0 ms | 100 ms | 1.00 |
| 2 | 40 ms | 2 ms | 62 ms | 1.61 |
| 4 | 20 ms | 5 ms | 45 ms | 2.22 |
| 8 | 10 ms | 12 ms | 42 ms | 2.38 |
| 16 | 5 ms | 25 ms | 50 ms | 2.00 |

The eight-worker configuration has the smallest time among those tested. Going from eight to sixteen saves five milliseconds of computation and adds thirteen milliseconds of overhead. The net increase of eight matches the table. A throughput-per-worker objective might prefer a different point.

## A percentage applied twice

A programmer halves a stage that accounted for 60 percent of an original 100 ms run. The resulting run takes 70 ms.

1. The original stage took 60 ms. The first improvement reduces this to 30 ms.
2. The other stages still take 40 ms, making the new total 70 ms.
3. Halving that same stage again saves half of 60% of 70 ms, or 21 ms.

### Feedback

1. The original fraction of 60% belongs to the original total of 100 ms.
2. The remaining work has stayed fixed in this example. It now accounts for more than half the elapsed time.
3. **First error.** The stage now occupies 30/70 of the run, about 42.9%. Halving its current 30 ms saves 15 ms. The next total becomes 40 + 15 = 55 ms.

## Decide if a latency goal is feasible

A pipeline takes 200 ms. The proposed change can accelerate a single 150 ms stage while adding 10 ms of setup. Management wants a new total no greater than 80 ms. Find the minimum required stage speedup. Can the same plan meet a 60 ms target with any finite stage speedup? What measurement would you make if actual performance fell short of the model?

### Hint

Write the new time in milliseconds using the unchanged cost, the setup and the old stage time divided by the speedup. Find the available time left for that stage.

### Solution

The fixed work is 50 ms and setup raises the fixed total to sixty. The new time is 60 + 150/s. To fit within 80 ms, the stage must use at most twenty, so s ≥ 7.5. A factor of eight gives 78.75 ms.

A 60 ms target would require the stage to consume zero time. No finite positive factor can achieve that under this model. Measure the changed stage, setup, waiting and remaining work separately on the same inputs. An unexpected serialized transfer or a slower unchanged stage could explain a discrepancy.
