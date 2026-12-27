# Measure how one long job limits a worker pool

Four independent requests require 10, 2, 2 and 2 milliseconds of CPU work. Assume identical workers, no overhead and no interruption once a job starts. A single worker needs sixteen milliseconds.

With two workers, put the long job on one and the three short jobs on the other. The workers finish at ten and six milliseconds. The entire workload takes ten milliseconds and the speedup is 16/10 = 1.6.

With four workers, each request can run alone. The last completion is still at ten milliseconds. Adding workers has left the longest indivisible job untouched.

Two lower bounds explain these results. With p workers, total work divided by p bounds the completion time because the pool can perform at most p units of work per unit of elapsed time. The longest single job is another bound. The larger of the two applies.

For two workers the bounds are eight and ten milliseconds. Our schedule reaches ten, proving it is optimal under these assumptions. The same reasoning shows that four workers cannot improve the result.

### Predict

With four workers and a ten-millisecond finish time, how many worker-milliseconds are idle across the pool?

### Hint

Four workers supply forty worker-milliseconds. Subtract the total work of all four requests.

### Answer

**24**. The pool has capacity for forty units and uses sixteen.

## Change the job order without adding a worker

Two workers handle requests lasting 4, 4, 4, 6 and 6 milliseconds. All jobs are ready at time zero. Give each next request to the worker with the earliest available time, breaking ties by worker index.

In the listed order, the first three jobs leave worker loads of eight and four. The next six goes to the second worker, raising its load to ten. The last six goes to the first worker, raising its load to fourteen.

Sort the jobs longest first. Each worker receives six. The next two jobs of four raise both loads to ten. The final four raises one worker’s load to fourteen again.

The best possible schedule groups the two sixes together and the three fours together. Both workers then finish at twelve, exactly half the total work. The two simple ordering rules both miss this optimum.

This example gives a useful benchmark for a heuristic. Report its distance from a lower bound and, for small workloads, compare it with an exhaustive search for the best assignment.

### Predict

For the listed-order schedule, what is the difference in milliseconds between its finish time and the optimal finish time?

### Hint

The listed-order schedule ends at fourteen. The two balanced groups finish at twelve.

### Answer

**2**. The heuristic takes two milliseconds longer even with zero coordination overhead.

## Compare a dispatch strategy with its lower bound

Write `dispatchTime(jobs, workers)` for a list of positive integer durations in arrival order and a positive integer worker count. All jobs are available at time zero. Give each next job to the earliest available worker, breaking ties by index. Return [finish time, lower bound] where the bound is the larger of longest job and total work divided by worker count, rounded up.

### Starter

~~~js
function dispatchTime(jobs, workers) {
  const total = jobs.reduce((sum, job) => sum + job, 0)
  const estimate = Math.ceil(total / workers)
  return [estimate, estimate]
}
~~~

### Test cases

~~~json
[
  [[[10,2,2,2],2],[10,10]],
  [[[4,4,4,6,6],2],[14,12]],
  [[[6,6,4,4,4],2],[14,12]],
  [[[6,4,4,6,4],2],[12,12]],
  [[[3,2,2],2],[4,4]],
  [[[],4],[0,0]]
]
~~~

### Hint

Store the next free time of each worker. Add each job to the worker whose time is smallest. Separately track total work and the largest job.

### Solution

~~~js
function dispatchTime(jobs, workers) {
  const loads = Array(workers).fill(0)
  let work = 0
  let longest = 0
  for (const job of jobs) {
    let worker = 0
    for (let i = 1; i < workers; i++) {
      if (loads[i] < loads[worker]) worker = i
    }
    loads[worker] += job
    work += job
    longest = Math.max(longest, job)
  }
  const finish = loads.reduce((max, load) => Math.max(max, load), 0)
  return [finish, Math.max(longest, Math.ceil(work / workers))]
}
~~~

Selecting the smallest load reproduces the next available worker because all jobs begin waiting at time zero. The strict comparison retains the lower index on a tie. With integer durations the finish time is an integer, so rounding the work bound upward is safe.

In the simulator, shuffle a fixed workload and compare the observed finish times. This isolates scheduling effects while keeping the total amount of work identical.
