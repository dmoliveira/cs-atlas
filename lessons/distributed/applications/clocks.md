# Find which update a worker could have observed

A dispatcher D sends an assignment to worker A. Independently, worker B records a completion. The tasks are unrelated. We want to know whether A’s next event could have depended on B’s completion.

Use a vector with entries for D, A and B in that order. Begin every process at [0, 0, 0]. A local event increments its own entry. A send increments the sender’s entry and attaches a copy of the vector. On receipt, take the maximum in each position, then increment the receiver’s entry.

~~~text
Event                            Vector at that event
D sends assignment                  [1, 0, 0]
B records completion                [0, 0, 1]
A receives assignment               [1, 1, 0]
A starts processing                 [1, 2, 0]
B sends completion to A             [0, 0, 2]
A receives B’s completion           [1, 3, 2]
~~~

A’s start has zero in B’s position. There is no message path in this trace from B’s completion to that start. The two events are concurrent in the causal sense, so a physical clock could still place one before the other.

After receipt, A’s history includes both B events. It also retains the dispatcher’s assignment. Taking a maximum preserves already known history when a new message contains less information about another process.

### Predict

A now sends a report to D. What three entries travel with that message in dispatcher, A, B order?

### Hint

A starts from [1, 3, 2]. Sending is a local event at A.

### Answer

**1, 4, 2**. Only A’s entry changes before the message is copied.

## Test two events for causal order

For two different events X and Y, compare all corresponding entries. If every entry of X is at most the corresponding entry of Y and at least one is smaller, X precedes Y in the modeled causal order.

Compare [1, 2, 0] and [0, 0, 1]. The first has larger dispatcher and A entries. The second has a larger B entry. There is no consistent direction across the three comparisons.

Compare [1, 2, 0] and [1, 3, 2] instead. The second contains all the first event’s history and additional steps. The first happened before the second under this vector clock protocol.

Summing the entries would give three and one for the first comparison. That ordering hides the incompatible histories. In a queue trace, preserve the vector when investigating whether a worker received a cancellation before beginning the task.

### Predict

Can the vector [2, 1, 4] causally precede [3, 2, 3] under these rules? Answer yes or no.

### Hint

Compare the third entry as well as the first two.

### Answer

**no**. The third entry decreases from four to three. The second vector lacks part of the history represented by the first.

## Label events in a three-worker trace

Implement `stamps(size, events)` for a positive number of processes indexed from zero. Each event is [process] for a local event or [process, earlierIndex] for receiving a message stamped at an earlier event. An event’s final vector can be attached to any number of messages without another tick. Return a separate vector snapshot for every event.

### Starter

~~~js
function stamps(size, events) {
  const state = Array(size).fill(0)
  return events.map(([process]) => {
    state[process]++
    return state.slice()
  })
}
~~~

### Test cases

~~~json
[
  [[3,[[0],[2],[1,0],[1],[2],[1,4]]],[[1,0,0],[0,0,1],[1,1,0],[1,2,0],[0,0,2],[1,3,2]]],
  [[2,[[0],[1,0],[0,1]]],[[1,0],[1,1],[2,1]]],
  [[2,[[0],[0],[1,1],[1,0]]],[[1,0],[2,0],[2,1],[2,2]]],
  [[1,[[0],[0],[0,0]]],[[1],[2],[3]]],
  [[3,[[0],[1,0],[2,0]]],[[1,0,0],[1,1,0],[1,0,1]]],
  [[3,[]],[]]
]
~~~

### Hint

Keep a separate current vector for each process. Merge a message into only the receiving process and store a copy after incrementing its entry.

### Solution

~~~js
function stamps(size, events) {
  const current = Array.from({ length: size }, () => Array(size).fill(0))
  const history = []
  for (const [process, source] of events) {
    const clock = current[process]
    if (source !== undefined) {
      const message = history[source]
      for (let i = 0; i < size; i++) {
        clock[i] = Math.max(clock[i], message[i])
      }
    }
    clock[process]++
    history.push(clock.slice())
  }
  return history
}
~~~

Copying each vector keeps earlier events stable. In the third test a delayed message arrives after a newer one from the same origin. The receiver retains the larger count and increments its own entry.

A vector costs one counter per process. For a fixed group this is a practical way to explore causal histories. For a larger group, consider the cost of sending and storing these counters before choosing what to log.

## Reconstruct what a message tells its receiver

Three processes exchange messages. Process zero records a local event. Process one does the same independently. Process two then receives a message from event zero. Finally process one receives a message from process two.

A vector entry counts how many events from that process are known to the event being stamped, including its own local tick. After the first four events, process one knows about all three processes. Process zero still knows only its own first event.

Vary the fifth event at process zero. It can be local, or it can receive a message carrying an earlier stamp. The sender can send an old snapshot even if it has since learned more.

Read the last vector of each trial as a record of the knowledge that reached zero. A later delivery time alone says little about the contents of a message.

### Inputs

~~~json
[
  ["Local event",[3,[[0],[1],[2,0],[1,2],[0]]]],
  ["Early message from one",[3,[[0],[1],[2,0],[1,2],[0,1]]]],
  ["Message from two",[3,[[0],[1],[2,0],[1,2],[0,2]]]],
  ["Later message from one",[3,[[0],[1],[2,0],[1,2],[0,3]]]]
]
~~~

### Predict

In the final trial, process zero next receives the older message from event one. Enter the three components of the new stamp in process order.

### Hint

Merge [2, 2, 1] with [0, 1, 0] using componentwise maxima. Then count the receive as an event at zero.

### Answer

**3, 2, 1**. Every component of the older message is already covered by the receiver’s vector. Only the new receive advances a counter, taking the first component to three.

### Observations

~~~json
[
  [[[1,0,0],[0,1,0],[1,0,1],[1,2,1],[2,0,0]],"The last event advances zero’s own counter only. It has learned nothing from the other two processes."],
  [[[1,0,0],[0,1,0],[1,0,1],[1,2,1],[2,1,0]],"The older snapshot contributes one event from process one and no knowledge of two."],
  [[[1,0,0],[0,1,0],[1,0,1],[1,2,1],[2,0,1]],"The message brings news of process two. Its record of zero’s initial event is already known locally."],
  [[[1,0,0],[0,1,0],[1,0,1],[1,2,1],[2,2,1]],"Process zero learns about both events at one and indirectly about the event at two."]
]
~~~

### Transfer

Compare event three with event four in the third trial. Are the two events causally ordered? Give a pair of vector components that proves your answer and identify the shared earlier event.

### Worked solution

The vectors are [1, 2, 1] and [2, 0, 1]. Event three knows more about process one, while event four knows more about process zero. Neither vector is componentwise below the other, so the two events are concurrent. Both received the stamp [1, 0, 1] from event two. Sharing a cause does not force an order between its effects.
