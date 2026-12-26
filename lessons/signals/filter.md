# Why does a smoother meter react late?

An energy monitor reports a new reading every second. A single high spike makes its display jump, so a student replaces each reading with the mean of the last four. The spike gets smaller. When a machine really starts drawing more power, however, the meter takes several seconds to show the new level. Are those effects caused by the same calculation?

## Follow one measurement through a window

Let x[n] denote the input at sample n. A causal moving average of width W uses the current sample and W − 1 earlier ones. Causal means the output can be calculated using information available by that time. For width four the rule is

~~~text
y[n] = (x[n] + x[n−1] + x[n−2] + x[n−3]) / 4
~~~

Each measurement contributes a quarter of its value to four successive outputs. A one-sample spike of height twelve above a steady baseline adds three to the display for four samples. The maximum jump is smaller, but the effect lasts longer. Its total extra contribution is still twelve when you include the entire response.

A constant sequence stays constant once the window contains only that value. At the beginning of a recording you need a boundary policy. You can wait for a full window, average only the values seen so far, or assume a previous history such as zeros. These choices give different initial outputs for the same data. Report the choice when comparing two implementations.

## Update the sum without rescanning the history

Let S be the sum currently stored for the window. Moving forward one sample removes exactly one old term and adds one new term. Keep the oldest value in a circular buffer and update S before overwriting that position.

~~~js
function rollingMean(width) {
  const ring = Array(width).fill(0)
  let index = 0
  let sum = 0
  return x => {
    sum += x - ring[index]
    ring[index] = x
    index = (index + 1) % width
    return sum / width
  }
}
~~~

~~~try
// Make the window twice as wide. Predict how tall the first response will be and how long a single pulse remains visible.
const incoming = [12, 0, 0, 0, 0, 0, 0]
console.log(incoming.map(rollingMean(3)))
~~~

For positive integer width this version assumes zero-valued history. It stores W numbers and does a fixed number of arithmetic operations per sample. A full recomputation would add up to W values each time. In long floating-point runs, incremental sums can accumulate rounding differences. Compare periodically against a freshly computed window if accuracy is sensitive.

A different measure of delay comes from the ages of the samples. With four equally weighted values, the average age is (0 + 1 + 2 + 3)/4 = 1.5 sample intervals. On a steady ramp this corresponds to a lag of 1.5 samples. It is distinct from how long a sudden change takes to fill the whole window.

## Measure the response to a lasting change

Use a four-sample window with a long history of readings equal to 4. The machine switches to 12 at n = 0 and stays there. Show the window from oldest to newest and predict the first output at least 10.

| Sample | Window | Sum | Display |
| --- | --- | --- | --- |
| −1 | 4, 4, 4, 4 | 16 | 4 |
| 0 | 4, 4, 4, 12 | 24 | 6 |
| 1 | 4, 4, 12, 12 | 32 | 8 |
| 2 | 4, 12, 12, 12 | 40 | 10 |
| 3 | 12, 12, 12, 12 | 48 | 12 |

The threshold is reached two sample intervals after the first high reading. The full new level appears three intervals after that first reading. An indicator requiring an immediate response to a real rise would need a different policy or a separate view of the unfiltered signal.

## A sum that never loses its old values

A programmer updates a width-three ring containing 2, 8 and 5. Its sum is 15 and the next input is 11.

1. Replace the old 2 with 11 before saving the outgoing value.
2. Subtract the value now in that slot and add the incoming 11.
3. The new mean remains five because the two changes cancel.

### Feedback

1. **First error.** The outgoing 2 is needed to update the sum. Read it before overwriting the slot, or adjust the sum first.
2. The slot now holds 11, so this operation subtracts the incoming value from itself. It leaves a stale total.
3. The new window is 8, 5, 11. Its sum is 24 and its mean is eight. Recomputing from the actual stored values gives a useful test oracle.

## Choose a window for a repeating disturbance

An instrument reports a steady baseline of 20 with an alternating disturbance of +6, −6, +6, −6. Compare trailing means of width three and four after startup. Derive the effect for any even and odd width. If the true baseline changes by one unit per sample, describe the lag introduced by the width-four filter on the ramp.

### Hint

Pair neighboring disturbance values. For a ramp, write the ages of the samples and calculate their mean.

### Solution

Three consecutive disturbances sum to either +6 or −6, leaving an output that alternates between 22 and 18. Four consecutive disturbances sum to zero, leaving exactly 20. Every even window contains equal counts of the two signs. An odd window of width W has one unpaired disturbance, leaving an alternating error of magnitude 6/W.

For a ramp increasing by one per sample, the last four baseline values are the current value and values one, two and three lower. Their mean is 1.5 units below the current baseline. The alternating component cancels, but the smoothed ramp still reflects the mean age of the window.
