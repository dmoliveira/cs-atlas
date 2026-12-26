# Why does a single vibration light up several frequency bins?

A motor test records a steady 10 Hz vibration. A frequency plot shows a sharp peak when the recording lasts half a second. Shortening the recording to 0.45 seconds spreads the same vibration across several bars. The motor never changed speed. What is each bar actually measuring, and why can the recording length change the picture?

## Build a set of reference waves

Record N equally spaced real samples at rate fₛ. A discrete Fourier transform, or DFT, compares the sequence with reference waves that complete a whole number of cycles in N sample intervals. Bin k corresponds to k cycles across the transform window, so its frequency is kfₛ/N. Adjacent reference frequencies differ by fₛ/N.

The recorded sample positions run from zero through (N − 1)/fₛ. The repeated block used by the transform starts again at time N/fₛ. This distinction explains why the frequency spacing uses N even though the first and last sample timestamps are separated by only N − 1 intervals.

For each bin, calculate a cosine sum and a negative sine sum. The two components allow a wave to match even when its phase differs from the reference cosine. Their combined length gives the unnormalized magnitude.

~~~js
function bin(x, k) {
  let re = 0, im = 0
  for (let n = 0; n < x.length; n++) {
    const angle = 2 * Math.PI * k * n / x.length
    re += x[n] * Math.cos(angle)
    im -= x[n] * Math.sin(angle)
  }
  return { re, im, magnitude: Math.hypot(re, im) }
}
~~~

~~~try
// Add one to every sample. Which magnitude changes? Round tiny floating-point residuals before comparing.
const x = [1, 0, -1, 0]
console.log(x.map((_, k) => Number(bin(x, k).magnitude.toFixed(6))))
~~~

For a nonempty real sequence the zero bin sums all samples. Dividing it by N gives the mean. A constant contributes no energy to the other ideal integer-cycle bins because the positive and negative parts of their reference waves cancel.

## Explain leakage and limited observation time

Sample at 200 Hz for 100 samples. The frequency spacing is 2 Hz. A 10 Hz cosine completes five cycles across the block and aligns with bin five. For real data there is also a matching negative-frequency partner at bin N − 5. A one-sided display often combines the interpretation of those two components.

Keep the rate but take only 90 samples. The window is now 0.45 seconds and the vibration completes 4.5 cycles. No integer bin exactly represents it. Repeating this block can introduce a discontinuity where its end meets its beginning. With a rectangular observation window, the response to a single off-grid frequency spreads across bins, a phenomenon called spectral leakage.

Tapering the ends of a recording can suppress distant leakage while broadening the central peak. Padding the recording with zeros evaluates the same finite data at more frequency positions. It can make a plot easier to read, but the added zeros supply no extra observation of how the motor behaved. Distinguishing close components generally benefits from longer real observations.

## Compute one frequency component by hand

Take x = [1, 0, −1, 0] at 8 samples per second. For bin k = 1 the reference completes one cycle in four samples. Multiply each input by the cosine and negative sine at its phase and accumulate both sums.

| Index | Sample | Phase | Real contribution | Imaginary contribution |
| --- | --- | --- | --- | --- |
| 0 | 1 | 0 | 1 | 0 |
| 1 | 0 | π/2 | 0 | 0 |
| 2 | −1 | π | 1 | 0 |
| 3 | 0 | 3π/2 | 0 | 0 |
| Total | All | One turn | 2 | 0 |

The magnitude is two at frequency 8/4 = 2 Hz. The zero bin sums to zero. Bin three supplies the matching negative-frequency component for the real cosine. For this nonzero, non-Nyquist, bin-centered unit cosine, multiplying the positive magnitude by 2/N recovers amplitude one.

## An attractive but misleading plot

A student collects 100 samples at 200 Hz and pads them with 900 zeros before computing a thousand-point transform.

1. The displayed grid now has spacing 200/1000 = 0.2 Hz.
2. The instrument has therefore observed the motor for five seconds.
3. Two close vibrations will necessarily be distinguishable because the grid is finer.

### Feedback

1. Padding gives more evaluation positions for the frequency response of the available data. The grid spacing calculation is correct.
2. **First error.** The actual observation block covers 100/200 = 0.5 seconds. The final 900 entries are chosen zeros without new measurements.
3. A denser grid can reveal the shape of an existing peak. It cannot guarantee separation when the finite data and noise do not support it.

## Plan a measurement for two nearby tones

A simulated signal contains stable components at 18 and 18.5 Hz. Sample it at 128 Hz. Find the smallest positive integer sample count giving an exact integer bin for each tone with spacing at most 0.5 Hz. Give the two bin indices and the recording duration. Then double the sample count and explain what changes.

### Hint

Start with the bin-spacing inequality. Check that multiplying each frequency by the resulting duration gives a whole number of cycles.

### Solution

The condition 128/N ≤ 0.5 requires N ≥ 256. At 256 the duration is two seconds. The frequencies complete 36 and 37 cycles, giving bins 36 and 37. Both align exactly with the chosen grid under the stable-tone assumption.

With 512 real samples, the duration becomes four seconds and the spacing falls to 0.25 Hz. The components now land at bins 72 and 74. There is one bin between them. This design adds real observation time. The amplitudes, noise, drift and window choice still influence whether two peaks are visible in an actual experiment.
