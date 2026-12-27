# Capture a sum exactly once per button press

A student presses the capture button on the adding machine. The button may stay down while ten clock edges occur. A register with enable tied directly to the button would capture on every one of those edges. The testing log needs one event for each new press.

Assume a clean button signal sampled once per edge. Let the previous sampled value be p and the new one be b. A capture occurs when p is zero and b is one. The next state is b, so the controller remembers whether the button was down at the most recent edge.

~~~text
Previous    Current    Capture    New state
   0           0          0           0
   0           1          1           1
   1           0          0           0
   1           1          0           1
~~~

The table describes a machine with two states. A high input from the released state triggers capture. A high input from the held state does nothing. A low input returns the machine to the released state, allowing another capture.

The memory is necessary. Imagine two histories ending with the same high input. In the first the prior input was low, and in the second it was high. The required outputs differ. No function of the current input alone can distinguish those histories.

Start the system with the previous sample set to zero. This convention treats a button already down at startup as a new press. A device that must wait for a release before accepting input should initialize differently.

### Predict

Starting released, the machine samples 0, 1, 1, 1, 0, 1 and 0. Enter the one-based numbers of all capture edges in order.

### Hint

Write the previous sample beside each new one. Only a low-to-high transition can produce a pulse.

### Answer

**2, 6**. The second sample begins a run of three highs. The low at edge five restores the released state, and edge six begins a new press.

## Decide what happens when reset and capture coincide

Reset clears the display to zero. A clock edge can receive reset and a new press at the same time. Without a priority rule, two engineers can produce different valid-looking simulations.

Choose reset as the first priority. During reset the display becomes zero and no capture occurs. Still remember the current button value. This prevents a button held through reset from creating a new event as soon as reset ends.

Suppose a user presses the button during reset, holds it one more edge, releases it and presses again. The first edge clears the display and records a high. The second edge sees a previous high and does nothing. The third edge records a low. The fourth edge captures the sum. Only the final press appears in the log.

A different controller might clear the previous-button register as well. That design would treat the held button as new on the first edge after reset. Both rules can be implemented, but the expected observations depend on the agreed specification.

Mechanical switches can bounce between high and low when pressed. The controller detects transitions in sampled values. A sequence such as 1, 0, 1 during one physical press could produce two events. A separate debouncing stage would need to clean up the signal before it reaches this state machine.

### Predict

The display begins at 5 with the button released. Three samples carry [button, reset, sum] values [1, 1, 14], [1, 0, 7] and [0, 0, 9]. Enter the final display and capture count under the reset-first policy.

### Hint

The first sample clears the display. Track its button value even though the sum is ignored.

### Answer

**0, 0**. Reset clears the display to zero and remembers the high button. The held button at the next edge creates no event. The final low only prepares for a future press.

## Simulate a capture controller with reset

Implement `controller(samples)`. Each sample is [button, reset, sum] in the order described above. The display and prior button begin at zero. Return [final display, total captures]. Count captures across the whole run, even if a later reset clears the display.

### Starter

~~~js
function controller(samples) {
  let display = 0
  let captures = 0
  for (const [button, reset, sum] of samples) {
    if (reset) display = 0
    else if (button) {
      display = sum
      captures++
    }
  }
  return [display, captures]
}
~~~

### Test cases

~~~json
[
  [[[]],[0,0]],
  [[[[1,0,6],[1,0,8],[1,0,9]]],[6,1]],
  [[[[1,1,14],[1,0,7],[0,0,9]]],[0,0]],
  [[[[1,0,4],[0,0,5],[1,0,12]]],[12,2]],
  [[[[1,0,16],[0,1,4]]],[0,1]]
]
~~~

### Hint

Save one previous-button bit. Test it before recording the current button, then update it on every edge.

### Solution

~~~js
function controller(samples) {
  let display = 0
  let captures = 0
  let previous = 0
  for (const [button, reset, sum] of samples) {
    if (reset) display = 0
    else if (button && !previous) {
      display = sum
      captures++
    }
    previous = button
  }
  return [display, captures]
}
~~~

The update of previous is deliberately outside the reset and capture branches. A low sample can rearm the controller, and a high sampled during reset still has meaning for the next edge.

To finish the adding machine, combine the arithmetic with the controls. Verify all 256 input pairs with one capture per pair and a release between captures. Then hold the button down while changing operands. The displayed word should stay fixed and the event count should increase only once.

## Move a reset through a single button press

A tester holds the capture button down for two clock edges and releases it on the third. The adder presents sums of seven, nine and eleven. The controller captures only on a transition from released to pressed.

Reset has priority over capture. It clears the display and still records the current button level. The capture count records accepted presses over the entire run, even if the display is cleared later.

Keep the button readings and sums unchanged. Move a one-edge reset from the press to the hold and then to the release. Compare each final display with the capture count.

This experiment asks what evidence survives a reset. A zero display can mean a valid capture was erased or that no capture ever took place.

### Inputs

~~~json
[
  ["No reset",[[[1,0,7],[1,0,9],[0,0,11]]]],
  ["Reset at press",[[[1,1,7],[1,0,9],[0,0,11]]]],
  ["Reset during hold",[[[1,0,7],[1,1,9],[0,0,11]]]],
  ["Reset at release",[[[1,0,7],[1,0,9],[0,1,11]]]]
]
~~~

### Predict

How many trials end with the display cleared but a recorded capture?

### Hint

Find the rows where the final pair is [0, 1].

### Answer

**2**. The hold and release resets occur after the initial press has been counted. A reset at the press prevents the capture itself.

### Observations

~~~json
[
  [[7,1],"The first edge captures seven. Holding the button creates no further event."],
  [[0,0],"Reset suppresses the rising edge. The held button is remembered."],
  [[0,1],"Seven was captured before the reset erased the display."],
  [[0,1],"The final edge clears the display while the capture count stays one."]
]
~~~

### Transfer

A designer also clears the remembered button level on every reset. What would happen in the reset-at-press trial? Explain how to detect that alternative design from the final pair.

### Worked solution

Reset at the first edge would leave the remembered level at zero. The still-pressed button would look like a new rising edge on the second clock, capturing nine. The result would be [9, 1] instead of [0, 0]. This test distinguishes the handling of button history without needing an internal signal probe.
