# Schedule talks when the room needs a reset

A room takes ten minutes to reset after each talk. A session that ends at 10:20 leaves the room ready at 10:30. A second session starting at 10:25 would be too early even though the speaking times do not overlap.

Store all times as minutes after 10:00. Include the reset time in each talk’s occupied interval. Then apply earliest finish to the adjusted endpoints.

~~~text
Talk     Start     End     Ready again
 A          0       20          30
 B         20       35          45
 C         30       50          60
 D         45       55          65
 E         60       75          85
~~~

Take A first. B begins before the room is ready. C fits exactly at minute thirty. D overlaps C’s occupied interval. E fits at minute sixty. This gives A, C and E.

To justify the rule, take a maximum-cardinality schedule. If its first talk is different, replacing that talk with the earliest ready time cannot make the next start infeasible. The replacement preserves the number of talks. Apply the same argument to the remaining candidates.

For this problem the room can finish resetting after the last talk without affecting the score. A hard closing time that includes cleanup would also require removing candidates whose ready time exceeds the deadline.

### Predict

With the same talks and a five-minute reset, how many talks does the earliest-ready schedule contain?

### Hint

A leaves the room ready at 25. C leaves it ready at 55. Check which later sessions fit.

### Answer

**3**. A, C and E still fit. B begins too soon after A and D begins before C has finished.

## Allow the reset to depend on equipment

Now a presentation with a demonstration needs a long reset. A short lecture can leave the room ready immediately. The reset depends only on the preceding talk.

Suppose one talk starts at minute zero and ends at ten with a twenty-minute reset. Another begins at five and ends at fifteen with no reset. Two later sessions occupy [15, 20) and [20, 25) with no reset.

Sorting by speaking end picks the ten-minute talk first. The room stays busy until minute thirty and the schedule contains one talk. Sorting by ready time instead picks the second talk and both later sessions, for three talks.

The exchange argument still applies because each occupied interval has a fixed right endpoint. If the reset depends on the pair of talks, a single right endpoint may no longer represent compatibility with every successor. In that case the proof needs a different model.

### Predict

In the equipment example, how many talks fit if the first talk’s reset is shortened to five minutes and it is chosen first?

### Hint

The first talk now releases the room at minute fifteen. Check the two sessions beginning at fifteen and twenty.

### Answer

**3**. Both later sessions fit exactly. The first talk and those two form a maximum schedule.

## Select talks by the time the room becomes available

Implement `schedule(talks)` for [start, end, reset] triples with nonnegative times, positive durations and nonnegative resets. Return the selected original indices in chronological order. Choose the earliest ready time among compatible talks, breaking ties by smaller original index. The room is available at time zero.

### Starter

~~~js
function schedule(talks) {
  const chosen = []
  let end = 0
  for (let i = 0; i < talks.length; i++) {
    if (talks[i][0] >= end) {
      end = talks[i][1]
      chosen.push(i)
    }
  }
  return chosen
}
~~~

### Test cases

~~~json
[
  [[[[0,20,10],[20,35,10],[30,50,10],[45,55,10],[60,75,10]]],[0,2,4]],
  [[[[0,10,20],[5,15,0],[15,20,0],[20,25,0]]],[1,2,3]],
  [[[[5,9,0],[0,5,0],[9,12,0]]],[1,0,2]],
  [[[[0,3,2],[1,5,0],[5,7,0]]],[0,2]],
  [[[[0,2,5],[2,4,0],[4,6,0]]],[1,2]],
  [[[]],[]]
]
~~~

### Hint

Compute an adjusted end for each original index. Sort the indices, then track when the room will next be free.

### Solution

~~~js
function schedule(talks) {
  const ready = talks.map(([, end, reset]) => end + reset)
  const order = [...talks.keys()].sort((a, b) => ready[a] - ready[b] || a - b)
  let free = 0
  const chosen = []
  for (const i of order) {
    if (talks[i][0] >= free) {
      chosen.push(i)
      free = ready[i]
    }
  }
  return chosen
}
~~~

The sort preserves a reproducible tie rule while keeping the original input intact. Each accepted talk advances the room’s ready time. A rejected talk cannot become feasible later because the ready time never decreases.

Sorting takes order n log n work with a comparison sort. The scan is linear. To verify the project, enumerate subsets for small inputs and compare their largest feasible size with the number of returned indices.

## Find the reset that changes the chosen timetable

A conference planner has five proposed talks in a single room. Talk zero is a demonstration that runs from minute zero to four. Its cleanup time depends on which equipment the speaker brings. The other talks have no cleanup.

Talk two begins at minute four and ends at six. Talk three starts at six, followed by talk four at eight. Talk one is a longer alternative running from minute two to seven.

A larger reset makes talk zero finish later for scheduling purposes. The first minute of cleanup blocks the start of talk two. Another minute creates a tie in ready times between talks zero and two. A third minute puts talk two ahead of both zero and one.

Trace the selected indices in chronological order. A change in the identity of the first talk can leave the number of talks unchanged.

### Inputs

~~~json
[
  ["No cleanup",[[[0,4,0],[2,7,0],[4,6,0],[6,8,0],[8,10,0]]]],
  ["One minute",[[[0,4,1],[2,7,0],[4,6,0],[6,8,0],[8,10,0]]]],
  ["Two minutes",[[[0,4,2],[2,7,0],[4,6,0],[6,8,0],[8,10,0]]]],
  ["Three minutes",[[[0,4,3],[2,7,0],[4,6,0],[6,8,0],[8,10,0]]]]
]
~~~

### Predict

What is the largest whole number of cleanup minutes for talk zero that still puts it in the selected schedule?

### Hint

Compare the ready time of talk zero with that of talk two. Include the case where the two times match.

### Answer

**2**. A reset of two gives ready time six, so talk zero wins the tie. With any longer reset, talk two is selected first and talk zero can no longer fit.

### Observations

~~~json
[
  [[0,2,3,4],"The room is ready at minute four. All four short sessions fit exactly back to back."],
  [[0,3,4],"Talk two starts one minute too early. The room is free in time for talk three."],
  [[0,3,4],"Talks zero and two both leave the room ready at six. The smaller original index wins the tie."],
  [[2,3,4],"Talk two is ready at six, a minute before the other early candidates. It replaces the demonstration."]
]
~~~

### Transfer

The organizer promises a speaking slot to talk zero and needs at least three talks in total. With a three-minute reset, can a different ordering meet the promise? Give the largest possible count under this requirement.

### Worked solution

Talk zero must be first because it starts at minute zero. Its reset keeps the room occupied until seven. Talks one, two and three have all started by then, so only talk four can follow. The best schedule that includes zero has two talks. The unconstrained schedule achieves three by choosing talk two first.
