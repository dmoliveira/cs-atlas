# How can a two-level output produce a controllable average?

A simulated panel indicator has a digital output that can be either 0 or 5 units. A designer wants an average command of 1.5 units. The output cannot hold that intermediate level. Could a carefully timed pattern deliver the requested average, and which other properties of the waveform would remain important to the device receiving it?

## Weight the two levels by time

A periodic signal stays high for tₕ seconds and low for the remainder of its period T. The **duty cycle** D is the fraction tₕ/T. If the two levels are H and L, the area under the signal over a full period is Htₕ + L(T − tₕ). Divide by T to get the time average.

~~~text
mean = DH + (1 − D)L
D = (mean − L) / (H − L)    when H differs from L
~~~

For H = 5, L = 0 and mean 1.5, the duty cycle is 0.3. Over ten equal intervals, stay high for three and low for seven. A target beyond the two levels would require a duty fraction outside [0, 1] and cannot be achieved by switching between those levels alone.

This is pulse width modulation, or PWM. Keeping the period fixed while changing the high time changes the pulse width. The instantaneous value still has only two levels. A receiver that smooths rapidly changing inputs can respond mainly to their average, while another receiver may follow individual transitions. The same mean does not imply the same behavior for every physical system.

## Map the fraction onto timer states

Use a simulated timer that visits counts 0 through N − 1 once per period. Set the output high exactly when count < K. There are K high ticks for integer K between zero and N. The duty is K/N and the repetition frequency is the timer tick rate divided by N.

~~~js
function pwm(tickRate, n, request) {
  const high = Math.round(n * Math.max(0, Math.min(1, request)))
  return { high, actual: high / n, frequency: tickRate / n }
}
~~~

~~~try
// Request the same duty fraction with eight ticks and with a hundred. Which setting gets closer, and what happens to frequency?
console.log(pwm(100000, 8, 0.3))
console.log(pwm(100000, 100, 0.3))
~~~

For a clock of 100000 ticks per second and N = 100, the signal repeats at 1000 Hz and adjacent duty settings differ by one percentage point. Doubling N gives half-percentage-point steps at 500 Hz. With a fixed tick rate, finer control of width trades against repetition frequency.

Verify the endpoints on the intended timer. The abstract comparison can represent K = N for constantly high output, even when a particular register field might store only values through N − 1. A real peripheral may provide separate endpoint handling. This simulation uses the mathematical comparison directly.

## Approximate a command with a small counter

The two levels are 1 and 5. Use N = 16. For each target mean compute the required fraction, multiply by 16 and round the count to the nearest integer. The resulting mean changes in steps of 4/16 = 0.25 units.

| Requested mean | Ideal duty | High ticks | Actual mean |
| --- | --- | --- | --- |
| 1 | 0 | 0 | 1 |
| 1.5 | 0.125 | 2 | 1.5 |
| 2.4 | 0.35 | 6 | 2.5 |
| 3.25 | 0.5625 | 9 | 3.25 |
| 5 | 1 | 16 | 5 |

For 2.4 the ideal high time is 5.6 ticks. Six ticks produce an error of +0.1, while five produce an error of −0.15. In this model rounding a feasible target to the nearest setting bounds the mean error by half a step, or 0.125 units.

## The missing low level

A student calculates the mean of a signal high at 5 for one quarter of each period and low at 1 for the other three quarters.

1. The high portion contributes 0.25 × 5 = 1.25 to the period mean.
2. The remaining portion contributes 0.75 × 1 = 0.75.
3. The commanded mean is 1.25 because only the high pulse counts.

### Feedback

1. The weighting of the high portion is correct. A second term is needed for the low portion.
2. The low level is above zero and contributes to the average during most of the period.
3. **First error.** Add both contributions. The mean is 1.25 + 0.75 = 2. Multiplying only by H works when L is zero.

## Improve average resolution across multiple periods

A simulated output uses levels zero and one with eight timer ticks per period. The requested average is 0.30. Find the closest single-period setting and a repeating pattern of five periods using only two or three high ticks per period that reaches the target exactly over the full pattern. Compare the resulting repetition behavior with a steady setting.

### Hint

Five periods contain forty ticks. Count the high ticks required in that longer interval, then distribute them as evenly as possible among the five periods.

### Solution

The ideal setting is 2.4 ticks. Two high ticks give 0.25 and three give 0.375, so two is closer in a single period. Over forty ticks the required number is twelve. A pattern of 2, 3, 2, 3 and 2 high ticks sums to twelve and gives exactly 0.30.

The short timer periods still contain eight ticks each, but the complete width pattern now repeats every forty ticks. A receiver sensitive to this slower variation may respond differently from one that averages across many pattern cycles. Check the observation interval as well as the long-run mean.
