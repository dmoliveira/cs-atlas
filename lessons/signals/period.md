# How fast is the wheel turning if the sensor sees six flashes?

A light sensor watches two identical reflective strips mounted on opposite sides of a wheel. Its log contains a regular train of pulses. The student reading the graph says the wheel turns six times in the displayed interval because there are six visible peaks. Two details matter before converting that observation to revolutions per minute. What interval did the peaks span, and how many pulses occur in one revolution?

## Measure between equivalent points in the cycle

A periodic signal repeats after a positive time T, meaning x(t + T) = x(t) for every t in the model. When there is a smallest positive repeat time, call it the **fundamental period**. A multiple of that time also reproduces the signal. Frequency f counts cycles per second and is measured in hertz. With T in seconds, f = 1/T.

Choose corresponding features when measuring a period. A rising zero crossing and the next rising zero crossing of a sinusoid are one cycle apart. A rising crossing followed by a falling crossing spans only half a cycle. A signal with several peaks of different heights may require a longer interval before its entire shape repeats.

Six successive identical pulses give five gaps from the first pulse to the sixth. If those pulses occur at 10, 30, 50, 70, 90 and 110 ms, the observed span is 100 ms. Divide by five gaps to obtain a 20 ms pulse period. The sensor signal therefore repeats fifty times per second. With two equally spaced strips, the wheel completes twenty-five revolutions per second, or 1500 revolutions per minute.

## Translate between time, cycles and phase

A sinusoid can be written x(t) = A cos(2πft + φ). The amplitude A sets the scale. The initial phase φ sets where in its cycle the signal begins. Increasing time by one period increases the angle by 2π radians, one complete turn. The angular frequency ω = 2πf uses radians per second. Treating ω as hertz would introduce a factor of 2π.

Sampling at fₛ samples per second puts sample n at time n/fₛ. For a 50 Hz sinusoid sampled at 1000 Hz, each sample advances the phase by 2π × 50/1000 = π/10, so twenty sample intervals complete a turn. The initial phase can change which sample is nearest the peak without changing the ideal period.

A measurement over several cycles can reduce the effect of uncertain endpoint readings. If both endpoint times might be off by one millisecond, their difference can be off by two. Dividing that difference by ten complete periods limits the resulting period error to 0.2 ms under that endpoint model. Actual speed variation would add a different source of error.

## Infer speed from a sampled trace

A wheel has four evenly spaced strips. A sensor records 2000 samples per second and detects equivalent pulses at sample indices 12, 37, 62, 87 and 112. Assume no pulses are missing and speed is constant. Follow the conversions from indices to rotations.

| Quantity | Calculation | Result |
| --- | --- | --- |
| Span | 112 − 12 | 100 intervals |
| Intervals per pulse | 100 / 4 | 25 |
| Pulse period | 25 / 2000 | 0.0125 s |
| Pulse frequency | 1 / 0.0125 | 80 Hz |
| Wheel frequency | 80 / 4 | 20 revolutions/s |
| Rotations per minute | 20 × 60 | 1200 rpm |

Check by predicting the distance between pulses if the wheel speed doubles. The pulse frequency would become 160 Hz and the mean separation would fall to 12.5 sample intervals. A peak finder reporting integer sample positions may then alternate between gaps of twelve and thirteen.

## A one-sample counting error

A trace contains peaks at indices 4 and 24 and no equivalent peak in between. The sampling rate is 1000 Hz.

1. There are twenty-one listed sample values from index 4 through 24 inclusive.
2. The time between the peaks is therefore twenty-one sample intervals.
3. The frequency is roughly 47.6 Hz.

### Feedback

1. The inclusive count is 24 − 4 + 1 = 21 values. Mark the spaces between them separately.
2. **First error.** Twenty-one sample points have twenty gaps. The time difference is (24 − 4)/1000 seconds, or 20 ms.
3. A period of 0.020 seconds gives 50 Hz. The smaller estimate came from treating the starting point as an elapsed interval.

## Recover a period from unequal marks

A second wheel carries two strips separated by a quarter turn. A fixed detector sees consecutive pulses at 0, 5, 20, 25, 40 and 45 ms. Speed is constant and the marks produce identical pulse shapes. Determine the fundamental period of the whole pulse pattern, the wheel speed in rpm and the average number of pulses per second. Explain why using the first gap alone gives a misleading answer.

### Hint

Write the sequence of gaps. Find the shortest time shift that aligns every pulse with another pulse and also preserves the pattern of long and short gaps.

### Solution

The gaps alternate between 5 and 15 ms. Shifting by 5 ms maps the first pulse to the second but would require another pulse at 10 ms. Shifting by 20 ms preserves both gaps and repeats the whole pattern. One revolution takes 0.020 seconds, giving 50 revolutions per second or 3000 rpm.

Each revolution supplies two pulses, so the long-run count is 100 pulses per second. The initial 5 ms describes only a quarter turn. Its reciprocal of 200 per second would describe a train of equally spaced short gaps that the sensor never observed.
