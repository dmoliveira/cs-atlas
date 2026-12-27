# What happens to silence in a four-level recording?

A microphone produces values between −1 and 1 volt. The viewer divides the interval [−1, 1) into four bins of width 0.5 volt. Each bin is represented by its center.

~~~text
Code     Input interval      Reconstruction
  0      [−1.0, −0.5)           −0.75
  1      [−0.5,  0.0)           −0.25
  2      [ 0.0,  0.5)            0.25
  3      [ 0.5,  1.0)            0.75
~~~

A perfectly silent input of zero belongs to bin two. A trace of all zeros therefore becomes a flat line at +0.25 volt. The choice of an even number of equal bins puts zero on a boundary. No bin center is zero.

Now measure a three-sample pattern [−0.1, 0, 0.1]. Its mean is zero. The reconstructed pattern [−0.25, 0.25, 0.25] has mean 0.25/3, about 0.083 volt. The error at the middle sample biases the average. A moving average over repeated identical patterns preserves this bias indefinitely.

To make the effect visible, draw the input, the reconstruction and their difference on separate axes. Define error as reconstruction minus input. In our example those errors are −0.15, 0.25 and 0.15. Positive and negative errors can cancel in the mean, so also report their absolute magnitudes when comparing designs.

### Predict

For the four-level converter, enter the reconstructed values for −0.5, 0 and 0.5 volts in order.

### Hint

At each shared boundary use the interval beginning at that value.

### Answer

**-0.25, 0.25, 0.75**. These are the centers of bins one, two and three. Each reading lies exactly at its bin’s lower edge.

## Design a converter that preserves zero

Keep four codes and change the reconstruction levels to −1, −0.5, 0 and 0.5 volt. Choose the nearest level, breaking ties toward the more positive one. Zero now reconstructs exactly, while small signals in [−0.25, 0.25) disappear.

At the positive end, 0.9 volt becomes 0.5 volt. The magnitude of this error is 0.4 volt. Near the negative end, −0.9 becomes −1, giving an error magnitude of just 0.1. Moving the levels has made the error bounds asymmetric.

An alternative uses three levels −2/3, 0 and 2/3, leaving the fourth code available as a status marker. The spacing is 2/3 volt. Within the original interval the absolute error is at most 1/3 volt, including the extremes.

Test both designs against the same ramp. If a device spends most of its time near silence, representing zero exactly can matter more than keeping the smallest possible maximum error. The design choice depends on which measurements matter.

### Predict

With the four levels −1, −0.5, 0 and 0.5, what are the reconstructions for −0.25 and +0.25 volt in order?

### Hint

Each input is exactly halfway between two levels. Choose the more positive level in each pair.

### Answer

**0, 0.5**. The negative tie goes to zero. The positive tie goes to half a volt.

## Track error and overload on a sampled ramp

Write `measure(samples, bits)` for a nonempty array of finite voltages. Use 2 raised to bits equal bins across [−1, 1), reconstruct at their centers and clamp out-of-range values to the nearest end bin. Return an array containing mean signed error, largest absolute error and count of out-of-range samples. Use one to twelve bits.

### Starter

~~~js
function measure(samples, bits) {
  return [0, 1 / (2 ** bits), 0]
}
~~~

### Test cases

~~~json
[
  [[[0,0,0],2],[0.25,0.25,0]],
  [[[-0.5,0,0.5],2],[0.25,0.25,0]],
  [[[-1,1],2],[0,0.25,1]],
  [[[-2,0,1.5],2],[0.25,1.25,2]],
  [[[-0.75,-0.25,0.25,0.75],2],[0,0,0]],
  [[[-0.5,0.5],1],[0,0,0]]
]
~~~

### Hint

Count overloads before clamping. Use the original voltage when computing both signed and absolute error.

### Solution

~~~js
function measure(samples, bits) {
  const levels = 2 ** bits
  const step = 2 / levels
  let sum = 0
  let peak = 0
  let outside = 0
  for (const x of samples) {
    if (x < -1 || x >= 1) outside++
    const raw = Math.floor((x + 1) / step)
    const code = Math.max(0, Math.min(levels - 1, raw))
    const error = -1 + (code + 0.5) * step - x
    sum += error
    peak = Math.max(peak, Math.abs(error))
  }
  return [sum / samples.length, peak, outside]
}
~~~

The loop keeps three running totals or extrema, so its extra storage stays constant as the recording grows. With inputs −1 and +1, errors cancel exactly, but the peak error is 0.25 volt and one reading lies outside the allowed interval.

For the viewer, test a ramp that crosses both endpoints. Compare the largest in-range error against half a step, then inspect how rapidly the peak error grows as the ramp extends beyond the device limits.

## Measure what extra bits can fix after a sensor overloads

A voltage recorder receives five samples from a symmetric test ramp. The two outer samples are a quarter volt beyond the input range. A technician proposes adding bits to reduce the largest reconstruction error.

For b bits the bin width is 2/2ᵇ volts. The end bins have centers half a bin width inside the allowed range. A sample at 1.25 volts is therefore reconstructed too low by 0.25 plus half the bin width. Its negative counterpart has the opposite error.

Those two errors cancel in the signed mean. They still dominate the peak error and both contribute to the overload count. Meanwhile a sample exactly on an interior boundary goes into the bin on the right, giving a positive error of half a bin width.

Compare the first two runs carefully. At one bit the samples at ±0.5 land on bin centers. At two bits those same voltages sit on boundaries.

### Inputs

~~~json
[
  ["One bit",[[-1.25,-0.5,0,0.5,1.25],1]],
  ["Two bits",[[-1.25,-0.5,0,0.5,1.25],2]],
  ["Four bits",[[-1.25,-0.5,0,0.5,1.25],4]],
  ["Eight bits",[[-1.25,-0.5,0,0.5,1.25],8]]
]
~~~

### Predict

What is the peak error in volts at three bits?

### Hint

Add the overload of 0.25 volts to half of the width of one of the eight bins.

### Answer

**0.375**. The bin width is 0.25 volts and the end center lies 0.125 volts inside the range. The most extreme sample is 0.375 volts from that center.

### Observations

~~~json
[
  [[0.1,0.75,2],"Only the zero sample contributes to the signed sum after the two outer errors cancel."],
  [[0.15,0.5,2],"The three interior samples each move up by a quarter volt. The mean error rises even though the peak falls."],
  [[0.0375,0.3125,2],"The half-bin width is now one sixteenth of a volt. The overloads still add a quarter volt to the peak error."],
  [[0.00234375,0.25390625,2],"The signed mean is close to zero while the peak still exceeds a quarter volt."]
]
~~~

### Transfer

The maximum error must stay below 0.1 volts. Consider keeping the same four bits and scaling the input by one half before conversion, then doubling the reconstructed voltage. Will this work for the five samples? Give the worst error in the original units.

### Worked solution

The scaled samples are −0.625, −0.25, 0, 0.25 and 0.625. Each is in range and on a bin boundary. The four-bit converter moves each up by 0.0625 volts. Doubling that error gives 0.125 volts, so this design misses the limit. At five bits the same scaling would give an error of 0.0625 volts.
