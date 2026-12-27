# Model the temperature that the fan changes

A greenhouse warms by two degrees during each interval when its fan is off. With the fan running it cools by one degree per interval. The controller reads at the beginning of each interval and applies its decision immediately.

The fan starts at 30 degrees or above and stops at 26 degrees or below. Between those boundaries it keeps its previous state. Start at 26 with the fan off.

~~~text
Tick    Reading    Command     Next reading
 0        26        off             28
 1        28        off             30
 2        30        on              29
 3        29        on              28
 4        28        on              27
 5        27        on              26
 6        26        off             28
~~~

At tick six the temperature and fan decision both match tick zero. The deterministic model repeats from that state. Each six-interval cycle contains four intervals of cooling and two of warming.

The average change over a cycle is zero. The fan runs for two thirds of the intervals because cooling takes twice as long per degree as warming. A slower fan would need to operate for a larger share of the time.

This is a closed feedback loop. Each command changes the next input. Replaying a fixed list of measurements is useful for comparing switching logic. A dynamic model also reveals how those decisions affect future temperature.

### Predict

How many fan transitions occur from tick zero through tick six inclusive, given the initially off fan?

### Hint

Count changes of command, including the return to off at the final tick.

### Answer

**2**. The fan starts at tick two and stops at tick six.

## Introduce one interval of actuator delay

Suppose a new command takes effect one interval later. At tick two the controller asks the fan to start. The old off command still governs the interval from tick two to three, so the temperature reaches 32.

At tick three the fan starts cooling. It takes six cooling intervals to return to 26 at tick nine. The controller now asks the fan to stop, but one more cooling interval brings the reading to 25.

A delayed response can push the temperature outside both thresholds. The threshold values express when the controller requests a change. The actual extremes also depend on the plant dynamics and the time between sensing and actuation.

For the project, plot the requested command and the applied command on separate rows. Label the temperature at the first request and at the first effective change. This makes the extra interval visible.

### Predict

In the delayed model, what are the first peak temperature and the first low temperature after cooling? Enter peak first.

### Hint

The fan stays off for one interval after the start request and stays on for one interval after the stop request.

### Answer

**32, 25**. The extra warming interval adds two degrees above 30. The extra cooling interval removes one degree below 26.

## Trace the closed feedback loop

Implement `greenhouse(initial, low, high, ticks)` with low < high and an initially off fan. At each tick, start at or above high and stop at or below low. Apply the new command immediately. Return [final temperature, number of transitions, number of intervals with the fan on] after ticks intervals. Warming adds two and cooling subtracts one.

### Starter

~~~js
function greenhouse(initial, low, high, ticks) {
  return [initial + ticks * 2, 0, 0]
}
~~~

### Test cases

~~~json
[
  [[26,26,30,6],[26,1,4]],
  [[26,26,30,7],[28,2,4]],
  [[26,26,30,12],[26,3,8]],
  [[30,26,30,1],[29,1,1]],
  [[27,26,30,3],[30,1,1]],
  [[40,26,30,0],[40,0,0]]
]
~~~

### Hint

For each interval decide the new fan state, compare it with the previous state, then update temperature. The final temperature has not yet triggered another decision.

### Solution

~~~js
function greenhouse(initial, low, high, ticks) {
  let temp = initial
  let on = false
  let switches = 0
  let cooling = 0
  for (let i = 0; i < ticks; i++) {
    const next = temp >= high || (on && temp > low)
    if (next !== on) switches++
    on = next
    if (on) cooling++
    temp += on ? -1 : 2
  }
  return [temp, switches, cooling]
}
~~~

The state rule keeps the fan on in the middle band only if it was already on. After six intervals the reading is 26, but the stop decision belongs to the next interval. This distinction explains the difference between six and seven ticks in the tests.

Verify any run using final temperature = initial + 2 × ticks − 3 × cooling. Each cooling interval replaces a two-degree rise with a one-degree drop.
