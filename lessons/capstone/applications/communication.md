# Rebuild a chart from an event log

A classmate receives a chart with the claim that the waiting queue peaked at three people. The accompanying log records anonymous rider arrivals and boarding events in processing order.

~~~text
Minute    Event     Rider
   0      arrive      A
   1      arrive      B
   2      arrive      C
   2      board       A
   2      board       B
   4      arrive      D
   5      board       C
   5      board       D
~~~

Start with an empty queue. After each event, add the arriving rider or remove the boarding rider. The queue counts are 1, 2, 3, 2, 1, 2, 1 and 0. The maximum is three immediately after C arrives.

A chart that records only the final count at each minute would show counts of one, two, one, two and zero. Its peak would be two. Both calculations use the same data but answer different questions.

A reproducible report needs the measurement rule beside the chart. Here it should specify that the maximum is taken after every individual event in recorded order. Keep the raw events so another student can produce either summary.

### Predict

How many people were waiting immediately after the final event at minute two?

### Hint

Three people had arrived by minute two. Two boarded by the end of that minute.

### Answer

**1**. C remains in the queue after A and B board.

## Check the area under the queue curve

Between minutes zero and one, one person waits. Between one and two, two people wait. Between two and four, one waits. Between four and five, two wait.

The area under the queue curve is 1 × 1 + 2 × 1 + 1 × 2 + 2 × 1 = 7 rider-minutes. All four riders board by the end. Their individual waiting times are two, one, three and one minutes, totaling seven as well.

This gives an independent way to verify the chart. Integrate the count over time and compare with the sum of recorded stays. A short-lived peak at a timestamp has zero duration, so it affects the maximum but contributes no area by itself.

If some riders are waiting at the cutoff, include the duration of their partial stays in the area check. Label those stays as incomplete in the table of individual outcomes.

### Predict

What is the mean wait in minutes over the four boarded riders?

### Hint

Divide the seven rider-minutes by four riders.

### Answer

**1.75**. All four stays are complete, and their total duration is seven minutes.

## Reconstruct queue statistics from ordered events

Write `replay(events, cutoff)` for [time, action, id] events in nondecreasing time order, all between zero and cutoff inclusive. The actions are `"arrive"` and `"board"`. Start empty. Return [peak waiting count after any event, total rider-minutes through cutoff, final waiting count]. Return null if an ID arrives twice or boards without waiting.

### Starter

~~~js
function replay(events, cutoff) {
  return [events.length, 0, 0]
}
~~~

### Test cases

~~~json
[
  [[[[0,"arrive","A"],[1,"arrive","B"],[2,"arrive","C"],[2,"board","A"],[2,"board","B"],[4,"arrive","D"],[5,"board","C"],[5,"board","D"]],5],[3,7,0]],
  [[[[1,"arrive","A"],[3,"arrive","B"]],5],[2,6,2]],
  [[[[1,"arrive","X"],[1,"board","X"]],2],[1,0,0]],
  [[[[2,"board","A"]],4],null],
  [[[[1,"arrive","A"],[2,"board","A"],[3,"arrive","A"]],4],null],
  [[[],10],[0,0,0]]
]
~~~

### Hint

Accumulate area using the waiting count before the next event. Track both all IDs seen and those currently waiting. Include the final interval up to cutoff.

### Solution

~~~js
function replay(events, cutoff) {
  const seen = new Set()
  const waiting = new Set()
  let peak = 0
  let area = 0
  let previous = 0
  for (const [time, action, id] of events) {
    area += waiting.size * (time - previous)
    previous = time
    if (action === "arrive") {
      if (seen.has(id)) return null
      seen.add(id)
      waiting.add(id)
    } else if (!waiting.delete(id)) {
      return null
    }
    peak = Math.max(peak, waiting.size)
  }
  area += waiting.size * (cutoff - previous)
  return [peak, area, waiting.size]
}
~~~

The waiting set records the current population. The seen set detects repeated identities even after boarding. An event at the same time as its predecessor changes the population without adding area.

For the capstone, publish a tiny example log with expected output from this function. Ask a reviewer to trace the equal-time events manually and verify the peak and area before comparing larger simulation runs.

## Reproduce a queue peak when events share a timestamp

A shuttle log shows riders A and B already waiting before minute four. At minute four both board and two new riders, C and D, arrive. C boards at six. D remains in the queue at the cutoff of eight.

The first three logs use the same events and timestamps. Only their order within minute four changes. Each event can produce a new peak even when no time elapses between two adjacent events.

The accumulated waiting time is the area under the queue length over time. Exchanging simultaneous events leaves that area fixed as long as the queue is valid and has the same membership afterward.

The fourth log contains an error. A reproducible report must detect an impossible boarding rather than quietly subtracting a rider who never joined the queue.

### Inputs

~~~json
[
  ["Board before arrivals",[[[1,"arrive","A"],[2,"arrive","B"],[4,"board","A"],[4,"board","B"],[4,"arrive","C"],[4,"arrive","D"],[6,"board","C"]],8]],
  ["Interleave the events",[[[1,"arrive","A"],[2,"arrive","B"],[4,"arrive","C"],[4,"board","A"],[4,"arrive","D"],[4,"board","B"],[6,"board","C"]],8]],
  ["Arrivals before boarding",[[[1,"arrive","A"],[2,"arrive","B"],[4,"arrive","C"],[4,"arrive","D"],[4,"board","A"],[4,"board","B"],[6,"board","C"]],8]],
  ["Repeat a boarding",[[[1,"arrive","A"],[2,"arrive","B"],[4,"board","A"],[4,"board","B"],[4,"arrive","C"],[4,"arrive","D"],[6,"board","A"]],8]]
]
~~~

### Predict

For any valid log here, how many rider-minutes would accumulate if the cutoff were extended to ten with no further events?

### Hint

Only D is waiting at the original cutoff. Add the area contributed by that one rider over two more minutes.

### Answer

**13**. The first eight minutes contribute eleven rider-minutes. D adds two more while waiting through minute ten.

### Observations

~~~json
[
  [[2,11,1],"The old queue empties before the new one forms. The peak is two and D contributes four rider-minutes."],
  [[3,11,1],"C joins before A leaves, temporarily raising the count to three. No extra waiting time accumulates at that instant."],
  [[4,11,1],"All four riders are briefly present. The area and final waiting count agree with the other valid logs."],
  [null,"A already boarded at minute four. The second boarding cannot remove a waiting rider."]
]
~~~

### Transfer

A colleague publishes only the final waiting count after each minute. Can their chart distinguish the first three trials? Give a measurement rule and a data field that would let another person reproduce the event-level peak.

### Worked solution

Each log ends minute four with C and D waiting, so all three charts coincide at every minute. Keep a sequence number for events sharing a timestamp and publish the events in that order. Define the peak as the largest waiting count immediately after any individual event. Then a reader can reproduce the respective peaks of two, three and four.
