# Why does a steady note seem to swell and fade?

Two signal generators are set to 12 Hz and 14 Hz. Each produces a cosine of amplitude one, starting at its positive peak. Display their sum on a plot of amplitude against time. At the start both readings are one, so the combined amplitude is two.

A quarter second later, the first generator has made three turns and the second has made three and a half. Their readings are +1 and −1. The sum is zero. At half a second they have each made a whole number of turns again, giving two.

The two oscillations are steady. Their **relative phase** changes by two whole turns per second. Over time the difference between their phase angles cycles through agreement, opposition and agreement again. This produces a beat.

The identity for adding cosines shows the two time scales explicitly.

~~~text
cos(2π × 12t) + cos(2π × 14t)
    = 2 cos(2π × t) cos(2π × 13t)
~~~

The fast factor oscillates at 13 Hz. The magnitude of the slow factor sets the height of its envelope. The sign of that factor reverses at each zero, turning peaks into troughs. Its magnitude peaks every half second, so the beat rate is 2 Hz even though the slow cosine itself has frequency 1 Hz.

In the viewer, plot the two signals individually, then their sum with a common vertical scale. A scale that adjusts to each short window can hide the changing envelope.

### Predict

Two equal cosines start at their peaks with frequencies 30 and 34 Hz. How many milliseconds elapse from the first alignment to the next alignment of their phases?

### Hint

How long does it take the faster wave to complete one extra turn?

### Answer

**250**. The faster wave gains four turns per second. A gain of one turn takes 1/4 second, or 250 milliseconds.

## Find the length of a repeating animation

Suppose the viewer plays a loop of the two original signals. The beat pattern repeats every half second. Does the entire trace repeat at the same interval?

At time T, the two phase advances measured in turns are 12T and 14T. For both phases to return to the start, these quantities must be integers. At T = 0.5 they are six and seven. A shorter positive time cannot work because their difference 2T also has to be a positive integer.

Now change the frequencies to 10 and 13 Hz. The envelope peaks every third of a second. At that instant the generators have made 10/3 and 13/3 turns. They agree with each other, but both have moved a third of a turn away from their starting angle. The sum is −1 at that instant, even though the envelope reaches two.

For integer frequencies, the shortest common period is one second divided by their greatest common divisor. In the second pair the divisor is one. The envelope repeats three times during one complete loop.

### Predict

For generators at 18 and 24 Hz, how many complete turns does each make during the shortest common loop? Enter the slower count first.

### Hint

Find the greatest common divisor of 18 and 24. Divide each frequency by it.

### Answer

**3, 4**. The divisor is six. The common period is 1/6 second, during which the two generators complete three and four turns.

## Choose a sample buffer for two periodic signals

Implement `loopSamples(a, b, rate)`. The two generators have positive integer frequencies a and b in hertz. The positive integer rate is samples per second. Return the smallest positive number of sample intervals after which both phases return to their starting positions. Do not include a duplicate closing sample.

### Starter

~~~js
function loopSamples(a, b, rate) {
  return rate
}
~~~

### Test cases

~~~json
[
  [[12,14,100],50],
  [[10,13,60],60],
  [[18,24,120],20],
  [[18,24,100],50],
  [[7,7,28],4],
  [[10,20,10],1]
]
~~~

### Hint

A loop of length n requires both n × a and n × b to be divisible by rate. Find the common divisor of all three integers.

### Solution

~~~js
function loopSamples(a, b, rate) {
  function gcd(x, y) {
    while (y !== 0) {
      const remainder = x % y
      x = y
      y = remainder
    }
    return x
  }
  return rate / gcd(gcd(a, b), rate)
}
~~~

The two continuous phases repeat every 1/g seconds, where g is the greatest common divisor of a and b. A sample boundary at n/rate seconds coincides with a repeat exactly when n × g is a multiple of rate. Reducing the fraction g/rate gives the smallest such n as its denominator.

At 100 samples per second, the 18 and 24 Hz pair needs fifty sample intervals, covering three continuous loops. Repeating just sixteen or seventeen samples would introduce a phase jump. Draw samples at indices zero through forty-nine, then reuse sample zero for the next frame.

## Find a buffer that closes at the sample boundary

Two rotating markers move at 24 and 36 turns per second. A display stores their positions in a circular buffer. When it reaches the end, the next step must land on the first pair of positions with no jump in either marker’s phase.

In continuous time the markers first return together after 1/12 second. They have completed two and three turns respectively. At 120 samples per second, this instant lies exactly ten intervals after the start.

Changing the rate can put that return between sample instants. At 150 samples per second, it lies 12.5 intervals from the start. The display must continue until a joint return lands on an integer sample index.

For a rate R, look for the smallest positive integer m that makes m × R/12 an integer. The buffer will contain that integer number of intervals. The duration of the stored loop is m/12 seconds.

### Inputs

~~~json
[
  ["120 samples per second",[24,36,120]],
  ["144 samples per second",[24,36,144]],
  ["150 samples per second",[24,36,150]],
  ["154 samples per second",[24,36,154]]
]
~~~

### Predict

At 128 samples per second, how many samples does the shortest buffer need?

### Hint

Reduce 128/12 to a fraction in lowest terms. How many continuous periods will clear its denominator?

### Answer

**32**. Each continuous period contains 32/3 intervals. Three periods give 32 intervals and the first joint return on the sample grid.

### Observations

~~~json
[
  [10,"The first continuous return falls on sample ten. The two markers complete two and three turns."],
  [12,"The first return is again a sample instant. More samples fit into the same duration."],
  [25,"Two continuous periods give exactly 25 intervals. A buffer of either twelve or thirteen samples would introduce a jump."],
  [77,"Six continuous periods fit in half a second. The markers complete twelve and eighteen turns."]
]
~~~

### Transfer

A device can hold 20 pairs of positions and needs at least 130 samples per second. Choose the lowest usable rate among 132, 136, 140 and 144. Explain why the result depends on divisibility as well as speed.

### Worked solution

At 132 the first continuous return is after eleven intervals, so the lowest listed rate already fits. At 136 and 140 the fractions 34/3 and 35/3 require three periods, giving 34 and 35 samples. At 144 the first return takes twelve samples. A slightly faster display can need a much longer buffer.
