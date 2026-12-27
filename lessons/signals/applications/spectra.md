# Calibrate the height of a frequency peak

A viewer collects eight equally spaced samples of a 1 Hz cosine with amplitude three at eight samples per second. Add a constant offset of two. The recorded values are 2 + 3 cos(2πn/8) for indices zero through seven.

A discrete Fourier transform adds contributions from these samples in each frequency bin. Use the convention with no scaling in the forward transform. At bin zero every multiplier equals one. The cosine values cancel in opposite pairs, leaving a sum of 16 from the offset.

The 1 Hz component appears at bins one and seven. A cosine can be written as two rotating vectors of equal size, one turning each way. Both have magnitude 1.5. At a matching bin each contribution points in the same direction, giving a total magnitude of 8 × 1.5 = 12.

~~~text
Bin       Interpretation          Magnitude
 0         Constant level             16
 1         Positive 1 Hz              12
 7         Negative 1 Hz              12
~~~

A plot showing only nonnegative frequencies should report amplitude three at 1 Hz. Divide the bin magnitude by eight, then double it to include the matching negative-frequency contribution. For the constant level divide by eight alone. Otherwise the viewer would report a baseline of four.

This calibration assumes a tone that completes a whole number of cycles in the window. An off-bin tone spreads its contribution across several bins, so one height alone can underestimate its amplitude.

### Predict

A 16-sample transform has magnitude 8 at bin zero and 24 at bin three. What are the constant level’s magnitude and the 3-bin cosine’s amplitude in order?

### Hint

Divide both heights by sixteen. Only the interior frequency bin gets a factor of two.

### Answer

**0.5, 3**. The constant level has magnitude 8/16. The positive-frequency component contributes 24/16, which doubles to three when paired with its negative counterpart.

## Handle the highest frequency carefully

With eight samples per second the highest distinct nonnegative bin is four, at 4 Hz. A cosine at this frequency with amplitude two and zero phase alternates between +2 and −2.

At bin four the transform multiplies these values by alternating +1 and −1. Every contribution becomes +2, yielding a magnitude of 16. The amplitude estimate is 16/8 = 2. Doubling would count the same bin twice because negative four wraps to positive four in a transform of length eight.

With an odd number of samples there is no bin exactly at half the sample rate. For nine samples the last nonnegative bin is four. It has a distinct partner at bin five and does require doubling.

Phase also matters at the highest frequency for even lengths. A sine at that frequency with zero initial phase vanishes at the sample points. The displayed amplitude describes the alternating component present in the samples.

### Predict

For nine samples, the magnitude at bin four is 9. What amplitude should the one-sided display report for that bin?

### Hint

Check whether bin four is its own partner. The reflected index is nine minus four.

### Answer

**2**. Its partner is bin five. Each contributes 9/9 = 1, giving amplitude two.

## Scale a one-sided amplitude plot

Implement `amplitudes(magnitudes)` for a nonempty list of unscaled Fourier magnitudes from a real-valued signal. The array length is the number of samples. Return the scaled heights for bins zero through the integer part of half that length, inclusive.

### Starter

~~~js
function amplitudes(magnitudes) {
  return magnitudes.slice(0, Math.floor(magnitudes.length / 2) + 1)
}
~~~

### Test cases

~~~json
[
  [[[16,12,0,0,0,0,0,12]],[2,3,0,0,0]],
  [[[0,0,0,0,16,0,0,0]],[0,0,0,0,2]],
  [[[0,0,0,0,9,9,0,0,0]],[0,0,0,0,2]],
  [[[4,2,4,2]],[1,1,1]],
  [[[5]],[5]],
  [[[6,3,3]],[2,2]]
]
~~~

### Hint

A bin has no distinct partner when its index is zero or twice its index equals the array length.

### Solution

~~~js
function amplitudes(magnitudes) {
  const n = magnitudes.length
  const result = []
  for (let k = 0; k <= Math.floor(n / 2); k++) {
    const factor = k === 0 || 2 * k === n ? 1 : 2
    result.push(factor * magnitudes[k] / n)
  }
  return result
}
~~~

A real signal has equal magnitudes at reflected frequency indices. Counting each ordinary pair once in the output and giving it a factor of two produces a one-sided amplitude display. The two possible unpaired bins receive a factor of one.

Use the viewer to test a pure constant, a bin-centered cosine and an alternating sequence. These three inputs isolate the special cases. A power display would use a different scaling rule because power depends on squared amplitude.

## Track a steady tone as the recording grows

A sensor samples a 5 Hz cosine of amplitude three at 20 samples per second. A constant offset of one sits underneath the oscillation. The team records one, two, three and four complete cycles and computes the unscaled Fourier magnitudes of each record.

The same physical tone moves to a different bin with each recording length. A record of N samples has bin spacing 20/N Hz. The 5 Hz tone therefore occupies bin N/4, with a partner at N − N/4.

Each extra cycle adds another four samples with the same phase pattern. The unscaled magnitudes at those two bins grow in proportion to N, just like the offset at bin zero. The amplitude display accounts for that growth by dividing by N.

In each result, find the bin with height three. Check its frequency by multiplying the index by the bin spacing. An index alone cannot identify a physical frequency without the recording length and sampling rate.

### Inputs

~~~json
[
  ["One cycle",[[4,6,0,6]]],
  ["Two cycles",[[8,0,12,0,0,0,12,0]]],
  ["Three cycles",[[12,0,0,18,0,0,0,0,0,18,0,0]]],
  ["Four cycles",[[16,0,0,0,24,0,0,0,0,0,0,0,24,0,0,0]]]
]
~~~

### Predict

For a recording of five full cycles, what is the unscaled magnitude at the positive-frequency bin for the tone?

### Hint

Each cycle has four samples. The positive-frequency bin contains half the cosine amplitude times the number of samples.

### Answer

**30**. Five cycles give 20 samples. The matching bin is five and its magnitude is 20 × 3/2 = 30.

### Observations

~~~json
[
  [[1,3,0],"Bin one is 5 Hz. Dividing six by four and doubling gives three."],
  [[1,0,3,0,0],"The new spacing is 2.5 Hz. Bin two still represents 5 Hz."],
  [[1,0,0,3,0,0,0],"The matching magnitudes at bins three and nine each contribute one and a half."],
  [[1,0,0,0,3,0,0,0,0],"The peak is at bin four. Its raw magnitude is four times the first recording’s, but the displayed height is unchanged."]
]
~~~

### Transfer

An engineer keeps the recording time at one second but doubles the sampling rate to 40 samples per second. Find the new bin index, unscaled magnitude and displayed height. What does the sampling rate change here?

### Worked solution

The 40 samples still cover one second, so the spacing remains 1 Hz and the tone stays at bin five. The raw magnitude doubles to 40 × 3/2 = 60. The display reports 2 × 60/40 = 3. A higher rate extends the observable range to 20 Hz while the unchanged recording duration preserves the bin spacing.
