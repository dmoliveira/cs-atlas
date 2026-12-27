# Check whether a delay score means what it says

A transit classifier reports a probability of arriving more than five minutes late. A dispatcher wants to know whether a score of 0.8 behaves like an 80 percent chance on new journeys.

Group journeys into three fixed score bands. For this toy example all scores in each band happen to agree. The outcome column counts journeys that were actually late.

~~~text
Score    Journeys    Late    Observed fraction
 0.2         10        1           0.1
 0.5         20       10           0.5
 0.8         10        6           0.6
~~~

The middle group matches its forecast. The high group has two fewer late journeys than the eight expected from the scores. Its observed rate is 0.2 below the predicted rate. The low group is 0.1 below its expected rate.

For a summary, take the absolute gap in each group and weight by its number of journeys. The result is (10 × 0.1 + 20 × 0 + 10 × 0.2)/40 = 0.075. That is an average gap of 7.5 percentage points across these bands.

This diagnostic is called a calibration check. Repeating it on more data helps distinguish a persistent mismatch from ordinary sampling variation. Keep the counts visible beside the gaps, especially for small groups.

### Predict

If eight of the ten journeys in the high group are late instead of six, what is the new weighted average gap in percentage points?

### Hint

Only the low group still contributes a gap. Its ten journeys represent a quarter of the sample.

### Answer

**2.5**. The remaining gap is 0.1 × 10/40 = 0.025, or 2.5 percentage points.

## Change a threshold without changing the scores

In the original table, alert whenever the score is at least 0.5. Thirty alerts contain sixteen late journeys. Precision is 16/30. Of the seventeen late journeys in the full sample, sixteen receive alerts, giving recall 16/17.

Raise the threshold to 0.8. Ten alerts remain, with six true late journeys. Precision rises to 6/10 and recall falls to 6/17.

The probability estimates and outcomes used for calibration are identical under both policies. A threshold can improve a selected operating measure without correcting a systematic overestimate in the scores.

If the dispatcher can handle only ten alerts, the higher threshold fits that capacity on this sample. Evaluate the workload on later data as well. A shift in the number of high scores could overwhelm the team even if the threshold never changes.

### Predict

At the 0.8 threshold, how many late journeys receive no alert?

### Hint

There are seventeen late journeys in total. Only the six in the highest group are flagged.

### Answer

**11**. One unflagged late journey is in the low group and ten are in the middle group.

## Summarize calibration by fixed score intervals

Write `calibration(rows, bins)` for a nonempty list of [score, outcome] pairs. Scores lie in [0, 1] and outcomes are zero or one. Split the range into bins equal-width intervals, including internal boundaries in the higher bin and one in the last bin. Return the count-weighted mean absolute gap between average score and observed fraction.

### Starter

~~~js
function calibration(rows, bins) {
  return rows.reduce((sum, row) => sum + Math.abs(row[0] - row[1]), 0) / rows.length
}
~~~

### Test cases

~~~json
[
  [[[[0.5,0],[0.5,1]],2],0],
  [[[[0.2,0],[0.2,0],[0.8,1],[0.8,0]],2],0.25],
  [[[[0,0],[1,1]],4],0],
  [[[[0.49,1],[0.5,0]],2],0.505],
  [[[[0.2,1],[0.8,0]],1],0],
  [[[[1,0]],3],1]
]
~~~

### Hint

Within each bin, add predicted probabilities and count positive outcomes. Taking the absolute difference between the two totals already applies the bin’s count weight.

### Solution

~~~js
function calibration(rows, bins) {
  const differences = Array(bins).fill(0)
  for (const [score, outcome] of rows) {
    const i = Math.min(bins - 1, Math.floor(score * bins))
    differences[i] += score - outcome
  }
  const total = differences.reduce((sum, d) => sum + Math.abs(d), 0)
  return total / rows.length
}
~~~

The absolute value belongs outside the sum within each bin. Two identical scores of 0.5 with outcomes zero and one have a perfect group average, even though each individual prediction differs from its outcome.

Empty bins contribute zero. A single wide bin can conceal errors that cancel across score ranges. For the project, display the group counts and compare results at several fixed resolutions.
