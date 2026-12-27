# Find the pulse that disappeared before dispatch

A controller watches a pulse sensor. Its hardware has a single pending flag. Each arriving pulse sets the flag. If the flag is already set, another pulse leaves it set. The handler clears the flag at the start of each service and takes four microseconds to finish.

Suppose pulses arrive at times 0, 1, 2, 4 and 6 microseconds. The processor starts service immediately when free. At an exact completion time, process arrivals before starting another service.

~~~text
Time    Arrival or action                  Pending after action
 0      Pulse, begin first service                no
 1      Pulse arrives                             yes
 2      Another pulse arrives                     yes
 4      Pulse arrives, begin second service       no
 6      Pulse arrives                             yes
 8      Begin third service                       no
12      Finish third service                      no
~~~

Five pulses produce three services. The arrivals at one, two and four all contribute to the same pending flag. The handler cannot tell how many edges occurred while that flag was already set.

A flag can be adequate for a request to refresh a display. Counting pulses to measure speed requires a different representation. A hardware counter can accumulate the number of edges while the processor is busy, subject to its range and reading rules.

### Predict

If a sixth pulse arrives at time ten, how many services occur after the queue drains?

### Hint

The third service runs from eight to twelve. The extra pulse sets the cleared flag during that interval.

### Answer

**4**. A fourth service starts at time twelve and finishes at time sixteen.

## Keep every event in a bounded queue

Replace the flag with a queue of individual timestamps. Use the same original five arrivals and a four-microsecond service time. The first pulse begins processing immediately.

At times one, two and four the waiting queue grows to three entries just before the second service begins. The arrival at six brings the waiting count back to three. The processor eventually handles every event, finishing the last one at time twenty.

A queue of three waiting positions suffices under the stated arrival ordering. With only two positions, the event at time four would be lost because the two earlier waiting events still occupy both slots.

Storing each timestamp enables a second check. The pulse that arrived at time six finishes at twenty. Its end-to-end latency is fourteen microseconds. Preserving all events can still leave a timing requirement unmet.

### Predict

With an unbounded queue, the original five arrivals and four microseconds per service, when does the pulse arriving at time two finish? Give the time in microseconds.

### Hint

It is the third pulse in arrival order. The first two services finish at four and eight.

### Answer

**12**. Its service begins at eight and lasts four microseconds.

## Simulate a single pending interrupt flag

Implement `dispatch(arrivals, duration)` for strictly increasing nonnegative integer arrival times and a positive integer service duration. A free processor starts immediately. The flag is cleared at service start and holds at most one pending event. Arrivals at a completion time join any pending event before the next service starts. Return the list of all service start times.

### Starter

~~~js
function dispatch(arrivals, duration) {
  return arrivals.slice()
}
~~~

### Test cases

~~~json
[
  [[[0,1,2,4,6],4],[0,4,8]],
  [[[0,1,2,4,6,10],4],[0,4,8,12]],
  [[[0,4,8],4],[0,4,8]],
  [[[1,2,3,10],4],[1,5,10]],
  [[[5,7,8,10,11],3],[5,8,11]],
  [[[],3],[]]
]
~~~

### Hint

Each service groups all remaining arrivals up to and including its finish time into one next service. If the next arrival is later than that finish, start at the arrival time instead.

### Solution

~~~js
function dispatch(arrivals, duration) {
  const starts = []
  let finish = 0
  let i = 0
  while (i < arrivals.length) {
    const start = Math.max(finish, arrivals[i])
    starts.push(start)
    finish = start + duration
    while (i < arrivals.length && arrivals[i] <= start) i++
  }
  return starts
}
~~~

Each start clears every pending arrival up to and including that instant. If the next unhandled pulse arrives during service, its start time becomes the previous finish. If it arrives later, the processor waits for it. The two loops together consume every arrival once.

Compare the number of service starts with the input length. The difference is the number of arrivals merged into earlier requests. For your controller, also compare the longest delay with the deadline for refreshing the display.

## Find the service time that merges two sensor pulses

A sensor generates pulses at times 0, 2, 3, 6, 7 and 11 microseconds. A controller has one pending flag. It clears that flag at the start of each service. Any number of later arrivals can set it again before the service completes.

The team tries four handler durations. The processor can start immediately when idle. If it is busy, a pending request waits for the end of the current service.

A pulse arriving at a completion time joins the pending flag before the next handler starts. This matters when an earlier pulse has already set the flag. Those two arrivals can lead to just one service.

Compare each list of start times with the six original arrivals. Delayed service and missing counts are different effects. A pulse can wait without being merged with another.

### Inputs

~~~json
[
  ["One microsecond",[[0,2,3,6,7,11],1]],
  ["Two microseconds",[[0,2,3,6,7,11],2]],
  ["Three microseconds",[[0,2,3,6,7,11],3]],
  ["Four microseconds",[[0,2,3,6,7,11],4]]
]
~~~

### Predict

With a two-microsecond handler, what is the longest delay from arrival to service start for any pulse?

### Hint

Match the six arrivals with the six start times in order. Subtract each arrival time from its start time.

### Answer

**1**. The delays are zero, zero, one, zero, one and zero microseconds. The longest wait is one microsecond.

### Observations

~~~json
[
  [[0,2,3,6,7,11],"Every pulse starts its own handler immediately. No request waits."],
  [[0,2,4,6,8,11],"The pulses at three and seven wait one microsecond each. All six still get separate services."],
  [[0,3,6,9,12],"The arrivals at two and three share the service that begins at three. Five services remain."],
  [[0,4,8,12],"The arrivals at two and three merge, and so do the arrivals at six and seven. Four services cover six pulses."]
]
~~~

### Transfer

A hardware upgrade replaces the flag with a queue that preserves each pulse. For a three-microsecond handler, give the six service start times and the largest number of pulses waiting at once. Count an arrival at a completion instant before the next service starts.

### Worked solution

The queue starts handlers at 0, 3, 6, 9, 12 and 15. At time three, the arrivals at two and three are both waiting just before service starts. At time seven, the pulses at six and seven are waiting while the pulse from three is in service. The maximum waiting count is two. A two-entry waiting queue suffices for this trace.
