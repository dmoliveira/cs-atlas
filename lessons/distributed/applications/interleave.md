# Reproduce a lost job with two worker snapshots

A queue contains jobs [17, 18]. A worker claims the first job by reading the entire queue, computing the remaining list and writing that list back. Two workers can overlap these steps even if the storage system performs each individual read and write atomically.

Follow the schedule below. The proposed job and remaining list belong to each worker until it commits.

~~~text
Event      A proposes    B proposes    Stored queue
Initial       none          none         17, 18
A reads        17           none         17, 18
B reads        17            17          17, 18
A writes       17            17             18
B writes       17            17             18
~~~

Both workers believe they claimed job 17. Looking only at the final queue gives no indication of the duplicate. Check the multiset of job identifiers across the waiting list and all successful claims. The observed collection is [17, 17, 18], whereas the input contained only [17, 18].

A simulator can pause either worker after a read. Record the exact schedule that reaches the faulty state. A saved schedule gives you a deterministic test for the repair even when the bug originally appeared only occasionally.

An atomic claim would choose the first waiting job and remove it in one indivisible action. Two completed claims would then consume two different jobs, whichever worker arrived first.

### Predict

With the same initial queue, run A reads, A writes, B reads, B writes. Enter the job claimed by A, the job claimed by B and the number still waiting.

### Hint

B reads the queue after A has already removed the first job.

### Answer

**17, 18, 0**. A takes seventeen, leaving eighteen for B. The second successful claim empties the queue.

## Reject a stale decision using a version

Add a version number to the stored queue. Each read captures the current version. A worker can write its proposed list only if the version still matches. In the same indivisible action the store advances the version after a successful write.

Both workers read version four and propose claiming 17. B writes first. The queue becomes [18] at version five. A attempts its conditional write with expected version four. The check fails, so A has no claim and must discard its proposal.

A retry reads version five and proposes job 18. If it commits without interference, the queue becomes empty at version six. Checking the version and writing in separate operations would leave a gap for another worker to intervene.

A worker should begin processing only after its conditional claim succeeds. Otherwise the effect could occur before the system knows which worker actually secured the job.

### Predict

Both workers read version ten. A succeeds first, B’s conditional write fails, and B then refreshes and succeeds. What is the final version?

### Hint

Only successful writes advance the version.

### Answer

**12**. The successful writes move the version to eleven and then twelve. The failed attempt does not alter the stored queue.

## Replay competing conditional claims

Write `claims(jobs, events)` for a queue of distinct positive IDs, initially at version zero. Each event is [worker, action] where action is `"read"` or `"claim"`. A read replaces that worker’s snapshot. A claim consumes its snapshot. Return one entry per claim attempt, in event order. Use the claimed ID for success and null for a missing or stale snapshot or an empty queue.

### Starter

~~~js
function claims(jobs, events) {
  const result = []
  for (const [, action] of events) {
    if (action === "claim") result.push(jobs.shift() ?? null)
  }
  return result
}
~~~

### Test cases

~~~json
[
  [[[17,18],[["A","read"],["B","read"],["A","claim"],["B","claim"]]],[17,null]],
  [[[17,18],[["B","read"],["B","claim"],["A","read"],["A","claim"]]],[17,18]],
  [[[1,2],[["A","claim"],["A","read"],["A","claim"],["A","claim"]]],[null,1,null]],
  [[[5,8],[["A","read"],["B","read"],["B","claim"],["A","read"],["A","claim"]]],[5,8]],
  [[[],[["A","read"],["A","claim"]]],[null]]
]
~~~

### Hint

The only change to the queue is removing its head. The index of the next job therefore doubles as the current version.

### Solution

~~~js
function claims(jobs, events) {
  let version = 0
  const snapshots = new Map()
  const result = []
  for (const [worker, action] of events) {
    if (action === "read") {
      snapshots.set(worker, version)
    } else {
      const valid = snapshots.get(worker) === version
      snapshots.delete(worker)
      if (valid && version < jobs.length) {
        result.push(jobs[version])
        version++
      } else {
        result.push(null)
      }
    }
  }
  return result
}
~~~

Every successful claim consumes exactly one position and advances the version. A snapshot can succeed only while it refers to that position. The model takes constant expected work per event using a map and indexed reads.

Run two schedules with reversed commit orders. Compare the successful IDs and the worker assignments separately. The correct queue can assign jobs differently while preserving the set of jobs claimed.

## Measure the cost of keeping an old queue snapshot

Two workers share a queue containing jobs 31, 32 and 33. Each worker reads the current version, then tries to claim the first unassigned job. A successful claim advances the version. An unsuccessful one consumes the worker’s snapshot without changing the queue.

The first three trials contain the same four operations. Only the relative timing changes. In the first trial both workers see version zero. In the second, one worker finishes its claim before the other even takes a snapshot.

The third trial reverses who wins the race. The returned IDs are still listed in order of attempts, so the caller must keep the event log to identify the successful worker.

The final trial adds a retry. A fresh read is essential because the rejected worker’s snapshot is gone. Trace the version after every event, including reads and failed attempts.

### Inputs

~~~json
[
  ["Both read first",[[31,32,33],[["A","read"],["B","read"],["A","claim"],["B","claim"]]]],
  ["Read after the first claim",[[31,32,33],[["A","read"],["A","claim"],["B","read"],["B","claim"]]]],
  ["B wins the race",[[31,32,33],[["A","read"],["B","read"],["B","claim"],["A","claim"]]]],
  ["Refresh after rejection",[[31,32,33],[["A","read"],["B","read"],["B","claim"],["A","claim"],["A","read"],["A","claim"]]]]
]
~~~

### Predict

At the end of the last trial, how many additional claim attempts by B can succeed before B performs another read?

### Hint

Find the most recent event that used B’s snapshot. Does a successful claim keep the snapshot?

### Answer

**0**. B consumed its snapshot when it took job 31. A remaining job is available, but B needs a new read before it can claim anything.

### Observations

~~~json
[
  [[31,null],"A takes job 31 and advances the version to one. B presents version zero and fails."],
  [[31,32],"B reads version one after A succeeds. Its claim takes the next job."],
  [[31,null],"B takes job 31. A fails on the stale snapshot and job 32 remains available."],
  [[31,null,32],"A reads version one on the retry and claims job 32. The queue now has version two."]
]
~~~

### Transfer

Three workers all read version zero, then claim in order A, B, C. The losers both read again and claim in order B, C. Finally C reads again and claims. List the six results. How many failed attempts does a serial schedule avoid?

### Worked solution

The first round produces 31, null, null. The second produces 32, null. The last claim takes 33. A serial schedule gives each worker a fresh read immediately before its claim and produces 31, 32, 33 with no failure. It avoids three rejected attempts while assigning exactly the same jobs.
