# Average a sensor whose samples arrive irregularly

A sensor reports a level of 2 at time zero, 8 at the next second and 4 at the fourth second. At five seconds you want the average level over the five seconds since startup.

The ordinary average of the three readings is (2 + 8 + 4)/3, about 4.67. This gives equal influence to each reading. The sensor spent more time reporting eight than either of the other values.

Suppose the instrument holds each value until the next reading. The time plot is a staircase. Its area over each interval is the level times the duration of that interval.

~~~text
Time interval     Level     Duration     Area
    [0, 1)          2           1          2
    [1, 4)          8           3         24
    [4, 5)          4           1          4
~~~

The total area is 30 level-seconds. Divide by five seconds to get a time average of six. A constant signal of level six would have accumulated exactly the same area.

Now draw a moving average with a window two seconds wide. At time five its window is [3, 5). It includes the final second at eight and one second at four. The average is again six, but the two windows arrive there by different paths.

An average of a fixed number of samples gives a window of variable duration when sampling is irregular. Use a time window when the intended smoothing covers a specific number of seconds.

### Predict

Using the same held readings, what is the average over the interval [2, 5)? Round to two decimal places.

### Hint

The interval contains two seconds at eight and one at four. Divide the area by three.

### Answer

**6.67**. The area is 16 + 4 = 20 level-seconds. The mean is 20/3, approximately 6.67.

## Choose what happens between measurements

A display can also connect successive points by straight lines. This amounts to assuming a constant rate of change on each interval. Suppose the sensor adds a reading of 4 at time five.

From zero to one the straight line rises from two to eight. Its mean on that interval is the average of its endpoints, five. From one to four it descends from eight to four, with mean six. From four to five it stays at four.

The total area under this graph is 5 × 1 + 6 × 3 + 4 × 1 = 27. Its average is 5.4. The two curves agree at every reported time but suggest different amounts of accumulated activity.

For a live display the staircase can be drawn immediately. A line joining two readings requires both endpoints. An estimate made before the second reading arrives would need an assumption about the future. Label which model produced the smoothed plot and where the last confirmed measurement lies.

### Predict

Under straight-line interpolation, what is the mean level on [1, 4) if the reading at time four changes to 2?

### Hint

The area is a trapezoid. Divide its area by its width to get the mean of its two endpoint heights.

### Answer

**5**. The line descends from eight to two across three seconds. Its mean is (8 + 2)/2.

## Compute a time-weighted moving average

Implement `heldMean(readings, end, width)` for a nonempty list of [time, level] pairs in strictly increasing time order. The first reading is at or before end − width. Each level persists until the next reading. Return the mean over [end − width, end) for a positive width. Readings may extend beyond end.

### Starter

~~~js
function heldMean(readings, end, width) {
  return readings.at(-1)[1]
}
~~~

### Test cases

~~~json
[
  [[[[0,2],[1,8],[4,4]],5,5],6],
  [[[[0,2],[1,8],[4,4]],5,3],6.666666666666667],
  [[[[0,2],[1,8],[4,4]],4,3],8],
  [[[[0,2],[1,8],[4,4],[7,10]],5,2],6],
  [[[[2,-3]],6,1],-3],
  [[[[0,-2],[2,2],[4,10]],4,4],0]
]
~~~

### Hint

Intersect each holding interval with the requested window. Only a positive overlap contributes area.

### Solution

~~~js
function heldMean(readings, end, width) {
  const start = end - width
  let area = 0
  for (let i = 0; i < readings.length; i++) {
    const [time, level] = readings[i]
    if (time >= end) break
    const next = readings[i + 1]?.[0] ?? end
    const duration = Math.min(next, end) - Math.max(time, start)
    if (duration > 0) area += level * duration
  }
  return area / width
}
~~~

The first reading covers the start of the window, so all positive durations sum to width. A boundary reading at end contributes zero duration. Extending the last known level up to end gives the current average even between reports.

For a full plot, try calling the function with several increasing endpoints. For a large recording, maintain the area as the window moves by subtracting the departing area and adding the new area. The original function gives a useful reference for checking that optimization.

## Recover a short burst from overlapping averages

A controller reports a baseline load of two units. At time five the load rises to ten and at time seven it returns to two. A technician reads the moving average at time eight and changes the window width to find the burst.

The burst contributes eight extra units for each second it overlaps the window. A window covering only baseline reports two. A window reaching back to time six includes one second of high load and one of baseline.

A longer window can produce the same reading for a different reason. A four-second window ending at eight contains the entire two-second burst. Half its duration is at the high level, just as in the two-second window.

Keep the end time fixed during the runs. The product of the mean and the width gives the area under the load curve. Subtracting areas for two nested windows isolates the earlier interval.

### Inputs

~~~json
[
  ["Last second",[[[0,2],[5,10],[7,2]],8,1]],
  ["Last two seconds",[[[0,2],[5,10],[7,2]],8,2]],
  ["Last four seconds",[[[0,2],[5,10],[7,2]],8,4]],
  ["Last eight seconds",[[[0,2],[5,10],[7,2]],8,8]]
]
~~~

### Predict

Using just the two-second and four-second averages, what was the mean load from time four to time six?

### Hint

Subtract the area of the shorter window from that of the longer one. The two windows differ by two seconds.

### Answer

**6**. The two areas are 24 and 12. Their difference of twelve covers two seconds, giving a mean of six over the earlier interval.

### Observations

~~~json
[
  [2,"The interval from seven to eight contains only the baseline."],
  [6,"One second of high load and one of baseline give area twelve."],
  [6,"The full burst contributes twenty units of area, and the remaining two seconds contribute four."],
  [4,"The area is 32. Six seconds at baseline dilute the two high seconds."]
]
~~~

### Transfer

If the technician could choose any positive window width up to eight seconds, which width would give the highest average at time eight? Justify your answer for widths both smaller and larger than your choice.

### Worked solution

Use a three-second window. It includes the entire burst and just one second of baseline, giving (20 + 2)/3 = 22/3. From one to three seconds, each increase adds time at load ten, raising the mean. Beyond three seconds every added interval is at load two, lowering the mean. Widths up to one second report two.
