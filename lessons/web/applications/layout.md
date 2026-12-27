# How many task cards fit inside the planner?

A course planner may appear on a full page or in a sidebar. Its available width is the width of its container. The viewport alone does not tell you how much space the cards receive.

Suppose the container is 820 pixels wide, with 20 pixels of padding on each side. The content gets 780 pixels. Each task card should be at least 240 pixels wide, with a 16-pixel gap between cards.

Three cards use 720 pixels and two gaps use 32, for a total of 752. The extra 28 pixels can be shared across the three columns. Each column is then about 249.33 pixels wide. Four columns would need 1008 pixels, so they cannot fit.

For n columns, the constraint is n × minimum + (n − 1) × gap ≤ available. Add one gap to each side and factor out n. The greatest feasible whole count is the floor of (available + gap) divided by (minimum + gap).

An extra gap in the numerator matters. The grid needs spaces only between neighbors. With 752 pixels available, a calculation that divides 752 by 256 and rounds down would return two columns. In fact three fit exactly.

### Predict

The planner has an outer width of 792 pixels and 20 pixels of padding on each side. With the same card and gap requirements, how many columns fit exactly?

### Hint

Subtract both padding values. Compare the remaining width with the three-card requirement.

### Answer

**3**. The content receives 752 pixels. Three 240-pixel cards and two 16-pixel gaps use exactly that much.

## Handle a container narrower than a single card

A sidebar leaves only 210 pixels for content. The calculation returns zero feasible columns. A usable planner still needs one column. The design must relax the preferred minimum, let text wrap and keep the action controls reachable.

A CSS grid can express this rule directly.

~~~css
.tasks {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
}
.task {
  min-width: 0;
  overflow-wrap: anywhere;
}
~~~

The minimum chooses the smaller of the content width and 240 pixels. The flexible maximum lets a track absorb spare space. With enough space, the browser fits several tracks. In a narrow sidebar, the minimum can fall below 240 and one column remains.

A single long identifier can defeat a layout that looks fine with ordinary words. A task title containing 50 unbroken characters may make its card demand more width than the track allows. Test a long title, a large text size and the narrowest supported container. Verify that the button stays visible without a horizontal scroll.

If there are only two tasks, `auto-fit` collapses empty tracks. A calculation for maximum capacity can therefore predict three columns while the visible grid has two. Distinguish capacity from actual occupancy.

### Predict

A container has 760 pixels of content, a minimum of 240 and a 16-pixel gap. Only two cards are present, and empty tracks collapse. What width does each card receive if they share the available space equally?

### Hint

Subtract the one gap between the two occupied columns before dividing.

### Answer

**372**. The two cards share 760 − 16 = 744 pixels. Each receives half of that width.

## Predict the number of visible tracks

Write `columns(width, padding, minimum, gap, count)`. The width includes equal padding on both sides and no border. The content area is positive. The minimum is positive, the gap is nonnegative and the task count is a nonnegative integer. Return the occupied column count, using one column for a narrow nonempty list and zero for an empty list.

### Starter

~~~js
function columns(width, padding, minimum, gap, count) {
  const available = width - 2 * padding
  return Math.floor(available / (minimum + gap))
}
~~~

### Test cases

~~~json
[
  [[792,20,240,16,8],3],
  [[791,20,240,16,8],2],
  [[250,20,240,16,8],1],
  [[800,20,240,16,2],2],
  [[800,20,240,16,0],0],
  [[600,0,200,0,4],3]
]
~~~

### Hint

Account for the missing final gap, then limit the number of tracks to the number of tasks.

### Solution

~~~js
function columns(width, padding, minimum, gap, count) {
  const available = width - 2 * padding
  const capacity = Math.floor((available + gap) / (minimum + gap))
  return Math.min(count, Math.max(1, capacity))
}
~~~

First compute the capacity. The maximum with one implements the narrow-screen fallback. Taking the smaller of that result and the count handles an empty list and avoids displaying empty tracks.

Use the first two tests as a boundary pair in the browser. Change the container by one pixel and inspect the computed grid. A hidden border or extra padding can change the result even while the outer width stays fixed.
