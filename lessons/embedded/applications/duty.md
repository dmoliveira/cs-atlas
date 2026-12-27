# Predict ripple in a temperature controller

A heater is either fully on or fully off. In a simplified greenhouse model, each on tick raises the temperature by 0.6 degree. Each off tick lowers it by 0.2 degree. The starting temperature is 20 degrees.

Consider a repeating four-tick pattern with one on tick followed by three off ticks. The temperatures after each tick are 20.6, 20.4, 20.2 and 20.0 degrees. One quarter duty balances the heat lost over the cycle.

Now use an eight-tick pattern with two consecutive on ticks and six off ticks. The duty cycle is still one quarter. The temperature rises to 21.2 and then falls back to twenty.

The net change over either completed cycle is zero. The peak-to-trough change is 0.6 degree for the first pattern and 1.2 degrees for the second. A slower switching period allows more temperature change before the command reverses.

This is a linear teaching model with constant heating and cooling rates. Actual heat loss can depend on temperature. When using the model to compare schedules, keep the starting temperature and the total observation time fixed.

### Predict

With the same rates, what is the peak-to-trough change in degrees for three consecutive on ticks followed by nine off ticks?

### Hint

The three on ticks increase the temperature by 0.6 each. The following nine ticks return it to the initial value.

### Answer

**1.8**. Three increments of 0.6 raise the temperature to 21.8 before it cools back to twenty.

## Change the switching pattern without changing the duty cycle

Use eight ticks again. Place the two on ticks at positions one and five. Each is now followed by three off ticks. The state returns to twenty after tick four and again after tick eight.

The peak temperature is 20.6, lower than the 21.2 reached when the two on ticks were adjacent. The same number of on ticks delivers the same total heating in this model, but their spacing changes the intermediate temperatures.

If the sensor reads only at ticks four and eight, the distributed pattern appears perfectly steady. It misses both peaks. Taking one reading on each tick reveals the full swing.

A controller designer needs separate checks for average power, peak temperature and switching frequency. A pattern that reduces temperature swings can require more frequent changes at the output.

### Predict

For the distributed pattern, what temperature does the model reach after tick six?

### Hint

Tick four returns the temperature to twenty. Tick five heats and tick six cools.

### Answer

**20.4**. The net change over those two ticks is +0.6 − 0.2 = +0.4 degree.

## Measure temperature swing for a switching pattern

Write `ripple(pattern, rise, fall)` for a string of `"1"` on ticks and `"0"` off ticks. Use positive integer rise and fall in tenths of a degree. Starting at relative temperature zero, return [final change, largest minus smallest temperature] in tenths. Include the initial reading in both extrema.

### Starter

~~~js
function ripple(pattern, rise, fall) {
  const on = pattern.split("1").length - 1
  const change = on * rise - (pattern.length - on) * fall
  return [change, Math.abs(change)]
}
~~~

### Test cases

~~~json
[
  [["1000",6,2],[0,6]],
  [["11000000",6,2],[0,12]],
  [["10001000",6,2],[0,6]],
  [["0011",4,2],[4,8]],
  [["000",3,2],[-6,6]],
  [["",4,1],[0,0]]
]
~~~

### Hint

Start the minimum and maximum at zero. Update them after each change, even when the pattern eventually returns to zero.

### Solution

~~~js
function ripple(pattern, rise, fall) {
  let temperature = 0
  let low = 0
  let high = 0
  for (const tick of pattern) {
    temperature += tick === "1" ? rise : -fall
    low = Math.min(low, temperature)
    high = Math.max(high, temperature)
  }
  return [temperature, high - low]
}
~~~

A running minimum and maximum retain all the information needed about the extremes. Measuring relative to zero works because adding the initial absolute temperature to every reading would change both extrema equally.

For the greenhouse plot, try rotating the same periodic pattern by several ticks. For a balanced cycle, the measured range over a whole cycle stays the same, while the time of each peak changes.
