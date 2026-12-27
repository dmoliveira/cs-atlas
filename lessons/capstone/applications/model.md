# Connect a route prediction to a full shuttle

A student arrives at Gate at minute two. The planner finds two ways to reach Library. A direct shuttle leaves at minute eight and takes nine minutes. An indirect shuttle leaves at minute three and takes four minutes to reach Quad.

At Quad the connecting shuttle departs at minutes seven, twelve and seventeen. Each vehicle has two free seats. The trip from Quad to Library takes three minutes. A rider arriving at a departure time can board that vehicle if a seat is available.

Without other passengers the student reaches Quad at seven and boards immediately. The arrival at Library is minute ten. The direct trip arrives at seventeen.

Now add two riders already waiting at Quad, arriving at minutes five and six. They take both seats on the seven-minute departure. The student stays in the queue and boards at twelve, reaching Library at fifteen.

Add two more riders who arrive at Quad before the student. Four earlier arrivals fill both the seven- and twelve-minute vehicles. The student now reaches Library at twenty. The direct route wins.

A route model that includes only link travel times predicts the same answer in all three cases. The queue model explains exactly when the recommendation changes.

### Predict

With three earlier riders at Quad, what is the student’s arrival minute at Library via Quad?

### Hint

The first shuttle serves two earlier riders. The second has room for the remaining earlier rider and the student.

### Answer

**15**. The student boards at minute twelve and travels for three minutes.

## Sweep a boundary that changes the route choice

Assume all earlier riders arrive before minute seven and no further riders enter the queue. The student’s position is the number of earlier arrivals plus one.

With two seats per vehicle, positions one and two depart at seven. Positions three and four depart at twelve. Positions five and six depart at seventeen. The indirect arrival time increases in steps of five minutes.

The direct shuttle reaches Library at seventeen. With up to three earlier riders, the indirect arrival is ten or fifteen and wins. With four or more earlier riders, the direct trip is faster as long as it still has space.

If transfers require a minute to walk between stops, the student reaches the boarding queue at eight. Even with no earlier riders the first departure is now unavailable. The model needs an explicit rule for how a transfer changes the arrival event.

### Predict

With the original zero-minute transfer, what is the smallest number of earlier riders that makes the direct shuttle faster?

### Hint

Find the first position assigned to the seventeen-minute departure from Quad.

### Answer

**4**. Four earlier riders put the student in position five. The indirect arrival becomes twenty.

## Compute a transfer arrival with a known queue

Write `connection(arrival, ahead, departures, seats, travel)` for a rider reaching a stop at arrival. The argument `ahead` gives the number of people in front of that rider at that moment. It already accounts for earlier departures. Each departure at or after arrival has seats free. Return the rider’s destination arrival time, or null if no listed departure can take them. Use sorted departures and positive integer seats.

### Starter

~~~js
function connection(arrival, ahead, departures, seats, travel) {
  const next = departures.find(t => t >= arrival)
  return next === undefined ? null : next + travel
}
~~~

### Test cases

~~~json
[
  [[7,0,[7,12,17],2,3],10],
  [[7,3,[7,12,17],2,3],15],
  [[7,4,[7,12,17],2,3],20],
  [[7,6,[7,12,17],2,3],null],
  [[8,0,[7,12,17],2,3],15],
  [[10,1,[0,5,10,15],1,2],17],
  [[4,0,[],3,2],null]
]
~~~

### Hint

Ignore departures before the rider arrives. For each later vehicle, either the rider fits behind the current queue or the vehicle removes seats people from ahead.

### Solution

~~~js
function connection(arrival, ahead, departures, seats, travel) {
  for (const time of departures) {
    if (time < arrival) continue
    if (ahead < seats) return time + travel
    ahead -= seats
  }
  return null
}
~~~

The strict comparison is important. If two riders are ahead and the vehicle has two seats, the student is third and must wait. An absent connection is represented explicitly rather than as a zero-minute journey.

For the capstone map, pair the graph’s path calculation with a queue trace at each transfer. Check whether a nominally short path remains feasible under the published timetable and capacity.
