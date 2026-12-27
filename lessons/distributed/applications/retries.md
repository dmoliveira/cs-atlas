# Protect a job from a worker that wakes up late

A worker claims a job for five seconds. This temporary permission is called a lease. If the worker stops responding, the dispatcher can issue a fresh lease so another worker can finish the task.

At time zero A receives job 42 with generation one. A pauses after preparing its result. At time five the lease expires. B receives the same job with generation two. At time six A resumes and tries to save its result.

A check made only when A started working cannot protect the final write. The destination can instead require a generation number and compare it with the latest issued generation in the same transaction as the effect. A’s write is rejected.

~~~text
Time    Event                          Current generation
 0      A claims job 42                        1
 5      B claims job 42                        2
 6      A submits generation 1                 2
 7      B submits generation 2                 2
~~~

When B’s result is accepted, mark the job complete in the same transaction. If the reply disappears and B tries again, the completed record lets the destination return the previous outcome without applying the work twice.

The generation protects against stale workers. The completed record protects against repeated submissions by the current worker. Both fields must survive a restart.

### Predict

A third worker obtains generation three before B submits its result. How many of the pending submissions by A and B may now apply an effect?

### Hint

Neither pending submission carries the latest generation number.

### Answer

**0**. The destination must reject both writes. Only a submission with generation three can complete the job now.

## Test the boundary between a record and an effect

Suppose a job adds one credit to a student’s account. The queue and the account ledger are separate systems. If the dispatcher saves a completed record before contacting the ledger, a crash between those steps can leave the student without credit.

Reversing the order has its own failure. The ledger can apply the credit and the dispatcher can fail before marking the job complete. A replay can then apply a second credit.

One design stores the job ID alongside the ledger entry under a uniqueness constraint. Within one transaction the ledger checks the identifier, applies the credit once and records the resulting balance. On a retry it returns the saved result for that job. The dispatcher can reconstruct completion from this durable evidence.

For the queue project, make the simulated effect a list of committed job IDs. Compare that list with the completed set after each crash and retry. Any mismatch reveals a missing or duplicated operation.

### Predict

A ledger accepts a job once and its reply is lost. The client sends three more requests with the same ID. With the transactional check in place, how many credits have been applied for that job?

### Hint

The entry already exists when the first retry arrives.

### Answer

**1**. All three retries return the result recorded for the original operation. The ledger made one change.

## Reject expired ownership and repeated effects

Implement `commits(events)` to simulate one job. Each event is `["issue"]` for a new generation or `["save", generation]` for a submission. Generations begin at one. Ignore issues after completion. Return a Boolean for each submission indicating whether it applied the effect. A save must carry the latest issued generation and the job must still be incomplete.

### Starter

~~~js
function commits(events) {
  return events.filter(event => event[0] === "save").map(() => true)
}
~~~

### Test cases

~~~json
[
  [[[["issue"],["issue"],["save",1],["save",2],["save",2]]],[false,true,false]],
  [[[["save",1],["issue"],["save",1]]],[false,true]],
  [[[["issue"],["save",2],["save",1],["issue"],["save",2]]],[false,true,false]],
  [[[["issue"],["issue"],["issue"],["save",2],["save",1]]],[false,false]],
  [[[["issue"],["issue"]]],[]],
  [[[["save",0]]],[false]]
]
~~~

### Hint

Track the generation and completion flag independently. Version zero represents a job that has never been issued.

### Solution

~~~js
function commits(events) {
  let current = 0
  let done = false
  const results = []
  for (const [action, generation] of events) {
    if (action === "issue") {
      if (!done) current++
    } else {
      const applied = !done && current > 0 && generation === current
      if (applied) done = true
      results.push(applied)
    }
  }
  return results
}
~~~

At most one submission can change the completed flag from false to true. Once it does, no subsequent event can restore permission to commit. In a real system the update and effect must share the same atomic boundary or an equivalent deduplication mechanism at the destination.

This simulator represents expiry by issuing a new generation. To model a strict time deadline too, add the expiration time to the state and require the destination to check it before accepting a submission.

## Distinguish a late result from a repeated submission

A render service issues generation one of a job. A timeout leads to generation two. The workers may both finish, and the second worker may submit the same result again after losing its acknowledgment.

At each save the service checks whether the result belongs to the latest issued generation and whether the job is incomplete. The first successful save records completion. Further issues for that job are ignored.

Compare the first two trials. They contain the same two issued generations and the same three submissions. A change in arrival order moves the successful save to a different position in the output.

The last trials move an issue across a save. An issue just before a save can invalidate it. An issue just after a successful save has no effect. The commit decision depends on both the generation and the completion flag.

### Inputs

~~~json
[
  ["Old worker arrives first",[[["issue"],["issue"],["save",1],["save",2],["save",2]]]],
  ["New worker arrives first",[[["issue"],["issue"],["save",2],["save",1],["save",2]]]],
  ["Another timeout before saving",[[["issue"],["issue"],["issue"],["save",2],["save",3],["save",3]]]],
  ["Another timeout after saving",[[["issue"],["issue"],["save",2],["issue"],["save",3],["save",3]]]]
]
~~~

### Predict

Replay the third trial without either submission from generation three. How many effects have been applied after a further submission from generation two?

### Hint

Rejection leaves the job incomplete. Check which generation is still current when the older worker retries.

### Answer

**0**. Generation three remains current even without a result. Both submissions from two are stale, so the service has applied no effect.

### Observations

~~~json
[
  [[false,true,false],"Generation one is stale. The first submission of two completes the job and the retry finds it complete."],
  [[true,false,false],"The first submission commits. Both later submissions are rejected after completion."],
  [[false,true,false],"Issuing generation three invalidates two. Only the first save from three applies."],
  [[true,false,false],"The save from two closes the job. The attempted issue of three is ignored."]
]
~~~

### Transfer

An acknowledgment is lost after the second trial’s first save. The worker repeats the request and receives false. Can it tell from that reply alone whether its earlier save succeeded? Design a more informative response that keeps the effect single.

### Worked solution

False could also mean that the generation was stale from the start. Record the winning generation and the committed result together with the completion flag. A repeat from the winner can then receive the saved success receipt without applying the effect again. A submission from a different generation can receive a distinct stale or already-completed response.
