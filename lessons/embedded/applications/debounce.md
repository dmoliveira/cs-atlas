# Recover a button event from an uneven sampling clock

The greenhouse display has a button for changing pages. Its controller samples the input when processing time permits. A candidate press must stay high for at least twelve milliseconds between observed samples before it is accepted.

Consider these observations. The button starts in the accepted low state.

~~~text
Time in ms      0    2    4    9    10    18    23
Raw level       0    1    1    0     1     1     1
~~~

At time two, start a candidate high interval. At four, only two milliseconds have elapsed. The low at nine cancels that attempt. The next high at ten starts a new interval.

At time eighteen the new run has lasted eight milliseconds. At twenty-three it has lasted thirteen, so the controller accepts the press and emits one page-change event. Later high readings should leave the accepted state unchanged.

Counting three high observations would accept the first candidate if the controller happened to poll at times two, three and four. A duration rule uses the clock to avoid that dependence on sample count.

The rule establishes a span of matching observations. A brief low between two polls could escape detection. Use a sampling interval small enough for the kinds of changes the controller needs to observe.

### Predict

If the final high reading is moved from time 23 to time 22, at which millisecond is the press accepted?

### Hint

The new candidate began at time ten. The rule accepts a span of at least twelve milliseconds.

### Answer

**22**. The elapsed time reaches exactly twelve at that observation.

## Allow the next press only after a confirmed release

After the first accepted press at time twenty-three, the input goes low at twenty-five, high at twenty-eight and low again at thirty. The low at twenty-five began a release candidate, which the high at twenty-eight canceled.

The new low run begins at thirty. A low observation at forty-two confirms the release. Only then can another stable high run generate a second page change.

If a controller treats any single low as a release, a short interruption during a long press can create two events. Applying the duration rule in both directions makes the accepted state stable even when raw input flickers.

Keep the accepted level and the start of a candidate interval as separate variables. With a binary input the candidate level is always the opposite of the accepted one.

### Predict

The release is confirmed at time 42. High readings then arrive at times 45, 51 and 58. When is the next press accepted, in milliseconds?

### Hint

The candidate starts at forty-five. Find the first observation at least twelve milliseconds later.

### Answer

**58**. The observation at fifty-one is only six milliseconds later. The one at fifty-eight spans thirteen.

## Detect stable changes using timestamps

Implement `changes(samples, duration)` for [time, level] pairs with strictly increasing integer times and binary levels. Start with accepted level zero. Return [time, newLevel] for each accepted transition. A candidate begins at the first observation differing from the accepted state and must persist across observations for at least the nonnegative duration.

### Starter

~~~js
function changes(samples, duration) {
  return samples.filter(([, level]) => level === 1)
}
~~~

### Test cases

~~~json
[
  [[[[0,0],[2,1],[4,1],[9,0],[10,1],[18,1],[23,1]],12],[[23,1]]],
  [[[[0,1],[12,1],[13,0],[25,0],[28,1],[40,1]],12],[[12,1],[25,0],[40,1]]],
  [[[[0,1],[1,0],[2,1],[3,0]],2],[]],
  [[[[0,1],[1,1],[2,0]],0],[[0,1],[2,0]]],
  [[[[0,1],[5,1],[6,1],[20,1]],5],[[5,1]]],
  [[[],5],[]]
]
~~~

### Hint

Use null for the absence of a candidate. Time zero is a valid start time. Reset the candidate on a matching observation and after accepting a transition.

### Solution

~~~js
function changes(samples, duration) {
  let accepted = 0
  let since = null
  const events = []
  for (const [time, level] of samples) {
    if (level === accepted) {
      since = null
      continue
    }
    if (since === null) since = time
    if (time - since >= duration) {
      accepted = level
      events.push([time, level])
      since = null
    }
  }
  return events
}
~~~

Checking the duration on the first differing observation handles a zero delay. After acceptance, repeated readings produce no further event until the accepted state changes again.

For a page counter, increment only for transitions to one. Test the same raw trace at two different polling schedules and log how the accepted transition times move.

## Choose a debounce duration for a noisy release

A button starts low. The first high run begins at time two and ends when a low is observed at seven. A longer high run starts at twelve. During an attempted release, the raw level goes low at 23 and remains low at 26 before returning high at 28.

The controller starts a timer at the first sample different from its accepted state. It accepts the transition on the first matching observation that reaches the required duration. Returning to the accepted state before then cancels the candidate.

Vary the required duration while keeping every sample fixed. With zero delay, each observed level change becomes an event. With a longer delay, some short high runs and low runs disappear from the accepted history.

A release matters because a second press requires a confirmed return to zero. A longer duration can merge two physical presses into one observed event.

### Inputs

~~~json
[
  ["Immediate changes",[[[0,0],[2,1],[6,1],[7,0],[12,1],[16,1],[22,1],[23,0],[26,0],[28,1],[29,1],[35,1]],0]],
  ["Three milliseconds",[[[0,0],[2,1],[6,1],[7,0],[12,1],[16,1],[22,1],[23,0],[26,0],[28,1],[29,1],[35,1]],3]],
  ["Five milliseconds",[[[0,0],[2,1],[6,1],[7,0],[12,1],[16,1],[22,1],[23,0],[26,0],[28,1],[29,1],[35,1]],5]],
  ["Eleven milliseconds",[[[0,0],[2,1],[6,1],[7,0],[12,1],[16,1],[22,1],[23,0],[26,0],[28,1],[29,1],[35,1]],11]]
]
~~~

### Predict

What is the smallest whole-number duration that rejects the first high run but accepts the high run beginning at twelve?

### Hint

Compare the last high observation before each cancellation with the first observation of that run.

### Answer

**5**. The first run supplies matching readings four milliseconds apart, so it passes every duration up to four. At five it fails, while the second run still qualifies at time 22.

### Observations

~~~json
[
  [[[2,1],[7,0],[12,1],[23,0],[28,1]],"Every raw change is reported at its first observation, including the short initial pulse."],
  [[[6,1],[26,0],[35,1]],"The first high is confirmed at six. The low at seven has no confirming observation. The later low is confirmed at 26."],
  [[[22,1]],"The first high lasts only four observed milliseconds. The later release lasts three, so it also fails the duration test."],
  [[],"The longest uninterrupted high span between matching observations is ten milliseconds. No press is accepted."]
]
~~~

### Transfer

Keep a duration of five milliseconds and insert a single low observation at time 21. When is the press now accepted? Explain why an added sample can change the answer even when the surrounding high readings are unchanged.

### Worked solution

The low at 21 cancels the candidate begun at twelve. A new high at 22 starts a timer, but the low at 23 cancels it after one millisecond. The next high run begins at 28. The sample at 29 is too early, and the high at 35 confirms the press after seven milliseconds. The only accepted event is [35, 1].
