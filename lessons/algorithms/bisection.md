# Which copy should a search return?

A weather archive holds one reading per instrument, sorted by minute. Several instruments can report at the same time. The viewer needs the first reading from minute 18 or later, even if there is no reading at 18. Returning the first equal value encountered can hide earlier instruments. How can we search by halving while keeping that stronger promise?

## Search for a boundary between two kinds of values

Picture a line of sorted timestamps. Color every value below 18 gray and every value at least 18 blue. The colors can change at most once. The answer is the index of the first blue value, or the array length if the whole line is gray. This boundary is often called a **lower bound**.

Keep two indices, lo and hi. All positions strictly before lo are known to be gray. All positions from hi onward are known to be blue. The unknown elements occupy the half-open interval [lo, hi), including lo and excluding hi. Initially lo is zero and hi is the length. Both known regions are empty, so both promises hold.

Inspect a middle position. If its value is too small, sorted order proves that every earlier value is also too small. Move lo to one beyond that position. Otherwise the middle and everything after it qualify. Move hi to the middle position itself. An equal value belongs in that second case because an even earlier match may exist.

## Justify the endpoints and the stopping rule

~~~js
function lowerBound(values, target) {
  let lo = 0
  let hi = values.length
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2)
    if (values[mid] < target) lo = mid + 1
    else hi = mid
  }
  return lo
}
~~~

~~~try
// Try targets below, equal to and above the repeated value. Replace the strict comparison with an inclusive one. Which boundary moves?
const ids = [2, 4, 4, 4, 7]
console.log([1, 4, 5, 9].map(x => lowerBound(ids, x)))
~~~

For a nonempty interval, mid is at least lo and strictly below hi. Either update removes the inspected element from the unknown region and retains at most half of its previous length, rounded down. Eventually lo equals hi. The earlier promises now meet at a single boundary. Every earlier element is too small and every element from this position on qualifies.

The boundary itself can equal the length. For an exact membership test, first check that the index is inside the array and then compare the value to the target. For an empty array the loop performs zero comparisons and returns zero. These cases require no special updates in the loop.

The argument relies on consistent ordering. A single out-of-order timestamp can invalidate the claim about an entire discarded region. Maintaining a sorted archive has a cost that belongs in the overall design.

## Find the earliest simultaneous reading

Search [4, 8, 12, 18, 18, 18, 24, 30] for the first value at least 18. Indices start at zero. Record the unknown region before each comparison and explain why a match does not end the search.

| Unknown region | Mid | Value | Next region |
| --- | --- | --- | --- |
| [0, 8) | 4 | 18 | [0, 4) |
| [0, 4) | 2 | 12 | [3, 4) |
| [3, 4) | 3 | 18 | [3, 3) |
| Empty | None | Boundary 3 | Stop |

Index 3 holds 18 and its predecessor holds 12. These two observations check the boundary locally because the array is sorted. Index 4 was also a match, but stopping there would have skipped an instrument. Searching for minute 17 gives the same insertion position and a different answer to exact membership.

## The search that never finishes

A student uses the same half-open convention but changes the update for a value below the target. Consider [7] and target 9.

1. The interval [0, 1) has middle index 0.
2. Since 7 is below 9, assign lo = mid.
3. The next iteration searches a shorter interval.

### Feedback

1. Rounding half of one down to zero gives the correct middle. Single-element intervals are especially useful tests.
2. **First error.** Position zero has been ruled out. Set lo = mid + 1 so the interval becomes [1, 1). Leaving lo at mid repeats the identical state.
3. The unchanged endpoints cannot lead to a shorter interval. Track hi − lo and require a strict decrease on every iteration.

## Count all the reports at one timestamp

Given an ascending list, design a second search that finds the first value strictly greater than a target. Use the two searches to count exact matches without scanning a run of duplicates. Apply your method to the archive above for targets 18, 15 and 30. Explain why subtracting the two boundaries works at the end of the array.

### Hint

For the new search, decide which color an equal element should have. Keep the two update formulas and change only the test.

### Solution

Copy the lower-bound procedure and change its comparison to `values[mid] <= target`. Equal elements now move into the discarded left region. The resulting upper boundary starts the region of values strictly greater than the target. The matching indices are precisely those from the lower boundary up to, but excluding, the upper boundary.

For 18 the boundaries are 3 and 6, so there are three reports. For 15 both are 3, giving zero. For 30 they are 7 and 8, giving one. Index 8 is a legitimate endpoint even though there is no element there. Two searches still take logarithmically many comparisons, even if every timestamp is identical.
