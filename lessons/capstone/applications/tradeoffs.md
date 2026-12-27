# Compare a fast cache with a small route index

The campus lab runs on two devices. A classroom terminal allows 64 MB for the planner. A tablet allows 40 MB. The staff want the fastest design that fits both devices and supports the same map updates.

Three designs have passed the correctness checks. The following numbers are fictional measurements from the common query file.

~~~text
Design    Peak MB    Median ms    Slowest query ms
 A           36          20                58
 B           40          17                85
 C           56          12                48
~~~

C has the lowest median on the classroom terminal. It exceeds the tablet budget. A and B fit both budgets, so the team must decide what it means by fastest.

If the goal is the smallest median, choose B. If every reference query must finish within sixty milliseconds, B fails. A becomes the only feasible design for a single release serving both devices.

This decision uses the largest observed latency as a requirement on a particular query file. It cannot establish a guarantee for every possible query. Include a large map and repeated updates in the workload if those situations matter in deployment.

### Predict

If the team releases a separate version for the terminal and keeps the sixty-millisecond requirement, which median latency in milliseconds can it achieve?

### Hint

The terminal allows 64 MB. Find the feasible design with the smallest median.

### Answer

**12**. Design C fits the terminal, stays below the latency limit and has a median of twelve.

## Add the cost of maintaining two versions

Suppose using a separate terminal version saves eight milliseconds per query compared with A. The terminal handles 20,000 queries per day. That saves 160,000 milliseconds of total query time, or 160 seconds per day.

The team estimates an extra two hours of testing for each release with two versions. At one release per month, a thirty-day month saves 4,800 seconds of terminal query time, or eighty minutes. The additional testing costs 120 minutes of staff time.

These quantities describe different people’s time. Converting them to the same unit helps compare scale, but treating them as equally valuable is a policy decision. A faster terminal might affect many students, while release testing occupies a small team.

Show the two totals separately. A reviewer can then apply a different valuation without recomputing the benchmark.

### Predict

At eight milliseconds saved per query, how many daily terminal queries would produce exactly two hours of savings over thirty days?

### Hint

Two hours equal 7,200,000 milliseconds. Divide by thirty days and eight milliseconds per query.

### Answer

**30000**. Thirty thousand queries per day save 240 seconds daily and 7,200 seconds over the month.

## Select a version that meets multiple hard limits

Implement `select(plans, budgets, deadline)` for [peakMB, medianMs, slowestMs] rows and a nonempty list of device budgets in MB. A single release must fit every budget and meet the inclusive deadline on the slowest measured query. Return the original index with the lowest median among feasible plans. Break ties by lower peak memory, then smaller original index. Return null if no plan qualifies.

### Starter

~~~js
function select(plans, budgets, deadline) {
  return plans.length ? 0 : null
}
~~~

### Test cases

~~~json
[
  [[[[36,20,58],[40,17,85],[56,12,48]],[64,40],60],0],
  [[[[36,20,58],[40,17,85],[56,12,48]],[64],60],2],
  [[[[36,20,58],[40,17,85],[56,12,48]],[40,64],85],1],
  [[[[32,10,20],[28,10,20],[28,10,20]],[32],20],1],
  [[[[32,10,21]],[32],20],null],
  [[[],[64],100],null]
]
~~~

### Hint

The smallest device budget determines the common memory limit. Discard infeasible rows before comparing medians and memory.

### Solution

~~~js
function select(plans, budgets, deadline) {
  const limit = Math.min(...budgets)
  let winner = null
  for (let i = 0; i < plans.length; i++) {
    const [memory, median, slowest] = plans[i]
    if (memory > limit || slowest > deadline) continue
    if (winner === null || median < plans[winner][1] ||
        (median === plans[winner][1] && memory < plans[winner][0])) {
      winner = i
    }
  }
  return winner
}
~~~

The scan keeps the first plan among exact ties. It replaces the current winner only for a better median or equal median with lower memory. A single pass through the plans suffices once the common limit is known.

For the final design note, report the reason each rejected candidate failed. Then repeat the calculation with a larger tablet budget and identify the first setting that changes the recommendation.
