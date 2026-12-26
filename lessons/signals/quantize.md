# How many bits does a thermometer need to report a small change?

A greenhouse monitor measures temperatures from 0 up to 32 degrees in a controlled test. The display should represent every in-range reading with an absolute rounding error of at most 0.25 degree. The designer offers six bits per sample. Is that enough? The answer depends on how the bit patterns are assigned to intervals and what happens at the ends.

## Divide the range into bins and choose representatives

Sampling picks **when** to measure. Quantization decides **which allowed value** will represent the measured amplitude. With b bits there are 2ᵇ possible code words. In this model they label equal-width bins covering the half-open interval [L, U). Use the center of each bin as the reconstructed value.

~~~text
levels = 2ᵇ
step = (U − L) / levels
code = floor((x − L) / step)
estimate = L + (code + 0.5) × step
~~~

For b = 6, L = 0 and U = 32 there are 64 bins of width 0.5 degree. Code zero covers [0, 0.5) and reconstructs 0.25. Code one covers [0.5, 1) and reconstructs 0.75. A reading exactly on the shared boundary belongs to the higher bin under this convention. Its error magnitude is 0.25 either way.

Every in-range value lies within half a step of its bin center. The final bin covers [31.5, 32) and reconstructs 31.75. The six-bit design meets the stated rounding target. A different design might put its first and last reconstruction levels exactly at the endpoints. In that case there are one fewer gaps than levels, and the step formula changes.

## Account for clipping and other error sources

A bounded device might clamp an out-of-range code to the nearest legal code. A reading of 35 degrees would then give the same bits as one of 31.9 degrees. The result 31.75 differs from the true value by 3.25, much larger than the nominal half step. This **clipping** loses information about the amount by which the input exceeded the range.

~~~js
function quantize(x, low, high, bits) {
  const n = 2 ** bits
  const step = (high - low) / n
  const index = Math.floor((x - low) / step)
  const code = Math.max(0, Math.min(n - 1, index))
  return { code, estimate: low + (code + 0.5) * step,
           clipped: x < low || x >= high }
}
~~~

~~~try
// Compare two inputs either side of the upper boundary. Can they produce the same code and different clipping flags?
for (const x of [0, 1.99, 2, 7.99, 8]) {
  console.log(x, quantize(x, 0, 8, 2))
}
~~~

Assume finite inputs, a positive range and a small positive integer bit count. Adding a bit doubles the number of bins and halves the ideal step. It leaves sensor bias, electrical variation and calibration error in place. To evaluate the instrument’s overall accuracy, keep separate bounds for each contributor and specify whether the errors could reinforce one another.

## Encode a short sequence near the boundaries

Use three bits for [−4, 4). Each bin has width one. Report the signed error as estimate minus input. Code values below appear in decimal. Predict when a small change in the input will cause a full step in the output.

| Input | Code | Estimate | Signed error | Clipped? |
| --- | --- | --- | --- | --- |
| −4 | 0 | −3.5 | +0.5 | No |
| −0.1 | 3 | −0.5 | −0.4 | No |
| 0 | 4 | 0.5 | +0.5 | No |
| 0.49 | 4 | 0.5 | +0.01 | No |
| 3.9 | 7 | 3.5 | −0.4 | No |
| 5 | 7 | 3.5 | −1.5 | Yes |

The jump from −0.1 to zero crosses a bin boundary. The output changes by one even though the input changed by only a tenth. This particular even-level symmetric quantizer has no reconstruction value exactly at zero. A zero-centered level would require a different allocation of the codes or range.

## A bit count that overlooks zero

A teammate proposes four bits for a sensor with sixteen equal bins.

1. Four bits give sixteen code words.
2. Numbering those bins from zero gives legal indices zero through sixteen.
3. The highest bin can therefore use the binary code 10000.

### Feedback

1. The number of distinct patterns is 2⁴ = 16. The next step is to count the labels inclusively.
2. **First error.** Zero through sixteen would give seventeen indices. The last four-bit index is fifteen.
3. The code 10000 has five bits. The largest four-bit code is 1111, assigned to the sixteenth bin.

## Balance precision and recording space

A sensor covers [−10, 10) volts. Use the center-of-bin rule and require a worst-case quantization error at most 0.02 volt in range. Find the minimum number of bits. At 2000 samples per second for one minute, calculate the payload size with tightly packed bits and with each sample stored in a sixteen-bit word. Ignore headers.

### Hint

The maximum error is half the range width divided by the number of bins. Test the powers of two immediately below and above the required level count.

### Solution

The condition is 10/2ᵇ ≤ 0.02, requiring at least 500 bins. Eight bits provide 256 and nine provide 512. Nine bits give maximum error 10/512 ≈ 0.01953 volt.

One minute contains 120000 samples. Tight packing uses 1080000 bits, or 135000 bytes. Sixteen-bit storage uses 240000 bytes. Packing saves 105000 bytes, while fixed two-byte words make addressing individual samples simpler. The precision requirement determines the number of meaningful bits independently of the storage layout.
