# Keep a filter running across two data packets

A viewer receives samples in packets of three. It applies a filter with coefficients [1, 2, 1] and divides the result by four. The current sample receives weight one, the previous sample weight two and the sample before that weight one. Before the first packet, the signal is zero.

The packets contain [4, 8, 12] and [16, 20, 24]. Work out the first packet by keeping the two preceding inputs beside each new arrival.

~~~text
Older    Previous    Current    Weighted sum    Output
  0          0          4            4             1
  0          4          8           16             4
  4          8         12           32             8
  8         12         16           48            12
 12         16         20           64            16
 16         20         24           80            20
~~~

The first row of the second packet needs the previous packet’s last two inputs. If the viewer starts from silence at that boundary, it plots 16/4 = 4 instead of twelve. The resulting dip looks like a change in the signal.

For a filter of length three, carrying two old input samples is sufficient. After two new inputs the packet’s own data supplies the entire window. The output should be identical whether the samples arrive one at a time, in packets or as one recording.

### Predict

If the viewer mistakenly starts the second packet from silence, what are its first two plotted values?

### Hint

Start with two zeros. Use 16 as the current input for the first output, then 20 for the second.

### Answer

**4, 13**. The first sum is 16. The second is 20 + 2 × 16 = 52. Dividing both by four gives four and thirteen.

## Account for the end of the recording

At the end of the stream the viewer can stop plotting or append the response to silence. The first policy gives six outputs. The second gives the full convolution of six samples with a three-coefficient filter, which has eight outputs.

The two tail values are (2 × 24 + 20)/4 = 17 and 24/4 = 6. The full sequence is [1, 4, 8, 12, 16, 20, 17, 6]. Its sum is 84, equal to the sum of the original inputs.

This equality offers a check. Each input contributes a quarter of itself to one output, half to the next and a quarter to the third. Across the complete recording those contributions add to the original value. Stopping early loses contributions from the last two samples.

If the stream might continue, wait for more samples. Appending zeros at every packet boundary would insert artificial gaps into the original time series.

### Predict

A recording has 50 samples and a filter has seven coefficients. How many output samples does the full convolution contain?

### Hint

Each of the first fifty outputs corresponds to an arrival. Count the remaining responses to the last sample.

### Answer

**56**. The last sample still contributes to six further outputs. The full length is 50 + 7 − 1.

## Filter a stream without resetting at packet boundaries

Write `stream(packets, weights)` for a list of arrays of samples and a nonempty array of coefficients in current-to-oldest order. Assume zero history. Return one output per actual input, in a flat array. Apply the coefficients directly without normalization and omit the final tail. Empty packets may occur.

### Starter

~~~js
function stream(packets, weights) {
  return packets.flat().map(x => x * weights[0])
}
~~~

### Test cases

~~~json
[
  [[[[4,8,12],[16,20,24]],[0.25,0.5,0.25]],[1,4,8,12,16,20]],
  [[[[1],[2],[3]],[1,-1]],[1,1,1]],
  [[[[2],[],[0,0]],[1,2,3]],[2,4,6]],
  [[[[],[]],[1,1]],[]],
  [[[[3,4],[-2]],[2]],[6,8,-4]],
  [[[[1,2,3]],[0,0,1]],[0,0,1]]
]
~~~

### Hint

Keep the input history outside the loop that processes packets. In the inner loop, insert the new sample at the beginning of the history.

### Solution

~~~js
function stream(packets, weights) {
  const history = Array(weights.length).fill(0)
  const output = []
  for (const packet of packets) {
    for (const sample of packet) {
      history.pop()
      history.unshift(sample)
      let value = 0
      for (let i = 0; i < weights.length; i++) {
        value += weights[i] * history[i]
      }
      output.push(value)
    }
  }
  return output
}
~~~

At each calculation the entry at position i is the input from i sample intervals ago or zero before startup. Empty packets leave this history intact. For m coefficients each output takes work proportional to m, with m history cells in addition to the output.

For the viewer, compare the result for one packet with the same recording split at several different positions. This test detects a reset even if the chosen test data happens to produce a smooth graph.

## Use the shape of a pulse to identify a filter

A sensor produces two consecutive high samples of four units, then returns to zero. The signal arrives in two packets, with the split in the middle of the pulse. A filter must remember the first high sample when processing the second packet.

Try four sets of coefficients. The first passes the signal through. The second averages adjacent samples. The third subtracts the previous level from the current one, exposing the direction of each change.

The final filter combines two adjacent changes. Its output is the current sample minus the sample two positions earlier. It responds for longer after each edge. The zero samples at the end make that response visible without asking the function for an extra tail.

For each run, compare the output at the second high sample with the output at the first zero after the pulse. These positions show how the filter treats a sustained level and a falling edge.

### Inputs

~~~json
[
  ["Pass through",[[[4],[4,0,0,0]],[1]]],
  ["Average two",[[[4],[4,0,0,0]],[0.5,0.5]]],
  ["First difference",[[[4],[4,0,0,0]],[1,-1]]],
  ["Two-step difference",[[[4],[4,0,0,0]],[1,0,-1]]]
]
~~~

### Predict

What would the second output of the first-difference filter be if a bug erased its history at the packet boundary?

### Hint

The second packet begins with four. Subtract the value used as the previous sample when history is empty.

### Answer

**4**. Erasing the previous four makes the filter compute 4 − 0. The spurious rising edge reveals the bug because the correct second output is zero.

### Observations

~~~json
[
  [[4,4,0,0,0],"Each output equals the current input. The packet boundary is invisible."],
  [[2,4,2,0,0],"Both high samples contribute at the second position. The first zero still has a high predecessor."],
  [[4,0,-4,0,0],"The rising and falling edges have opposite signs. The two equal high values cancel at the packet boundary."],
  [[4,4,-4,-4,0],"Each high reading contributes once immediately and once with opposite sign two samples later."]
]
~~~

### Transfer

A different sensor alternates between four and zero indefinitely. After the initial transient, which of the four filters produces a constant output of two? Which produces zero, and why?

### Worked solution

The two-sample average always sees one four and one zero, giving two. The two-step difference compares equal samples because the pattern repeats after two positions, giving zero. The pass-through still alternates between four and zero. The first difference alternates between four and minus four.
