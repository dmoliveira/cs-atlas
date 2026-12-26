# How can one extra timer count make a clock drift by seconds?

A simulated controller is meant to sample a dial every millisecond. Its clock ticks one million times per second, so the programmer loads 1000 into a compare register. A long run produces fewer samples than expected. Before blaming clock accuracy, inspect which values the counter visits and when the hardware reloads it.

## Translate the clock into an integer interval

A hardware timer observes a sequence of clock pulses. A **prescaler** divides the incoming rate by a selected positive integer P. If the source frequency is f, the timer sees f/P ticks per second. One timer tick therefore lasts P/f seconds. Multiply a requested period in seconds by the tick rate to find the ideal number of ticks N.

In our model the counter starts at zero, spends one tick at every integer through the value TOP and returns to zero on the following tick. One event occurs per complete cycle. This explicit convention gives N = TOP + 1. A different timer mode may count both upward and downward or compare before incrementing. Derive its period from its sequence rather than reusing this formula blindly.

~~~text
tick rate      = f / P
interval       = (TOP + 1) × P / f
event frequency = f / (P × (TOP + 1))
~~~

With a 1 MHz source and no division, 1000 ticks take exactly one millisecond. The corresponding TOP is 999. Loading 1000 gives 1001 ticks. The extra microsecond per event accumulates to a full second after one million events, even with a perfect source clock.

## Balance range and resolution

An eight-bit register can hold TOP values from zero through 255, so this timer supports one through 256 ticks per event. At 1 MHz the longest interval without division is 256 microseconds. A prescaler of eight gives an eight-microsecond tick and a maximum period of 2048 microseconds. The one-millisecond target now fits in 125 ticks with TOP = 124.

For a period that is not an exact multiple of the tick duration, compare neighboring integer counts. Rounding to the nearest feasible tick limits the period error to half a tick when both neighbors are allowed. If a requirement says an event must never occur before a specified interval has elapsed, rounding upward may be appropriate. Record the actual period in either case.

A larger prescaler extends the available range while making adjacent settings farther apart. Other sources of timing error include clock tolerance and software response delay. A regular hardware event can coexist with irregular times at which software finishes handling those events.

## Choose a divider for a simulated sampler

Use a 2 MHz clock, an eight-bit inclusive counter, a target interval of 750 microseconds and available divisors 1, 8, 16 and 64. For each divisor choose the nearest feasible count when the ideal count falls within the timer’s range.

| Divisor | Tick | Ideal count | Chosen TOP | Actual period |
| --- | --- | --- | --- | --- |
| 1 | 0.5 µs | 1500 | Too large | Unavailable |
| 8 | 4 µs | 187.5 | 187 | 752 µs |
| 16 | 8 µs | 93.75 | 93 | 752 µs |
| 64 | 32 µs | 23.4375 | 22 | 736 µs |

The four-microsecond tick also allows 187 counts, giving 748 microseconds, equally close to the target. The table rounds the tie upward. Divisors eight and sixteen both give a two-microsecond absolute error for the chosen settings. Alternating neighboring periods could achieve an exact mean if the application can tolerate timing variation.

## A counter that starts at zero

A student uses a 10 kHz timer and wants an event every 5 ms.

1. Each tick takes one tenth of a millisecond.
2. Five milliseconds therefore requires fifty ticks.
3. Set TOP to fifty because the required count equals the last counter value.

### Feedback

1. The reciprocal of 10000 per second is 0.0001 second, or 0.1 ms.
2. Fifty intervals of 0.1 ms give the target period exactly.
3. **First error.** The sequence includes zero. TOP = 50 visits 51 values and lasts 5.1 ms. Set TOP = 49 for fifty ticks.

## Schedule a fractional number of ticks

A simulated timer runs at 1000 ticks per second and must generate exactly sixty events per second on average. Restrict each interval to sixteen or seventeen ticks. Find a short repeating pattern with the right average and specify the TOP values. Calculate the timing error of each of the first three events relative to an ideal evenly spaced sequence. Choose an order that keeps those errors small.

### Hint

Three ideal intervals occupy exactly fifty ticks. Place the shorter interval between the two longer ones and compare cumulative times.

### Solution

Use intervals 17, 16 and 17, totaling fifty ticks for three events. Repeating twenty times gives sixty events in one thousand ticks. With the inclusive count rule the TOP values are 16, 15 and 16.

The actual event times are 17, 33 and 50 ms. The ideal times are 16⅔, 33⅓ and 50 ms. The errors are +1/3, −1/3 and zero milliseconds. The pattern resets its phase error every three events, but the individual periods still vary. This approach suits an average-rate requirement and needs separate evaluation for an application that requires identical intervals.
