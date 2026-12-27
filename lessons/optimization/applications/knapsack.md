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

## Find the storage upgrade that changes the best download

An archive contains recordings A, B and C. Each has a compact version and a full version. The app may store only one version of each recording. The first number in every pair is its size and the second is its value.

A has options (2, 6) and (5, 14). B has (2, 5) and (3, 6). C has (1, 1) and (4, 10). The full recording of A is valuable on its own. The compact version of A frees three units for other recordings.

Try four consecutive capacity limits. Follow the best value as capacity grows. An extra unit can justify replacing a previously selected recording when a different combination finally fits.

To check a result by hand, first choose a version of A or skip it. Spend the remaining space on the best compatible combination of B and C. Compare the three totals.

### Inputs

~~~json
[
  ["Five units",[5,[[[2,6],[5,14]],[[2,5],[3,6]],[[1,1],[4,10]]]]],
  ["Six units",[6,[[[2,6],[5,14]],[[2,5],[3,6]],[[1,1],[4,10]]]]],
  ["Seven units",[7,[[[2,6],[5,14]],[[2,5],[3,6]],[[1,1],[4,10]]]]],
  ["Eight units",[8,[[[2,6],[5,14]],[[2,5],[3,6]],[[1,1],[4,10]]]]]
]
~~~

### Predict

How much value does the ninth unit of capacity add compared with eight units?

### Hint

With nine units, full A and full C fit together. Compare their score against the best three-recording combinations.

### Answer

**3**. Full A and full C give 14 + 10 = 24. The strongest three-recording choice at nine units gives 22 from compact A, full B and full C. The increase from 21 to 24 is three.

### Observations

~~~json
[
  [14,"Full A uses the entire budget. The three compact versions would earn only twelve."],
  [16,"Compact A and full C earn sixteen. Full A with compact C would give fifteen."],
  [19,"Full A returns to the best choice. Adding compact B earns five more points."],
  [21,"Compact A, compact B and full C fit exactly. The best value now uses all three recordings."]
]
~~~

### Transfer

An app keeps every old download and allows only additions or upgrades. Starting from the optimum at seven units, can it reach the optimum at eight without downgrading or deleting a recording? Find the best result under that restriction.

### Worked solution

Seven units hold full A and compact B. At eight units the app can upgrade B to full or add compact C. Either action adds one point for a total of twenty. The optimum of 21 requires replacing full A with compact A, keeping compact B and adding full C. A locally sensible upgrade rule can miss the best whole collection.
