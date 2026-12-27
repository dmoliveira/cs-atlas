# Which schedule gets a short job started sooner?

A processor receives three jobs at time zero. A needs six CPU ticks, B needs two and C needs one. The initial queue is A, B, C. Assume each tick runs one job, context switches cost nothing and no job blocks for a device.

With first come first served, A occupies the first six ticks. B starts at time 6 and finishes at 8. C starts at 8 and finishes at 9. The time of first service is the response time because all arrivals occurred at zero.

Round robin with a two-tick quantum lets each ready job use at most two ticks before returning to the tail. A runs from 0 to 2 and goes to the back. B runs from 2 to 4 and finishes. C takes one tick and finishes at 5. A uses the last four ticks.

~~~text
Tick starting at       0 1 2 3 4 5 6 7 8
First come first served A A A A A A B B C
Round robin             A A B B C A A A A
~~~

Both schedules finish at time nine. Round robin improves C’s response from eight to four and B’s response from six to two. A completes three ticks later. The average response changes from 14/3 to 2, and the average completion time from 23/3 to 6.

A claim that one schedule is faster needs a metric. The same total amount of CPU work can yield very different wait times for an individual job.

### Predict

Run the same three jobs with quantum one. Enter the completion times for A, B and C in that order.

### Hint

The first three ticks run A, B and C. Requeue only jobs that still need CPU time.

### Answer

**9, 5, 3**. C finishes after its first tick. The next two ticks run A and B, finishing B at time five. A then has four ticks left and finishes at nine.

## Account for the price of switching

Suppose changing from one job to another consumes one extra tick. The first dispatch is free. A job that resumes immediately because nobody else is ready pays no switch cost.

First come first served changes from A to B and from B to C. Two switches add two ticks. With quantum two, round robin changes from A to B, B to C and C to A. Three switches add three ticks. The final two slices of A run consecutively with no switch between them.

The extra time changes both the finishing time and the amount of useful work per second. First come first served now spends 9 of 11 ticks on jobs. Round robin spends 9 of 12. The shorter response for C may still be worth the overhead, depending on the purpose of the machine.

When testing the simulator, distinguish an expired quantum from an actual context switch. Counting one switch after every slice overcharges a single long job that runs alone.

### Predict

One job needs seven ticks. It runs alone with a two-tick quantum and the stated switching policy. Enter the number of slices and the number of charged switches.

### Hint

Divide the work into slices of at most two ticks. Compare the job identities on either side of each boundary.

### Answer

**4, 0**. The slices have lengths two, two, two and one. There is no change of job, so no switch is charged.

## Build a round-robin completion table

Implement `finishTimes(lengths, quantum)` for positive integer CPU lengths in arrival order, all ready at time zero. Ignore switch costs. Return completion times in the original job order. The quantum is a positive integer.

### Starter

~~~js
function finishTimes(lengths, quantum) {
  let time = 0
  return lengths.map(length => {
    time += length
    return time
  })
}
~~~

### Test cases

~~~json
[
  [[[6,2,1],2],[9,4,5]],
  [[[6,2,1],1],[9,5,3]],
  [[[5,1],1],[6,2]],
  [[[7],2],[7]],
  [[[],1],[]]
]
~~~

### Hint

Use a queue of job indices. After running a slice, append the index again only when the job has remaining work.

### Solution

~~~js
function finishTimes(lengths, quantum) {
  const remaining = lengths.slice()
  const done = []
  const queue = lengths.map((_, index) => index)
  let time = 0
  for (let i = 0; i < queue.length; i++) {
    const job = queue[i]
    const amount = Math.min(remaining[job], quantum)
    remaining[job] -= amount
    time += amount
    if (remaining[job]) queue.push(job)
    else done[job] = time
  }
  return done
}
~~~

Each visit to the queue consumes at least one unit of work. The total service time is the sum of the original lengths. The final completion time should equal that sum whenever the queue starts full and there is no overhead.

The growing array is convenient for short traces. For long simulations, a circular queue can recycle entries. Check both implementations against the same completion table.

## Compare who finishes first under different time slices

Three jobs arrive together. A needs five CPU ticks, B needs three and C needs two. The scheduler gives each job at most one quantum, returning unfinished jobs to the back of the queue.

The total demand is ten ticks. With no switching cost and no idle time, the final completion must occur at tick ten. The individual finish times can still change substantially.

For quantum one, the first three ticks give every job a turn. The next three repeat the pattern. C then has no work left, so the next round involves only A and B.

Vary the quantum and compare the returned completion times in original job order. In particular, look for a setting that makes the smallest job finish last because a longer job runs to completion before it gets another turn.

### Inputs

~~~json
[
  ["Quantum one",[[5,3,2],1]],
  ["Quantum two",[[5,3,2],2]],
  ["Quantum three",[[5,3,2],3]],
  ["Quantum five",[[5,3,2],5]]
]
~~~

### Predict

At how many of these quantum settings is C the first job to finish?

### Hint

Compare the third output entry with the other two entries in each row.

### Answer

**2**. C wins at quantum one and two. At three, B finishes first. At five, A runs to completion before either shorter job begins.

### Observations

~~~json
[
  [[10,8,6],"C finishes on its second turn. B finishes at eight."],
  [[10,9,6],"The first six ticks still complete C. B needs a short second turn."],
  [[10,6,8],"B completes on its first turn and C follows it."],
  [[5,8,10],"Every job runs to completion in arrival order."]
]
~~~

### Transfer

Compute mean completion time at quantum one and quantum five. Does the team minimize that mean by choosing the smallest tested quantum?

### Worked solution

At one the sum is 24, giving a mean of eight ticks. At five the sum is 23, giving 23/3 ticks. The longer quantum has the lower mean for this workload, even though C waits four ticks longer. The ordering of job lengths matters.
