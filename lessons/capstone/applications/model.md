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

## Measure the value of arriving exactly at departure time

A student transfers at Quad. Two people are already ahead at the moment the student arrives. Each shuttle has two free seats and takes four minutes to reach Lab. Departures are scheduled for minutes 6, 8, 10, 14 and 18.

The queue count already reflects any earlier departures. For each possible arrival, begin with two people ahead and ignore vehicles that have left. The first eligible vehicle serves those two riders. The second can carry the student.

Vary the student’s arrival by a few minutes. The boarding time can jump when the student misses an eligible departure. A one-minute delay can move the trip to a later vehicle even though the ride itself takes exactly the same time.

The returned value is arrival at Lab. Subtract four to recover the boarding time and subtract the student’s arrival at Quad to find the transfer wait.

### Inputs

~~~json
[
  ["Reach Quad at seven",[7,2,[6,8,10,14,18],2,4]],
  ["Reach Quad at eight",[8,2,[6,8,10,14,18],2,4]],
  ["Reach Quad at nine",[9,2,[6,8,10,14,18],2,4]],
  ["Reach Quad at eleven",[11,2,[6,8,10,14,18],2,4]]
]
~~~

### Predict

How many minutes of transfer waiting does the student save by reaching Quad at eight instead of nine?

### Hint

Subtract the four-minute ride from each destination time. Then subtract the corresponding time of arrival at Quad.

### Answer

**3**. Arriving at eight gives a wait of 10 − 8 = 2 minutes. Arriving at nine gives a wait of 14 − 9 = 5 minutes. The earlier arrival saves three minutes of waiting.

### Observations

~~~json
[
  [14,"The vehicle at six has gone. The two earlier riders board at eight and the student boards at ten."],
  [14,"An arrival exactly at departure time is eligible. The student still boards at ten."],
  [18,"The first eligible vehicle is now at ten. The student must wait for the one at fourteen."],
  [22,"The two people ahead fill the vehicle at fourteen. The student boards the last listed departure at eighteen."]
]
~~~

### Transfer

The student reaches Quad at nine and must arrive at Lab by minute fourteen. How many free seats per shuttle are needed at minimum? Would the same capacity meet the deadline for an arrival at eleven?

### Worked solution

To arrive by fourteen, the student must board by ten. With two riders ahead, the shuttle at ten needs at least three free seats. At eleven that shuttle has already departed. Even with an empty vehicle at fourteen the ride ends at eighteen, so increasing capacity alone cannot meet the deadline in that case.
