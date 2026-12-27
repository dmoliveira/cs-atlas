# Compare two timetables on exactly the same arrivals

The campus team wants to know whether shifting a departure helps riders who arrive just after a lecture. Use four arrivals at minutes 0, 1, 4 and 5. Each shuttle has two free seats. A rider arriving exactly at the departure time can board.

The baseline departs at minutes two and six. The candidate departs at minutes one and seven. Both serve all four riders.

~~~text
Arrival    Baseline wait    Candidate wait    Saving
   0             2                 1             1
   1             1                 0             1
   4             2                 3            −1
   5             1                 2            −1
~~~

Both total waits are six rider-minutes, so the mean for either timetable is 1.5 minutes. The shift helps the first pair and delays the second. Counting positive, negative and zero differences prevents the equality of means from hiding those changes.

Suppose the research question concerns riders who arrive before minute two. On this subgroup the mean saving is one minute. On the later subgroup the mean saving is negative one minute. Define these groups using information available before choosing the timetable.

A group defined by which shuttle someone catches can change membership when the schedule changes. Comparing those groups would no longer compare the same riders.

### Predict

With an inclusive target of at most one minute of waiting, how many riders meet the target under the baseline and candidate respectively?

### Hint

Count qualifying waits in each column independently, including zero and one.

### Answer

**2, 2**. Both policies meet the target twice, but the qualifying riders differ.

## Protect the comparison from a missing result

Move the observation cutoff to minute six. The baseline still boards everyone. Under the candidate the first two board at minute one. The last two are waiting when the run ends.

A mean computed only over the candidate’s boarded riders is 0.5 minute. Comparing it with the baseline’s 1.5 minutes would suggest an improvement. The candidate calculation has excluded the two riders who were still waiting.

Report boarding coverage alongside the matched waiting-time comparison. The candidate serves half of the arrivals by the cutoff. Among the two riders served under both policies, the mean saving is one minute. There is no completed waiting time for the other two within this experiment.

If the team wants a full comparison of final waits, extend the horizon for both policies in a new experiment. Keep the six-minute cutoff result because it answers a different service question.

### Predict

At the six-minute cutoff, how many candidate riders remain unserved?

### Hint

The departure at minute seven falls outside the observation window.

### Answer

**2**. The riders arriving at four and five still need a departure.

## Summarize a matched experiment without dropping failures

Write `compare(rows)` for [baselineWait, candidateWait] pairs in minutes, using null for a rider not yet served. Return [baseline served count, candidate served count, mean saving among jointly served riders, number of jointly served riders who waited longer under the candidate]. Use null for the mean when no pair is complete.

### Starter

~~~js
function compare(rows) {
  return [rows.length, rows.length, 0, 0]
}
~~~

### Test cases

~~~json
[
  [[[[2,1],[1,0],[2,3],[1,2]]],[4,4,0,2]],
  [[[[2,1],[1,0],[2,null],[1,null]]],[4,2,1,0]],
  [[[[null,3],[2,null],[null,null]]],[1,1,null,0]],
  [[[[0,0],[1,3],[5,2]]],[3,3,0.3333333333333333,1]],
  [[[[7,9],[8,8]]],[2,2,-1,1]],
  [[[]],[0,0,null,0]]
]
~~~

### Hint

Count service separately for each policy. Add a difference to the mean only when both values are present. A zero wait is a valid observation.

### Solution

~~~js
function compare(rows) {
  let before = 0
  let after = 0
  let paired = 0
  let saving = 0
  let worse = 0
  for (const [a, b] of rows) {
    if (a !== null) before++
    if (b !== null) after++
    if (a === null || b === null) continue
    paired++
    saving += a - b
    if (b > a) worse++
  }
  return [before, after, paired ? saving / paired : null, worse]
}
~~~

The mean is conditional on completed pairs. To interpret it, also publish the number of complete pairs and the total number of arrivals. Equal served counts can still conceal a change in who boarded.

For your final report, include a row for every original rider ID. Compare the matched summary with the service coverage on each held-out workload.

## Watch a timetable comparison change as the observation window grows

Six riders test two timetables in a simulation. All begin waiting at time zero. The same riders appear in the same order under both policies. An unfinished wait is recorded as null at the end of the observation window.

The first two riders benefit from the candidate. The next two wait longer under it. The last two are served by only one timetable each in the recorded trace.

Extend the cutoff from four to sixteen minutes. Each longer window can reveal previously missing waits. The set of riders contributing to the paired mean grows only when both of their waits are known.

Read all four outputs together. A shorter mean wait among the first riders can coexist with fewer riders served overall. At a later cutoff, the comparison can even change sign without either timetable changing.

### Inputs

~~~json
[
  ["Observe through minute four",[[[2,1],[4,2],[null,null],[null,null],[null,null],[null,null]]]],
  ["Observe through minute six",[[[2,1],[4,2],[6,null],[null,null],[null,null],[null,null]]]],
  ["Observe through minute ten",[[[2,1],[4,2],[6,9],[8,null],[null,null],[10,null]]]],
  ["Observe through minute sixteen",[[[2,1],[4,2],[6,9],[8,16],[null,12],[10,null]]]]
]
~~~

### Predict

In the final trial, how many riders received service under exactly one timetable?

### Hint

Look for rows with exactly one missing wait. A rider with two observed waits is served under both timetables.

### Answer

**2**. The fifth rider is served only by the candidate and the sixth only by the baseline. Both are excluded from the paired mean.

### Observations

~~~json
[
  [[2,2,1.5,0],"Both early riders finish under both policies. Their savings of one and two average 1.5 minutes."],
  [[3,2,1.5,0],"A third baseline rider finishes. The candidate has yet to serve that rider, so the paired mean stays fixed."],
  [[5,3,0,1],"The third pair contributes a loss of three minutes, canceling the first two savings."],
  [[5,5,-2,2],"The fourth rider loses eight minutes. Four complete pairs now have total saving minus eight. The served counts tie."]
]
~~~

### Transfer

Write a two-sentence result for a report at minute sixteen. Include the coverage, the direction and size of the paired change, and the number of riders who waited longer. Why would a report at minute four alone give a different impression?

### Worked solution

Each timetable served five of six riders by minute sixteen, with four riders served by both. Among those four, the candidate increased mean wait by two minutes and made two riders wait longer. At minute four only the two beneficiaries had been served by both timetables. The earlier result describes a different subset of riders.
