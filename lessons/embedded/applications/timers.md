# Keep a sampling schedule across counter rollover

A greenhouse controller has an eight-bit timer that increments every millisecond. At 255 it wraps to zero. A sensor reading taken at counter value 250 should be repeated ten milliseconds later.

Count the ticks. Five increments reach 255, the sixth reaches zero and the tenth reaches four. A comparison that waits for the counter to reach 260 can never succeed because the register cannot represent it.

The elapsed time within a single revolution is the forward difference modulo 256. Subtracting the previous reading from the current one gives 4 − 250 = −246. Adding 256 recovers ten.

~~~text
Previous    Current    Forward ticks
  250         252            2
  250         255            5
  250           0            6
  250           4           10
~~~

If the controller polls at counter value six, twelve ticks have passed. The sensor is due even though the counter skipped over the exact target value between polls. Use an elapsed-time comparison that allows a late observation.

This calculation assumes fewer than 256 ticks separate the two readings. A complete extra revolution makes the same pair of register values possible. An overflow counter or a guaranteed maximum polling interval can supply the missing information.

### Predict

A reading was taken at 253. The next poll observes five. How many ticks have elapsed, assuming less than one revolution?

### Hint

The first three ticks reach zero. Count five more.

### Answer

**8**. The difference is 5 − 253 = −248. Adding 256 gives eight ticks.

## Avoid drift when an observation arrives late

Suppose the planned reading times are 250, 260 and 270 on an unwrapped clock. The second sample actually occurs at 262 because the controller was busy. Restarting the ten-tick interval from this observation schedules the third reading for 272.

A fixed schedule keeps the original phase. Advance the planned reading time by ten, yielding 270. The next delay is eight ticks. The controller catches up to the intended rhythm after one late sample.

If a long pause spans several planned readings, the controller cannot reconstruct the missing sensor history. It can count the missed slots and choose whether to sample immediately or wait for the next scheduled time.

For the greenhouse experiment, log the intended tick and the actual tick separately. A simulated temperature change during a skipped interval could explain why the fan starts late.

### Predict

The last planned tick was 250 and the next poll arrives at unwrapped tick 273. With a ten-tick period, how many new scheduled readings are now due and what is the latest planned tick? Enter count first.

### Hint

List the planned times after 250 that are no later than 273.

### Answer

**2, 270**. The readings at 260 and 270 are due. The next one is at 280.

## Advance a wrapped schedule without drifting

Implement `due(last, now, period, modulus)` for integer counter values in [0, modulus) and a period from one to modulus − 1. Fewer than modulus ticks elapsed since the last planned sample. Return [number of new slots due, counter value of the latest planned sample]. If no slot is due, keep last.

### Starter

~~~js
function due(last, now, period, modulus) {
  return [now >= last + period ? 1 : 0, now]
}
~~~

### Test cases

~~~json
[
  [[250,4,10,256],[1,4]],
  [[250,6,10,256],[1,4]],
  [[250,17,10,256],[2,14]],
  [[253,5,10,256],[0,253]],
  [[10,39,7,100],[4,38]],
  [[0,0,1,16],[0,0]]
]
~~~

### Hint

Compute forward elapsed ticks using the modulus. Count complete periods, then advance the planned time by that many periods.

### Solution

~~~js
function due(last, now, period, modulus) {
  const elapsed = (now - last + modulus) % modulus
  const count = Math.floor(elapsed / period)
  const planned = (last + count * period) % modulus
  return [count, planned]
}
~~~

Adding the modulus before taking the remainder keeps the intermediate value nonnegative. The number of complete periods tells us how far the ideal clock should progress. Any leftover ticks describe the delay relative to the last scheduled slot.

Run the greenhouse simulation with polls delayed by one or two ticks. Compare the planned timeline with a version that restarts the interval from each actual observation.
