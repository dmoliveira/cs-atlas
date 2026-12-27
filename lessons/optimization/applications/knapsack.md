# Choose recordings under a storage limit

The conference app can cache at most eight units of video. Each talk offers a short recording and a full recording. Downloading both versions of the same talk wastes capacity, so choose at most one version per talk.

~~~text
Talk     Short (size, value)    Full (size, value)
 A              2, 4                   5, 8
 B              3, 6                   4, 7
 C              2, 3                   6, 9
~~~

A full recording of A and a short recording of B fill all eight units and earn fourteen points. Three short versions consume seven units and earn thirteen. Could a different combination do better?

Let the table for each talk record the best value at each capacity after considering that talk and all earlier ones. Begin with zero at every capacity. When adding B at capacity eight, try skipping it, adding its short version to the best value at capacity five from A’s row, or adding its full version to the earlier value at capacity four.

These choices score eight, fourteen and eleven. The middle choice wins. For C’s short version use the earlier row at capacity six. That entry is eleven, obtained from short A and full B. Adding three ties the existing fourteen.

The full C version leaves room for only two units. The best earlier choice there is short A, giving thirteen in total. Fourteen is therefore optimal.

### Predict

What score does the combination short A, full B and short C earn, and how much capacity does it use? Enter score first.

### Hint

Add the three values and the three sizes separately.

### Answer

**14, 8**. The values are 4 + 7 + 3 and the sizes are 2 + 4 + 2.

## Detect a combination that the table must exclude

Consider the first talk on its own with a budget of seven. A mistaken update treats short and full A as independent items. It can then choose both, for twelve points.

The result is impossible under the one-version rule. In a correct table, the row for A can use either value alone. Its best entry at seven is eight, leaving two units unused.

Using a fresh row for each talk makes the rule easy to enforce. Every candidate for the current talk starts from the previous row, before either version was available. Even a descending scan of capacities can fail if it processes each version as a separate item.

To diagnose a suspicious score, reconstruct the chosen versions and check that the talk identifiers are distinct. A numerical bound on the total size alone cannot expose this error.

### Predict

With only talk A and capacity four, what is the highest legal value?

### Hint

The full recording needs five units. The short recording is available once.

### Answer

**4**. Only the short version fits. Buying it twice would violate the group constraint.

## Choose at most one version per recording

Write `cacheValue(capacity, groups)` for a nonnegative integer capacity and a list of groups. Each group contains [size, value] pairs with positive integer sizes and nonnegative integer values. Return the maximum value obtainable by choosing zero or one pair from each group.

### Starter

~~~js
function cacheValue(capacity, groups) {
  let total = 0
  for (const group of groups) {
    for (const [size, value] of group) {
      if (size <= capacity) total += value
    }
  }
  return total
}
~~~

### Test cases

~~~json
[
  [[8,[[[2,4],[5,8]],[[3,6],[4,7]],[[2,3],[6,9]]]],14],
  [[7,[[[2,4],[5,8]]]],8],
  [[4,[[[2,4],[5,8]]]],4],
  [[5,[[[2,9],[4,11]],[[3,8],[1,1]]]],17],
  [[3,[[],[[4,12]],[[2,2]]]],2],
  [[0,[[[1,5]]]],0]
]
~~~

### Hint

Copy the previous scores to represent skipping the group. For each option, update the new row only from the previous row.

### Solution

~~~js
function cacheValue(capacity, groups) {
  let best = Array(capacity + 1).fill(0)
  for (const group of groups) {
    const next = best.slice()
    for (const [size, value] of group) {
      for (let c = size; c <= capacity; c++) {
        next[c] = Math.max(next[c], best[c - size] + value)
      }
    }
    best = next
  }
  return best[capacity]
}
~~~

The two rows keep the choices for the current group independent. Reading from the old row also makes the direction of the capacity scan irrelevant. With capacity C, G groups and M options in total, storage is proportional to C + 1. Copying rows and scanning options takes at most order (C + 1)(G + M) work.

Check small cases by generating all legal choices, including the possibility of skipping each group. This extends the subset enumeration in the timetable project to alternatives within a talk.
