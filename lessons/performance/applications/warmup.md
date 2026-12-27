# Separate a one-time cost from repeated work

A request simulator has two versions. Version A needs an extra 60 milliseconds at startup and then spends eight milliseconds per request. Version B needs no setup and spends fourteen milliseconds per request.

For one request, A takes 68 milliseconds and B takes fourteen. For ten requests, both take 140 milliseconds. For twenty requests, A takes 220 and B takes 280.

~~~text
Requests    A total    B total    A mean    B mean
    1          68         14         68       14
   10         140        140         14       14
   20         220        280         11       14
~~~

A’s total time grows more slowly because its repeated work is cheaper. The crossover occurs when the saving of six milliseconds per request has paid back the sixty-millisecond setup.

The benchmark’s starting state determines what the user experiences. A command-line tool launched for each request repeatedly pays startup. A long-running worker can spread one startup over many requests.

For your project, define a session as one process lifetime. Measure both total session time and the per-request mean. Recording only the steady cost would hide the crossover.

### Predict

What is the smallest whole number of requests for which version A finishes strictly sooner than B?

### Hint

At ten requests the two totals are equal. Each additional request improves A’s relative time by six milliseconds.

### Answer

**11**. A takes 148 milliseconds for eleven requests and B takes 154.

## Compare many short sessions with one long session

Suppose there are twenty requests in total, but the process restarts after every five. A pays setup four times. Its total becomes 4 × 60 + 20 × 8 = 400 milliseconds. B still takes 280.

A comparison using only one uninterrupted twenty-request run would choose A. Replaying the actual restart schedule changes the winner.

This also affects how you average results. A session of one request and a session of nineteen requests give A mean times of 68 and approximately 11.16 milliseconds. Giving each session equal weight produces a mean near 39.58 milliseconds. Pooling all twenty requests gives 14 milliseconds, because the two setups contribute 120 and the work contributes 160.

Label the unit being averaged. The mean for a randomly chosen session and the mean for a randomly chosen request can differ substantially.

### Predict

For twenty requests split across two nonempty sessions, how many total milliseconds does A take?

### Hint

Count two startup costs and twenty repeated costs.

### Answer

**280**. The total is 120 + 160, matching B’s total for the same twenty requests.

## Compare startup policies under a restart schedule

Write `sessionTimes(sessions, a, b)` for a list of positive integer request counts, one per process lifetime. Each version is [setup milliseconds, milliseconds per request]. Return [total time for A, total time for B, number of sessions won by A]. A wins only when its session total is strictly smaller.

### Starter

~~~js
function sessionTimes(sessions, a, b) {
  const requests = sessions.reduce((total, count) => total + count, 0)
  return [a[0] + requests * a[1], b[0] + requests * b[1], 0]
}
~~~

### Test cases

~~~json
[
  [[[20],[60,8],[0,14]],[220,280,1]],
  [[[5,5,5,5],[60,8],[0,14]],[400,280,0]],
  [[[1,19],[60,8],[0,14]],[280,280,1]],
  [[[10,11],[60,8],[0,14]],[288,294,1]],
  [[[3,1],[0,5],[10,1]],[20,24,1]],
  [[[],[60,8],[0,14]],[0,0,0]]
]
~~~

### Hint

Charge each setup once per session. Compute both session totals before updating the overall totals and counting a strict win.

### Solution

~~~js
function sessionTimes(sessions, a, b) {
  let totalA = 0
  let totalB = 0
  let wins = 0
  for (const count of sessions) {
    const timeA = a[0] + count * a[1]
    const timeB = b[0] + count * b[1]
    totalA += timeA
    totalB += timeB
    if (timeA < timeB) wins++
  }
  return [totalA, totalB, wins]
}
~~~

The loop uses matched sessions for both versions. No sessions means no setup work. Equal total time over the workload can still hide different outcomes for individual sessions.

In your benchmark, log the process boundaries alongside request counts and individual latencies. Then compare the measurements with this idealized model to see whether startup really behaves like a fixed charge.
