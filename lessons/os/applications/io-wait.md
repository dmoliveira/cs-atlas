# Which intervals count as useful processor work?

A job runs for two milliseconds, waits four milliseconds for storage and then needs one more millisecond of CPU time. Another job has three milliseconds of CPU work ready at time zero. The scheduler starts with the first job and runs each available CPU burst to completion.

The first burst occupies the interval from zero to two. The storage request begins at two and completes at six. The scheduler runs the second job from two to five. It then has no runnable work between five and six. The first job resumes at six and finishes at seven.

~~~text
Time       0   1   2   3   4   5   6
CPU        A   A   B   B   B   ·   A
Storage    ·   ·   A   A   A   A   ·
~~~

The CPU executes six milliseconds of work over seven milliseconds of elapsed time. Its utilization is 6/7. The storage device works for four milliseconds. Adding the busy intervals of both resources would give ten, which exceeds the elapsed time because they overlap.

Two jobs can wait for entirely different reasons. A blocked job cannot run until an external event arrives. A ready job can run but is waiting for the processor. Only the second wait can be shortened by giving that job a higher scheduling priority.

### Predict

The second job now needs five milliseconds. With the same nonpreemptive policy, enter the completion times of the first and second jobs.

### Hint

The device finishes at six, but the second job retains the processor until its CPU burst ends.

### Answer

**8, 7**. B runs from two to seven. A becomes ready at six and waits one additional millisecond for the processor. Its final burst finishes at eight.

## Find the boundary between hidden and exposed delay

Let the second job’s duration be b. The first job always completes its original CPU burst at time two. Storage completes at time six. The other job frees the CPU at time 2 + b. The final burst can begin only after both events.

The completion time of the first job is therefore max(6, 2 + b) + 1. The first four milliseconds of B can fit inside the storage wait. Extra time goes directly into the completion time under this scheduling policy.

With preemption, A could interrupt B at time six, complete at seven and let B resume. For b = 5, B would finish at eight. The makespan remains eight because total CPU work already occupies the entire interval. The individual finishing times change.

The conclusion relies on free switching. A real context switch consumes CPU time. A preemption can also disrupt cached data. To decide whether it helps, compare the response requirement with these additional costs.

### Predict

If B needs two milliseconds, how many milliseconds is the CPU idle before the first job finishes?

### Hint

Find the gap between the completion of B and the completion of the storage request.

### Answer

**2**. B finishes at time four. The processor has no runnable work until the device completes at six.

## Predict the completion and idle times

Write `overlap(first, wait, last, other)` for a job with two CPU bursts separated by a device wait. A second job is ready when the first burst ends and runs to completion before the final burst. Assume nonnegative durations, no switching cost and no other work. Return [first job finish, other job finish, CPU idle time].

### Starter

~~~js
function overlap(first, wait, last, other) {
  return [first + wait + other + last, first + other, wait]
}
~~~

### Test cases

~~~json
[
  [[2,4,1,3],[7,5,1]],
  [[2,4,1,5],[8,7,0]],
  [[2,4,1,4],[7,6,0]],
  [[3,0,2,5],[10,8,0]],
  [[2,5,1,0],[8,2,5]]
]
~~~

### Hint

The final burst begins at the later of the device completion and the second job’s completion. Idle time is any part of the wait left uncovered.

### Solution

~~~js
function overlap(first, wait, last, other) {
  const deviceDone = first + wait
  const otherDone = first + other
  const resume = Math.max(deviceDone, otherDone)
  return [resume + last, otherDone, resume - otherDone]
}
~~~

The result gives one useful cross-check. The elapsed time must equal the total CPU work plus the idle time. Substituting the three durations recovers the same final completion time.

For your simulator, record ready, running and blocked intervals separately. A trace of only the running job names cannot explain why a particular gap was unavoidable.
