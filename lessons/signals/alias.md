# How can a wheel appear to turn backward in a video?

A camera records ten frames per second. A wheel with one visible marker turns seven times per second clockwise. Across consecutive frames the marker seems to move three tenths of a turn counterclockwise. Did the wheel reverse direction, or could the camera be hiding part of each turn? This ambiguity also appears in electrical measurements and digital signal processing.

## Compare positions only where the camera looks

At frame n the time is n/10 seconds, so the clockwise motion has completed 7n/10 turns. A different wheel turning three times per second in the opposite direction would have completed −3n/10 turns. The difference between these positions is exactly n complete turns. A marker looks identical after any whole number of rotations.

This is **aliasing**. Different continuous motions produce the same discrete observations. If the sensor records the horizontal position of the marker as a cosine, direction is also hidden by the even symmetry of cosine. Taking the initial marker to be at angle zero, these sampled horizontal positions obey the same identity.

~~~text
cos(2π × 7n/10)
  = cos(2πn − 2π × 3n/10)
  = cos(2π × 3n/10)
~~~

Sampling a sinusoid at rate fₛ therefore cannot distinguish frequencies separated by an integer multiple of fₛ when phase is matched. For a real cosine with zero initial phase, reflection of the frequency about zero also gives the same values. For other phases remember to transform the phase when reflecting the direction.

## Give reconstruction a defensible assumption

A common way to choose a representative for a real sampled tone is to subtract multiples of the sample rate until the signed frequency lies between −fₛ/2 and fₛ/2, then take its magnitude. The 7 Hz example becomes −3 Hz, reported as a 3 Hz real tone. The result explains what the samples support within that restricted band.

To recover a signal known to contain no frequencies above a finite upper limit B, ideal uniform sampling faster than 2B provides separation between spectral copies under the usual band-limited model. Sampling exactly twice a tone can be treacherous. A sine wave starting at zero and sampled at every half-cycle produces only zeros. Those measurements cannot reveal its amplitude.

In a physical system, apply a suitable low-pass filter before sampling to attenuate frequencies outside the desired band. Choose a rate that leaves room for the filter’s transition region. Once a high frequency and a lower one have produced the same samples, a digital operation on those samples alone cannot recover which source generated them.

## Compare two waves one frame at a time

Sample cosines of 2 Hz and 6 Hz at 8 samples per second. Express phase in turns and reduce it modulo one. The last column gives the common horizontal position. Use the symmetry around half a turn to predict the next value.

| Sample n | Time | 2 Hz turns | 6 Hz turns | Both values |
| --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 1 |
| 1 | 1/8 s | 1/4 | 3/4 | 0 |
| 2 | 2/8 s | 1/2 | 1/2 | −1 |
| 3 | 3/8 s | 3/4 | 1/4 | 0 |
| 4 | 4/8 s | 0 | 0 | 1 |

The first and last rows repeat the same phase. Longer observation at exactly the same sample rate preserves the equality forever for these ideal tones. More samples can refine your estimate of the apparent frequency while leaving the underlying ambiguity untouched.

## A filter placed too late

A student wants to protect a 3 Hz measurement from unwanted 7 Hz interference and uses a 10 Hz sampler.

1. The two zero-phase cosines yield identical sample sequences.
2. A digital filter that keeps the sampled 3 Hz pattern will also keep that contribution from the 7 Hz interference.
3. Collecting twice as many samples at the same rate will separate the two patterns.

### Feedback

1. The two frequencies add to the sample rate. Cosine symmetry and whole turns give equality at every integer sample.
2. A filter receiving identical input sequences must respond identically to those sequences under the same initial conditions.
3. **First error.** The identity holds for every sample index, including all future ones. Change the acquisition conditions or filter the interference before sampling.

## Distinguish two candidate vibration rates

A stationary instrument is known to vibrate at either 17 Hz or 23 Hz, with one pure cosine component and a stable frequency. A 40 Hz recording shows a 17 Hz component. Find the apparent component under each hypothesis if you repeat the measurement at 48 Hz. Would a second measurement at 20 Hz be useful for separating the same candidates?

### Hint

For each rate, first move both candidate frequencies into the signed interval from minus half the sampling rate to plus half. Compare their magnitudes.

### Solution

At 40 Hz, 17 stays at 17 while 23 becomes 23 − 40 = −17. Both magnitudes are 17. At 48 Hz the half-rate is 24, so both original frequencies are inside the interval and remain 17 and 23. A sufficiently long, clean recording at that rate separates the candidates.

At 20 Hz, subtract 20 from each frequency to obtain −3 and +3. Their magnitudes again agree. Changing the sample rate can help, but selecting it requires checking the actual candidate set and the quality of the measurements.
