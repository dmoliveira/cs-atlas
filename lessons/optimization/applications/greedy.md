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
