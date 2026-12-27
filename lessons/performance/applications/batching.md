# Trace batches when the worker is already busy

One worker sends records in batches of at most three. It starts a batch immediately whenever it is free and at least one record is waiting. A batch takes four milliseconds of setup plus two milliseconds per record. New arrivals during service wait for the next batch.

Records arrive at times 0, 1, 2, 4 and 7 milliseconds. At time zero only the first is available. It starts immediately and finishes at six. Three records are now waiting, so the next batch starts at six and takes ten milliseconds.

~~~text
Arrival    Batch start    Completion    Latency
   0            0              6            6
   1            6             16           15
   2            6             16           14
   4            6             16           12
   7           16             22           15
~~~

The last arrival cannot enter the second batch after it has started. It begins at sixteen and finishes at twenty-two. The five latencies sum to 62 milliseconds, giving a mean of 12.4.

Sending each record separately would take thirty milliseconds of total service. The batched version spends twenty-two because it pays setup three times instead of five. The second batch’s earliest arrival still waits fifteen milliseconds for completion.

A service-time saving can coexist with substantial waiting. Track when each item arrives, which batch it joins and when that batch finishes.

### Predict

For the record arriving at time four, enter its waiting time before service and its service time in milliseconds.

### Hint

The record is in the batch that starts at six and finishes at sixteen.

### Answer

**2, 10**. It waits two milliseconds and spends ten more in the batch.

## Let arrivals at the exact completion time join

Change the last arrival from seven to six. The three waiting records still fill the second batch. The new record must wait because the batch has reached its size limit.

Now raise the maximum batch size to four. At time six the worker can take all four waiting arrivals, including the record that arrived at that instant. The batch takes 4 + 2 × 4 = 12 milliseconds and finishes at eighteen.

The final completion is four milliseconds earlier. The records arriving at one, two and four each finish two milliseconds later than in the original trace. They share a longer second service with the new record.

Whether this is a good trade depends on the performance goal. For a deadline of fifteen milliseconds per request, the record arriving at one now misses the target because it spends seventeen milliseconds in the system.

### Predict

With arrivals at 0, 1, 2, 4 and 6 and maximum batch size four, how many records finish within fifteen milliseconds of their own arrival?

### Hint

The first record finishes at six. The rest finish at eighteen. Subtract each arrival time from its own completion time.

### Answer

**3**. The latencies are 6, 17, 16, 14 and 12 milliseconds. Three meet the inclusive deadline.

## Simulate a work-conserving batch sender

Write `completions(arrivals, limit, setup, perItem)` for nondecreasing arrival times, a positive integer batch limit and nonnegative service costs. When free, start immediately with up to limit waiting items, including arrivals at that instant. Return completion times in arrival order. A batch has duration setup + perItem × size.

### Starter

~~~js
function completions(arrivals, limit, setup, perItem) {
  return arrivals.map(t => t + setup + perItem)
}
~~~

### Test cases

~~~json
[
  [[[0,1,2,4,7],3,4,2],[6,16,16,16,22]],
  [[[0,1,2,4,6],4,4,2],[6,18,18,18,18]],
  [[[0,0,0,0,0],2,1,1],[3,3,6,6,8]],
  [[[3,20,20],3,2,3],[8,28,28]],
  [[[0,1,2],1,1,1],[2,4,6]],
  [[[],3,2,1],[]]
]
~~~

### Hint

The next batch begins at the later of the worker’s free time and the first unserved arrival. Count only arrivals that are ready at that start, up to the size limit.

### Solution

~~~js
function completions(arrivals, limit, setup, perItem) {
  const results = []
  let free = 0
  while (results.length < arrivals.length) {
    const first = results.length
    const start = Math.max(free, arrivals[first])
    let size = 0
    while (size < limit && arrivals[first + size] <= start) size++
    free = start + setup + size * perItem
    for (let i = 0; i < size; i++) results.push(free)
  }
  return results
}
~~~

At least one item is ready at each start, so the result grows even when service takes zero time. A gap in the trace moves the start forward to the next arrival. The number of inspections grows linearly with the number of records.

Run the same arrival file at several batch limits. Compute each response time by subtracting the associated arrival. Compare final completion, mean latency and deadline misses before choosing a limit.
