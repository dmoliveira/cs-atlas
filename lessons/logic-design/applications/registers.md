# What does the display remember between clock edges?

A hand-operated adding machine has two switch banks and a display. With a purely combinational circuit, changing either switch bank immediately starts a new calculation. A student who moves two switches one after the other can briefly see a value they never intended to enter.

A register stores the displayed word. At each rising clock edge the register samples its input if enable is high. Otherwise it keeps the previous word. We assume the switches and adder output are stable around the sampling edge.

Suppose the display starts at zero. Before edge one the switches produce 5, but enable is low. Before edge two they produce 12 and enable is high. The display changes to 12 only at the second edge. A later change in the switches leaves the display at 12 until another enabled edge arrives.

~~~text
Edge     Adder result     Enable     Display after edge
  1           5              0               0
  2          12              1              12
  3          18              0              12
  4           7              1               7
~~~

An enabled edge with the same input as the stored value captures a word without changing any lamps. Counting visible display changes can therefore underestimate capture events.

A clock edge and an enable signal are different. The clock says when sampling happens. Enable says whether the register should accept that sample. An enable transition without an edge does not update the state in this model.

### Predict

The displayed value begins at 8. At four successive edges the adder results are 3, 4, 4 and 19, with enables 0, 1, 1 and 0. Enter the displayed value after each edge.

### Hint

Keep the previous value at a disabled edge. Copy the incoming value at each enabled edge, including repeated values.

### Answer

**8, 4, 4, 4**. The second edge captures 4. The third captures the same value again. The first and fourth edges have enable low.

## Pipeline the display and its history

Add a second register to remember the previous displayed result. Both registers receive the same clock and enable. The first samples the adder output. The second samples the first register’s output.

Start with the pair [display, history] equal to [7, 2]. On an enabled edge with a new result of 11, the first register becomes 11. The second must become 7 because that was the first register’s value before the edge. At the next enabled edge with a result of 6, the pair becomes [6, 11].

An ordinary sequential program can easily get this wrong. The assignment `display = input` followed by `history = display` gives both variables the new value. Hardware samples both old inputs before publishing the new state. A simulator should first compute all next values from one snapshot.

A useful technique is a simultaneous assignment in which the right side is calculated before either destination changes. In JavaScript, `[display, history] = [input, display]` has this effect. Using separate variables for the next state can make a larger design easier to read.

If enable is low, both registers hold. The history then records the previous accepted result even if many disabled edges have passed. A system that wants the value at the previous physical clock edge needs a different enable rule for the second register.

### Predict

The initial pair is [4, 1]. Successive inputs are 12, 21 and 9, with enables 1, 0 and 1. Enter the final display and history values.

### Hint

Write the pair after each enabled edge. The disabled edge cannot insert a value into the history.

### Answer

**9, 12**. The first capture gives [12, 4]. The second edge holds that pair. The final capture gives [9, 12].

## Simulate the two-register display

Implement `capture(initial, samples)`. The initial pair contains display and history in that order. Each sample is [adder result, enable] with enable zero or one. Return the final pair. All displayed numbers fit in five bits.

### Starter

~~~js
function capture(initial, samples) {
  let [display, history] = initial
  for (const [value, enabled] of samples) {
    if (enabled) {
      display = value
      history = display
    }
  }
  return [display, history]
}
~~~

### Test cases

~~~json
[
  [[[4,1],[[12,1],[21,0],[9,1]]],[9,12]],
  [[[5,2],[]],[5,2]],
  [[[8,4],[[5,0],[7,0]]],[8,4]],
  [[[7,2],[[11,1]]],[11,7]],
  [[[0,0],[[15,1],[16,1],[30,1]]],[30,16]]
]
~~~

### Hint

Capture the old value of display before assigning the new input to it.

### Solution

~~~js
function capture(initial, samples) {
  let [display, history] = initial
  for (const [value, enabled] of samples) {
    if (enabled) {
      history = display
      display = value
    }
  }
  return [display, history]
}
~~~

The order in this particular program preserves the old display until history has copied it. For more complicated feedback circuits, use a separate next-state object so that every calculation sees the same old inputs.

In your adder simulator, try changing both operand switches with enable low. The visible sum should hold. Capture a new sum once the inputs have settled, then verify that the old result appears in the history register.

## Find which clock edges can change the history

A pair of registers holds the latest displayed sum and its predecessor. A tester begins with a display of nine and a history of three. The adder presents the values ten, twelve and fifteen on three successive clock edges.

To understand the history rule, mark only enabled edges. Each enabled edge copies the old display into history and then installs the new value. A disabled edge leaves both registers alone.

Keep the adder outputs fixed and vary the enable sequence. Some tests produce the same final display with different history values. That is a useful way to check whether the second register actually stores the previous accepted sample.

A single final display reading cannot establish the full sequence of events. The pair holds more information, but information about still earlier events can also disappear.

### Inputs

~~~json
[
  ["Enable all",[[9,3],[[10,1],[12,1],[15,1]]]],
  ["Skip the middle",[[9,3],[[10,1],[12,0],[15,1]]]],
  ["Only the last edge",[[9,3],[[10,0],[12,0],[15,1]]]],
  ["Skip the last edge",[[9,3],[[10,1],[12,1],[15,0]]]]
]
~~~

### Predict

How many runs finish at fifteen while retaining the initial display value in history?

### Hint

The desired final pair is [15, 9]. Trace which enabled edge can move nine into history.

### Answer

**1**. Only the third trial has a single enabled edge at the last sample. Earlier captures replace the original display before that edge.

### Observations

~~~json
[
  [[15,12],"The last two captures are twelve and fifteen."],
  [[15,10],"The middle result never reaches the display."],
  [[15,9],"The initial display becomes the history after the only capture."],
  [[12,10],"The last sample does not change either register."]
]
~~~

### Transfer

Can different enable sequences produce the same final pair even when all three adder values are distinct? Use the same initial values and construct two examples.

### Worked solution

Enabling all three edges yields [15, 12]. Disabling the first edge while enabling the second and third gives that same pair. The final two accepted samples occupy both registers, so the first capture is no longer visible.
