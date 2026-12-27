# Allocate credits to two job producers

Two clients submit work to a queue with room for six jobs. A job occupies capacity until its processing finishes, including while it is held by a worker. The server grants three credits to each client. A credit permits one submission.

Client A sends three jobs and client B sends one. Four jobs are outstanding. B still has two unused credits. The server cannot safely grant A another credit just because two positions appear empty. B could use its remaining credits at any time.

~~~text
Event              A credits   B credits   Outstanding
Initial                3           3             0
A sends 3              0           3             3
B sends 1              0           2             4
A job finishes         1           2             3
A sends 1              0           2             4
~~~

The total of unused credits and outstanding jobs stays at six. Submitting converts a credit into a job. Completing converts a job back into a credit for its producer. Moving work from the waiting list to a worker changes neither quantity.

The protocol limits the amount of work the clients can keep in flight. When a client runs out of credits, it must wait or decide how to handle new requests locally.

### Predict

After the last row, B sends two jobs and one A job finishes. Enter A’s unused credits, B’s unused credits and the number of outstanding jobs.

### Hint

B spends its remaining credits. One completion returns one credit to A.

### Answer

**1, 0, 5**. Six jobs were outstanding after B’s submissions. A completion leaves five and restores one credit to A.

## Account for credits traveling over a slow connection

Imagine the server sends a replacement credit when a job completes. The message takes several seconds to arrive. During that interval the job has gone and the producer cannot yet spend the replacement.

Track the credit in transit as a separate quantity. The sum of spendable credits, outstanding jobs and credits in transit still equals capacity. The apparent gap between the first two quantities represents permissions on their way to clients.

If a credit message can be repeated, the client needs a way to recognize a duplicate. For instance, it can track the highest cumulative grant it has received from a particular server session. Receiving the same cumulative count twice adds no permission on the second delivery.

A delayed credit can temporarily leave capacity idle. A duplicated credit can violate the capacity bound. In the simulator, test delayed and repeated deliveries as different events.

### Predict

Capacity is ten. Four jobs are outstanding and producers have three spendable credits. How many credits are in transit if the conservation rule holds?

### Hint

Subtract both known quantities from the total capacity.

### Answer

**3**. Four outstanding jobs and three unused credits account for seven positions, leaving three in transit.

## Check a credit trace for the first invalid action

Write `firstError(grants, events)` for initial credit counts by producer index. Each event is [producer, action] with action `"send"`, `"finish"` or `"deliver"`. Sending spends one available credit. Finishing moves one outstanding job into a credit in transit. Delivering makes one in-transit credit spendable. Return the first invalid event index, or −1 if every event is possible.

### Starter

~~~js
function firstError(grants, events) {
  return -1
}
~~~

### Test cases

~~~json
[
  [[[1],[[0,"send"],[0,"finish"],[0,"deliver"],[0,"send"]]],-1],
  [[[1],[[0,"send"],[0,"finish"],[0,"send"]]],2],
  [[[1,1],[[0,"send"],[1,"finish"]]],1],
  [[[2],[[0,"deliver"]]],0],
  [[[1],[[0,"send"],[0,"finish"],[0,"deliver"],[0,"deliver"]]],3],
  [[[0,1],[[0,"send"]]],0]
]
~~~

### Hint

Each producer needs three counts in a cycle. For every event, check that its source has a unit before transferring it to the next count.

### Solution

~~~js
function firstError(grants, events) {
  const state = grants.map(count => [count, 0, 0])
  const sources = ["send", "finish", "deliver"]
  for (let i = 0; i < events.length; i++) {
    const [producer, action] = events[i]
    const counts = state[producer]
    const from = sources.indexOf(action)
    if (counts[from] === 0) return i
    counts[from]--
    counts[(from + 1) % 3]++
  }
  return -1
}
~~~

For each legal event the sum for that producer stays fixed. The guard prevents a negative count, which would allow the model to invent capacity. The function checks quantities only. Two distinct completions and a repeated completion could have identical counts, so a production ledger also needs job identities.

In the queue project, draw the three counts as adjacent bars and pause on the first rejected event. The bar that has reached zero explains why that action cannot proceed.
