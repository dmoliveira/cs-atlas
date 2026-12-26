# Why do two connected registers disagree for one tick?

A scoreboard has a current score and a previous score so spectators can see the most recent change. The designer connects the current register’s output directly to the previous register’s input. Both registers receive the same clock. When a new score arrives, why does the second display still show the old one? Why is that useful?

## Separate the value on a wire from the stored value

Begin with a single bit of storage. Call the input D and the stored output Q. In our model a rising edge is a change of the clock from low to high. The device samples D at that event. Between rising edges Q retains its last sampled value, even if D changes many times. A **register** groups bits that sample together so they can hold a whole score.

Draw two vertical lines for consecutive rising edges. In the interval between them, write the current Q under the first line and the value you want next beside the second line. The job of the intervening logic is to produce that next D from the current outputs and the external inputs.

For the scoreboard, suppose the current score is 6, the previous score is 4 and the input has settled to 9. Immediately before the edge the two D inputs are 9 and 6. After the edge the stored scores are 9 and 6. The new 9 on the current output is available to the second register for a future sample.

## Compute the next state from one snapshot

Writing a simulator with ordinary assignments creates a trap. If you overwrite the current score before reading it for the previous score, both values become 9. Use a snapshot or construct the entire next state separately.

~~~js
function tick(state, score, enabled) {
  if (!enabled) return state
  return { current: score, previous: state.current }
}
~~~

~~~try
// Change the middle enable signal to true. Which value will the final previous register hold?
let state = { current: 6, previous: 4 }
state = tick(state, 9, true)
state = tick(state, 3, false)
console.log(tick(state, 8, true))
~~~

The enable bit controls whether a new event counts. One hardware implementation routes each register’s own output back to its input when disabled. Sampling the same bits again leaves the stored value unchanged. A **reset** can select a known initial value. Specify which request wins if reset and enable arrive together.

Real signals take time to travel. The input needs to be stable for a short interval before the edge, called setup time, and for a short interval after it, called hold time. Our snapshot model assumes these conditions are met. A transition too close to the sample lies outside that simple model. The clock gives us an agreement about when values count, and the circuit has to respect it.

## Follow an enabled three-bit counter

The counter starts at 5. At each rising edge, reset has first priority and writes zero. Otherwise enable adds one, keeping only the low three bits. With both signals low the counter holds. Predict the value just after each edge.

| Edge | Before | Reset | Enable | After |
| --- | --- | --- | --- | --- |
| 1 | 101 | 0 | 1 | 110 |
| 2 | 110 | 0 | 0 | 110 |
| 3 | 110 | 0 | 1 | 111 |
| 4 | 111 | 0 | 1 | 000 |
| 5 | 000 | 0 | 1 | 001 |
| 6 | 001 | 1 | 1 | 000 |

At edge four the arithmetic gives 1000. The three storage bits keep 000. Edge six reaches the same pattern by a different route. To reconstruct the history from a trace, record control inputs as well as outputs. A zero alone cannot tell you whether the counter wrapped or reset.

## Simultaneous exchange

Two registers A and B start at 2 and 7. Each D input is wired to the other register’s output. A proposed simulation runs one rising edge.

1. First update A to 7 and immediately use this new A as the sample for B on the very same edge.
2. This puts 7 in B.
3. Future edges will keep the pair at 7 and 7.

### Feedback

1. **First error.** Both samples come from the pre-edge state. B sees the old A, which was 2, even though the simulator happened to update A first.
2. The second result follows from using a value too early. The correct pair after one edge is A = 7 and B = 2.
3. An equal pair would stay equal, but the actual exchange alternates between (2, 7) and (7, 2). A two-edge test reveals the lost value.

## Delay a signal by accepted samples

Three one-bit registers X, Y and Z start at zero. On each enabled edge, X takes the external bit, Y takes X and Z takes Y. Otherwise all hold. For input bits 1, 0, 0, 1, 0, 1 and enable bits 1, 0, 1, 1, 0, 1, give the three-bit state XYZ after every edge. Which original input appears on Z at the last edge? State a rule that works with any number of disabled ticks.

### Hint

Cross out the disabled samples before tracing the shift. Put the repeated states back into the original timeline afterward.

### Solution

The accepted inputs are 1, 0, 1 and 1 from edges 1, 3, 4 and 6. The accepted states are 100, 010, 101 and 110. Restoring the holds gives 100, 100, 010, 101, 101, 110. The final Z is the zero sampled at edge 3.

After at least three accepted samples, X holds the newest one, Y the previous accepted one and Z the one before that. Each enabled edge shifts this description forward by one sample. Disabled edges preserve every part of it, so delays measured in clock ticks may vary even though the delay measured in accepted samples is fixed.
