# Can two workers account for the same job twice?

A simulator runs jobs in separate worker processes. Each worker owns a private completion counter. The supervisor needs the total number of completed jobs without giving the workers shared writable memory.

Worker A sends a report containing its cumulative count of three. Worker B sends two. Later A sends five. Adding every report gives ten, but only seven completions are represented. The later count from A already includes its first three.

Keep one latest counter per worker. The supervisor can replace A’s value with five, retain B’s two and sum the current records. Under the assumption that each job belongs to one worker and is counted once, this gives the desired total.

If reports can arrive out of order, a delayed copy of A’s earlier report could lower the total. For counters that only increase, keep the larger of the stored and incoming counts. Processing a repeated or delayed report then leaves the stored value unchanged.

This approach transfers observations across process boundaries. The workers never edit the supervisor’s records directly. A message carries a snapshot of state at the time it was sent.

### Predict

The supervisor receives cumulative reports A = 4, B = 3, A = 7, B = 2 and A = 7. What total should it record for workers whose counters never reset?

### Hint

For each worker, select the largest observed count before adding them.

### Answer

**10**. The latest reliable maxima are seven for A and three for B. The delayed report and the duplicate create no extra progress.

## Identify a worker across restarts

Worker A finishes five jobs and restarts. Its new private counter begins at zero. It completes two more jobs and reports two. A maximum keyed only by the worker name stays at five and misses the new work.

A supervisor can assign a new generation to each worker lifetime. The key now consists of worker and generation. A’s old lifetime contributes five and its new lifetime contributes two. A delayed report from the old lifetime can still be recognized as old.

If the worker restarts before its last report arrives, the supervisor may still lack evidence of some completed jobs. A durable log of job identifiers can support recovery. A generation counter separates histories, but cannot reconstruct observations that were never stored.

The model also assumes unique ownership of each job. Two workers can each complete the same logical job after a timeout and retry. Summing their counters would count two physical executions. To count distinct logical completions, the supervisor needs job identities.

### Predict

A reports 5 in generation 1, then 2 in generation 2. B reports 4 in generation 1. A delayed report for generation 1 of A contains 3. What is the recorded total?

### Hint

Treat each worker-generation pair as an independent cumulative counter.

### Answer

**11**. A contributes five and two from its separate lifetimes. B contributes four. The delayed three is already covered by the count of five.

## Aggregate reports from separate process lifetimes

Write `completedJobs(reports)` for triples [worker name, generation, cumulative count]. Names are strings, generations and counts are nonnegative integers. Each lifetime counts distinct jobs, and different lifetimes handle disjoint jobs. Return the combined total supported by the received reports.

### Starter

~~~js
function completedJobs(reports) {
  const counts = new Map()
  for (const [worker, generation, count] of reports) {
    counts.set(worker, Math.max(counts.get(worker) ?? 0, count))
  }
  return [...counts.values()].reduce((sum, n) => sum + n, 0)
}
~~~

### Test cases

~~~json
[
  [[[]],0],
  [[[["A",1,4],["A",1,7],["A",1,4]]],7],
  [[[["A",1,5],["A",2,2],["B",1,4],["A",1,3]]],11],
  [[[["A",0,0],["A",1,1],["A",1,1]]],1],
  [[[["B",1,8],["C",1,2]]],10]
]
~~~

### Hint

Use the pair of worker and generation as the lookup key. A fresh JavaScript array is a new object each time, so use a stable representation.

### Solution

~~~js
function completedJobs(reports) {
  const counts = new Map()
  for (const [worker, generation, count] of reports) {
    const key = JSON.stringify([worker, generation])
    counts.set(key, Math.max(counts.get(key) ?? 0, count))
  }
  return [...counts.values()].reduce((sum, n) => sum + n, 0)
}
~~~

A JSON representation of the pair gives equal keys for equal inputs in this domain. The maximum per key makes the result independent of report order. The final sum has one contribution per observed lifetime.

Try duplicating and reversing all the input reports. The total should remain unchanged. In the project, compare it with the number of finished jobs in the CPU timeline to check the reporting assumptions.

## Check whether message order affects a completion total

Two worker lifetimes report cumulative progress. Worker A in generation one reaches four jobs and later six. Worker B reaches three. Worker A restarts in generation two and completes two more.

A report describes a snapshot of one lifetime’s progress. Adding every report would count earlier jobs again. Keeping only the last report received could discard progress when messages arrive out of order.

Use the same logical work in all four trials. Reorder the reports, repeat one and omit a final report. The supervisor retains the largest count observed for each worker and generation pair.

A maximum is insensitive to order and repeated copies of the same value. It still depends on receiving enough evidence. The last run shows what changes when a snapshot never arrives.

### Inputs

~~~json
[
  ["In order",[[["A",1,4],["A",1,6],["B",1,3],["A",2,2]]]],
  ["Delayed older report",[[["A",1,6],["B",1,3],["A",2,2],["A",1,4]]]],
  ["Repeated delivery",[[["A",1,4],["A",1,6],["A",1,6],["B",1,3],["A",2,2]]]],
  ["Latest report missing",[[["A",1,4],["B",1,3],["A",2,2]]]]
]
~~~

### Predict

How many jobs are missing from the supervisor’s total in the final trial compared with the first?

### Hint

Compare the two observed maxima for worker A in generation one.

### Answer

**2**. The first generation reached six but the latest available report shows four. The other lifetimes contribute the same amounts.

### Observations

~~~json
[
  [11,"The three lifetime maxima are six, three and two."],
  [11,"The late report of four cannot lower the first lifetime’s count."],
  [11,"The duplicated report contributes no new jobs."],
  [9,"Only four jobs are confirmed from the first lifetime of A."]
]
~~~

### Transfer

A supervisor keys its table by worker name only. It keeps the largest count for each worker and ignores the generation. What total would it report for the first run, and why?

### Worked solution

The largest count for A is six and the largest for B is three. The faulty total is nine. It loses the two jobs completed by A after restarting because those are distinct jobs within a new counter lifetime.
