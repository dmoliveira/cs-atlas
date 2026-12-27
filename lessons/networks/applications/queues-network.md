# What happens when a packet arrives exactly as another leaves?

A router serves one packet at a time. Each service takes three milliseconds. Two more packets may wait in a buffer. At time zero, four packets arrive in the order A, B, C and D.

A begins immediately, B and C occupy both waiting slots and D is dropped. A fifth packet E arrives at time three. To decide what happens, specify the order of events sharing a timestamp.

Process completions before arrivals. At time three, A leaves and B begins service. C moves to the front of the waiting line. The free slot can now hold E. The line is still full, but no further packet has been dropped.

~~~text
Time    Active    Waiting     Newly dropped
  0       A        B, C              D
  3       B        C, E             none
  6       C         E               none
  9       E        none             none
 12      none      none             none
~~~

If arrivals were processed before completions, E would encounter a full buffer. Both policies are internally consistent, but the test trace must use the same one as the simulator.

When studying bursty arrivals, an average rate can hide the exact event that causes a drop. Record the number already in service and the number waiting separately.

### Predict

The same router receives packets at times 0, 0, 0, 2, 3 and 3. Process completions first. How many packets are dropped?

### Hint

Three packets fit in the system including the one being served. Only one leaves at time three.

### Answer

**2**. The arrival at two is dropped. The first arrival at three uses the newly freed slot and the second arrival at three is dropped.

## Use departure times to represent the queue

For fixed service time and first-in, first-out order, an admitted packet’s completion time can be computed at arrival. It starts at the later of its own arrival and the last scheduled completion. Add one service interval.

Keep the completion times of accepted packets that have not left. At an arrival, remove every time at or before that instant. The number left includes the packet currently in service. The packet can enter if that total is below one plus the number of waiting slots.

An initially empty queue has no scheduled departure. Its first packet starts at its arrival time. With service duration three, the next completion is three milliseconds later. If another arrives after a long quiet period, it should not inherit a delay from the earlier burst.

This representation makes a useful invariant visible. Completion times remain ordered because each new packet starts no earlier than the last scheduled completion. A pointer can advance past the completed prefix without moving entries in the array.

### Predict

A queue has no waiting slots and service time four. Packets arrive at 0, 1, 4 and 8. Enter the number of accepted packets and the final completion time.

### Hint

Only an idle server accepts an arrival. At each boundary, remove the completed packet before testing capacity.

### Answer

**3, 12**. The first packet starts at zero. The arrival at one is dropped. The packets at four and eight start immediately, with the last finishing at twelve.

## Simulate a queue with finite waiting space

Write `admit(arrivals, service, slots)` for nondecreasing arrival times, positive service duration and a nonnegative integer number of waiting slots. Return [completion times of accepted packets, drop count]. Use completion before arrival for equal times.

### Starter

~~~js
function admit(arrivals, service, slots) {
  const ends = []
  let dropped = 0, head = 0
  for (const time of arrivals) {
    while (head < ends.length && ends[head] < time) head++
    if (ends.length - head >= slots + 1) dropped++
    else ends.push(Math.max(time, ends.at(-1) ?? time) + service)
  }
  return [ends, dropped]
}
~~~

### Test cases

~~~json
[
  [[[0,0,0,2,3,3],3,2],[[3,6,9,12],2]],
  [[[0,1,4,8],4,0],[[4,8,12],1]],
  [[[0,0,0],2,1],[[2,4],1]],
  [[[2,20],3,0],[[5,23],0]],
  [[[],2,2],[[],0]]
]
~~~

### Hint

At an exact boundary the old packet has already departed. Include that equality when advancing the head.

### Solution

~~~js
function admit(arrivals, service, slots) {
  const ends = []
  let dropped = 0, head = 0
  for (const time of arrivals) {
    while (head < ends.length && ends[head] <= time) head++
    if (ends.length - head >= slots + 1) dropped++
    else ends.push(Math.max(time, ends.at(-1) ?? time) + service)
  }
  return [ends, dropped]
}
~~~

The head advances at most once per accepted packet. Every arrival needs one capacity check, so total work is linear in the number of arrivals. Keeping all the end times also provides the trace returned to the caller.

In the project, compare admitted and dropped counts against the input count. A missing packet at the receiver can now be traced either to a recorded drop or to an arrival that is still pending.
