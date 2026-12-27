# Can a second recording reveal the original tone?

A sensor captures a cosine of unknown frequency f between zero and 20 Hz inclusive. The initial phase is zero. At 12 samples per second, the dots are identical to those of a 4 Hz cosine. The first three values are 1, −0.5 and −0.5.

Find all frequencies in the stated range that fit. Increasing f by twelve adds a whole turn between successive measurements. Reversing the sign reflects the angle, which preserves cosine. The possible nonnegative frequencies are 4, 8, 16 and 20 Hz.

Record the same steady source again at 15 samples per second, starting at the same phase. This time the samples match a 1 Hz cosine. The possibilities are 1, 14 and 16 Hz. Intersect the two sets. Only 16 Hz survives.

~~~text
Candidate Hz     At rate 12     At rate 15
     4                4              4
     8                4              7
    16                4              1
    20                4              5
~~~

Each column records the frequency in the interval from zero to half the sampling rate that gives the same dots. For example, 20 Hz at rate 15 advances by one whole turn plus a third each time. The visible motion is a 5 Hz cosine.

The upper bound matters. A 76 Hz source also fits both measurements because sixty is a multiple of both rates. Two sessions can still leave ambiguity if you have little information about the source.

### Predict

At rate 12 the equivalent frequency is 4 Hz. At rate 15 it is 7 Hz. Under the same bound of 20 Hz, what is the source frequency in hertz?

### Hint

Read the second column for the possible sources, then select the row whose final column is seven.

### Answer

**8**. Eight hertz folds to four at rate twelve and seven at rate fifteen. That is the only row meeting both constraints.

## Distinguish two candidates by choosing a rate

For the first recording, suppose you know the source is either 4 or 8 Hz. You can afford a short second recording. Choose its rate before collecting any values.

For two frequencies a and b, equal samples at zero phase occur when a − b or a + b is an integer multiple of the rate. The first condition comes from adding whole turns. The second comes from reflecting one angle and then adding whole turns.

Here the difference has magnitude four and the sum is twelve. A rate of six divides twelve, so the same ambiguity survives. At a rate of ten the two tones fold to four and two. Their samples already disagree at index one.

This experiment assumes a single steady cosine with known phase. If the source changes between recordings, a common candidate might give a convincing but misleading result. For the viewer, generate both sets from the same source settings and display the selected rate above each plot.

### Predict

Will a second recording at 8 samples per second distinguish the 4 and 8 Hz candidates? Answer yes or no.

### Hint

At rate eight, a frequency of eight advances by one whole turn at each sample. A frequency of four advances by half a turn.

### Answer

**yes**. At the second sample the 8 Hz cosine returns to +1, while the 4 Hz cosine has reached −1.

## List the tones consistent with two recordings

Write `candidates(limit, rateA, seenA, rateB, seenB)` for integer frequencies from zero through limit. Each observed frequency is the nonnegative alias at or below half its rate. Return every compatible integer source frequency in ascending order. Both rates are positive integers.

### Starter

~~~js
function candidates(limit, rateA, seenA, rateB, seenB) {
  return seenA === seenB && seenA <= limit ? [seenA] : []
}
~~~

### Test cases

~~~json
[
  [[20,12,4,15,1],[16]],
  [[20,12,4,15,7],[8]],
  [[20,12,4,6,2],[4,8,16,20]],
  [[10,4,0,6,0],[0]],
  [[30,4,0,6,0],[0,12,24]],
  [[5,12,4,15,1],[]]
]
~~~

### Hint

Reduce the candidate modulo each rate. If the remainder is above half the rate, subtract it from the rate to reflect it back.

### Solution

~~~js
function candidates(limit, rateA, seenA, rateB, seenB) {
  function folded(frequency, rate) {
    const remainder = frequency % rate
    return Math.min(remainder, rate - remainder)
  }
  const matches = []
  for (let f = 0; f <= limit; f++) {
    if (folded(f, rateA) === seenA && folded(f, rateB) === seenB) {
      matches.push(f)
    }
  }
  return matches
}
~~~

The scan does constant work per candidate and stores only the matches. It keeps the boundary at half the rate, where reflection leaves the same frequency. A zero remainder also has a single folded value of zero.

Compare this list with the overlapping cosine traces in your viewer. An empty list means that no source in the model matches the observations. Investigate assumptions about the frequency range, phase and measurement precision before drawing conclusions.

## Decide whether a wider search needs a third recording

A vibration sensor sees a 3 Hz alias at ten samples per second and a 1 Hz alias at eight samples per second. The source is a single steady sinusoid with integer frequency. The team has to decide how much to trust the upper bound in its equipment specification.

The first observation admits frequencies with remainder three or seven modulo ten. The second admits remainders one or seven modulo eight. A source must pass both tests.

Try the same measurements under progressively wider bounds. The two rates have a least common multiple of 40. Adding 40 to a compatible frequency preserves both remainders. Once a frequency qualifies, every copy separated by 40 Hz also qualifies if it lies inside the search range.

A third recording can distinguish some of the surviving candidates. To choose a rate, fold each candidate into that rate’s observable interval and look for repeated answers.

### Inputs

~~~json
[
  ["Search through 7 Hz",[7,10,3,8,1]],
  ["Search through 20 Hz",[20,10,3,8,1]],
  ["Search through 40 Hz",[40,10,3,8,1]],
  ["Search through 80 Hz",[80,10,3,8,1]]
]
~~~

### Predict

How many compatible sources are there if the bound is exactly 57 Hz?

### Hint

Start with all four candidates below 40. Add their copies one by one, keeping the upper bound inclusive.

### Answer

**6**. The first four candidates survive. Adding 40 produces 47 and 57 within the bound. The next copy is 63, which exceeds it.

### Observations

~~~json
[
  [[7],"The candidate at the inclusive upper bound passes both tests. Three folds to three at rate eight and fails."],
  [[7,17],"Seventeen has remainders seven and one. The new candidate fits the same measurements."],
  [[7,17,23,33],"The full 40 Hz block contains four compatible frequencies."],
  [[7,17,23,33,47,57,63,73],"Every candidate in the first block has a copy forty hertz higher."]
]
~~~

### Transfer

The bound is 40 Hz. Choose between a third recording at nine or twelve samples per second. Which rate can identify the source regardless of which of the four candidates is real? Show the aliases in candidate order.

### Worked solution

At rate nine, the candidates 7, 17, 23 and 33 fold to 2, 1, 4 and 3 Hz. All four are distinct. At rate twelve they fold to 5, 5, 1 and 3 Hz. The first two still collide, so nine samples per second is the better choice for this candidate set.
