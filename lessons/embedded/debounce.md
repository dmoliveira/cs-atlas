# Why does a single button press advance the display three pages?

A mechanical button makes and breaks contact several times during one physical press. A small menu program samples the contact and advances on every transition from low to high. A single gesture can therefore produce several page changes. How can a controller distinguish a new stable press from a brief bounce without freezing the rest of the interface?

## Separate the raw sample, accepted level and event

Use a clean digital sample at regular time intervals as the input to a software model. A raw high means the contact was seen active at that instant. An **accepted level** is the controller’s current belief after considering several samples. A press event occurs when the accepted level changes from low to high. Holding the accepted level high should never produce another press event until a release has also been accepted.

Choose a threshold K of three consecutive samples different from the accepted level. Start with the accepted level low and a counter of zero. If the next raw sample agrees with the accepted level, reset the counter. Otherwise increment it. Upon reaching three, replace the accepted level with the current sample and reset the counter. For a binary input every opposing sample has the same value, so one counter is sufficient.

~~~js
function button(k) {
  let stable = false, count = 0
  return raw => {
    count = raw === stable ? 0 : count + 1
    let press = false
    if (count === k) {
      stable = raw
      count = 0
      press = stable
    }
    return { stable, press }
  }
}
~~~

~~~try
// Lower the stability threshold from three samples to two. Predict whether the trace gains a press or changes only its timing.
const sample = button(3)
const trace = '010111101000111'
console.log(Array.from(trace, (x, i) =>
  sample(x === '1').press ? i + 1 : null
).filter(Boolean))
~~~

Pass Boolean samples and a positive integer k. A release changes stable back to false without issuing a press. The rest of the program can continue between samples because the function performs a small update and returns immediately.

## Put time bounds on a sample-count rule

Let the sample interval be Δ. A new level observed at three consecutive sample instants spans two complete intervals from the first observation to the third. If the physical change occurs just after a sample, the controller waits nearly one additional interval before the first observation. For an input that stays changed, the recognition delay is therefore between roughly 2Δ and 3Δ, ignoring scheduling jitter.

The rule certifies agreement at sampled instants. A brief transition between two instants can go entirely unseen. Likewise a short intentional tap may never produce three high samples. Increasing K rejects longer disturbances but also delays intentional events. The right value depends on the measured contact behavior, sampling schedule and expected minimum gesture duration.

The previous digital logic controller detected the change from low to high in a clean sequence. Here the debounced output supplies that sequence. Electrical synchronization and analog signal conditioning are separate concerns outside this software model.

## Replay a press and a bouncing release

Use K = 3 and one sample every 5 ms. Start with stable low. A row containing several samples shows the state after the last one in that group. Count the progress toward the opposite state, resetting on acceptance.

| Sample numbers | Raw levels | Final counter | Stable | Event |
| --- | --- | --- | --- | --- |
| 1 to 3 | 0, 1, 0 | 0 | Low | None |
| 4 to 5 | 1, 1 | 2 | Low | None |
| 6 | 1 | 0 | High | Press |
| 7 to 8 | 1, 0 | 1 | High | None |
| 9 | 1 | 0 | High | None |
| 10 to 12 | 0, 0, 0 | 0 | Low | Release accepted |
| 13 to 15 | 1, 1, 1 | 0 | High | Press |

Two press events occur, at samples six and fifteen. The isolated zero at sample eight never rearms the button. With sample one at time zero, sample six occurs at 25 ms. The first uninterrupted high run began at sample four, ten milliseconds before acceptance.

## A filter that remembers scattered highs

A student counts all high samples since startup, leaving the count unchanged on low samples. The initial accepted level is low.

1. The sequence 1, 0, 1, 0, 1 contains three high observations.
2. Reaching a total of three high observations satisfies a three-consecutive-sample rule.
3. The fifth sample should emit a press.

### Feedback

1. The total is correct. It describes frequency within the window rather than the length of an uninterrupted run.
2. **First error.** Each zero agrees with the accepted level and must reset the candidate counter. No two highs are adjacent here.
3. The last sample raises the correct counter to one. Accepting it would turn intermittent noise into a full press.

## Meet a rejection and latency requirement

A lab simulation samples every 4 ms. Reject any isolated high pulse strictly shorter than 8 ms while accepting a sustained high no later than 13 ms after it begins. Assume exact sampling intervals and negligible processing time. Choose the smallest integer K that satisfies both requirements and determine whether a pulse lasting 9 ms is guaranteed to be detected.

### Hint

The shortest span covering K samples is (K − 1) times the interval. For the slowest recognition, include the wait until the first high sample.

### Solution

K = 2 could accept a pulse that covers two samples four milliseconds apart, so it fails the rejection rule. K = 3 requires a span of eight milliseconds and cannot accept a shorter pulse. The maximum wait for sustained high is at most three intervals, or twelve milliseconds, which fits the thirteen-millisecond target.

A nine-millisecond pulse can cover samples at 0, 4 and 8 if aligned favorably. A pulse beginning just after zero and ending just after nine covers only 4 and 8. Its detection is therefore phase dependent.
