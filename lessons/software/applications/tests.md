# Find a test that distinguishes two overlap rules

A date planner uses half-open intervals. Its test suite currently checks one pair that overlaps and another pair with a large gap. Both pass. A developer changes the overlap comparison from strict to inclusive. The suite still passes.

For intervals [a, b) and [c, d), the correct predicate is a < d and c < b. An inclusive version accepts a ≤ d and c ≤ b. With positive durations, the two rules disagree only when one interval ends at exactly the other’s start.

Take a fixed interval [4, 8). An interval [1, 3) lies strictly before it. An interval [1, 4) touches the left edge. An interval [1, 5) crosses that edge. Three nearby cases thus distinguish a gap, a boundary and a true intersection.

Test the right edge independently using [7, 10), [8, 10) and [9, 10). A programmer can make the strictness mistake in just one comparison. A single touching test might leave the other error undetected.

A deliberate small change that should make a test fail is called a **mutation**. If the changed implementation still passes, examine why. The test suite may lack a distinguishing input, or the change may preserve behavior under the stated contract.

### Predict

Against [4, 8), how many of [1, 4), [3, 6), [8, 11) and [5, 7) should be reported as overlaps?

### Hint

At a touching boundary the shared length is zero. Count only positive intersections.

### Answer

**2**. The intervals [3, 6) and [5, 7) share positive time with the reference. The other two merely touch it.

## Use a different way to obtain expected answers

A test that calls the same overlap helper to calculate its expected result can agree with a broken implementation. For small integer intervals, use a reference model that enumerates occupied time slots.

Represent [4, 8) by {4, 5, 6, 7}. The interval [7, 10) occupies {7, 8, 9}. Their intersection contains seven. The interval [8, 10) occupies {8, 9}, so the intersection is empty.

The enumeration is slow for large intervals, but it gives an independent check for a small test domain. Enumerate all valid intervals with endpoints from zero through four. There are ten possible positive-length intervals and 100 ordered pairs. Compare the optimized predicate with the explicit slot model on each pair.

A property such as symmetry adds a second kind of evidence. Overlap between X and Y must equal overlap between Y and X. Both an always-true function and an always-false function pass that property. Combine properties with explicit examples.

### Predict

With endpoints 0, 1, 2 and 3, how many positive-length intervals exist, and how many ordered pairs of intervals can a test generator create when repetition is allowed?

### Hint

Choose two distinct endpoints in increasing order. Each valid first interval can be paired with every valid second interval.

### Answer

**6, 36**. The start can be 0 with three choices of end, 1 with two or 2 with one. The six intervals produce 6 × 6 ordered pairs.

## Identify the exact boundaries a faulty rule misses

Implement `distinguish(pairs)` for an array of [a, b, c, d] rows representing two positive-length intervals. Return the zero-based indices where the strict overlap rule and the inclusive mutant disagree.

### Starter

~~~js
function distinguish(pairs) {
  const result = []
  pairs.forEach(([a, b, c, d], i) => {
    if (a < d && c < b) result.push(i)
  })
  return result
}
~~~

### Test cases

~~~json
[
  [[[[4,8,1,4],[4,8,3,6],[4,8,8,11],[4,8,5,7]]],[0,2]],
  [[[[0,2,2,4]]],[0]],
  [[[[0,2,3,4],[2,4,0,1]]],[]],
  [[[[1,4,1,4],[2,4,3,6]]],[]],
  [[[]],[]]
]
~~~

### Hint

Calculate both Boolean results on the same endpoints. Record an index only when those results differ.

### Solution

~~~js
function distinguish(pairs) {
  const result = []
  pairs.forEach(([a, b, c, d], i) => {
    const expected = a < d && c < b
    const mutant = a <= d && c <= b
    if (expected !== mutant) result.push(i)
  })
  return result
}
~~~

The chosen indices expose the difference between the two implementations. For each such row, use the occupied-slot model to decide which result matches the contract. Keep one example touching on the left and one touching on the right when you build the project suite.
