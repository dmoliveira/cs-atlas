# Can the fastest solution on ten records lose on a thousand?

An event organizer wants to find whether any two attendees chose the same seat. One implementation compares every pair of seat numbers. A second spends time preparing a fixed seat chart and then marks each occupied position once. On a tiny rehearsal the first finishes sooner. Should the organizer use that result to choose a method for opening night?

## Count a specific operation on a specific input

Assume all n seat numbers are different. This forces a pairwise search to keep looking until there are no pairs left. Ignore reading the file for now and count equality tests between seat numbers. For the first attendee there are n − 1 later attendees to compare. For the second there are n − 2. The last has no later neighbor.

~~~js
function duplicateSeat(ids) {
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      if (ids[i] === ids[j]) return true
    }
  }
  return false
}
~~~

~~~try
// Move a repeated seat from the end of the list to the first pair. Add a counter beside the equality test to measure the difference.
console.log(duplicateSeat([1, 2, 3, 4, 4]))
console.log(duplicateSeat([1, 1, 2, 3, 4]))
~~~

Adding 0 through n − 1 gives n(n − 1)/2. To derive the sum, write the sequence forward and backward on separate lines. Each of the n columns adds to n − 1, and the combined total counts the original sum twice. As a check, four attendees have six possible pairs.

For a duplicate in the first pair, a single equality test suffices. The same code therefore has different costs on different inputs of equal size. Label the case you analyze. The all-distinct data give a worst case for this particular measure.

## Distinguish a rate of growth from a stopwatch reading

For n at least two, n − 1 lies between n/2 and n. Multiplying through gives n²/4 ≤ n(n − 1)/2 ≤ n²/2. The count is trapped between two fixed positive multiples of n² for every sufficiently large n. We write **Θ(n²)** for this tight order of growth. An upper bound alone is written O, and a lower bound alone is written Ω.

A chart with S positions might take S steps to initialize and n more to inspect a valid list. Its cost in this model is Θ(S + n). Whether you can treat S as fixed depends on the question. For one venue, S may stay fixed. Comparing different stadiums calls for keeping both quantities visible. The chart also consumes memory proportional to S.

Timing measurements can still decide between implementations at the sizes that matter. Equality tests, memory writes and allocating a chart need not cost the same number of nanoseconds. The model predicts a shape and suggests experiments.

## Locate a crossover under explicit assumptions

In a calibration exercise, the pair method costs one work unit per comparison while a prepared method costs 60 units of setup and three per record. Both process distinct values. Predict which cost will first exceed the other as n increases.

| Records | Pair method | Prepared method | Lower cost |
| --- | --- | --- | --- |
| 5 | 10 | 75 | Pairs |
| 10 | 45 | 90 | Pairs |
| 14 | 91 | 102 | Pairs |
| 15 | 105 | 105 | Tie |
| 16 | 120 | 108 | Prepared |
| 30 | 435 | 150 | Prepared |

Going from n to n + 1 adds n new pairs and only three units to the prepared method. After the tie at 15, the gap therefore keeps widening. That reasoning justifies the prediction between and beyond the measured rows. A different setup cost would move the crossover without changing either growth class.

## The suspicious loop count

A reviewer sees two loops, one after the other. The first examines each of n records twice, and the second examines each record once. No operation inside either loop depends on the other records.

1. The first loop performs 2n examinations.
2. The second loop multiplies this by n because it also runs over every record.
3. The combined cost is quadratic.

### Feedback

1. Two visits per record across n records gives 2n. The constant describes real work even though it will disappear from the growth class.
2. **First error.** The second loop runs once after the first. Its n visits add to the earlier total. Multiplication would describe a complete second scan inside each earlier iteration.
3. The exact count is 2n + n = 3n. Doubling n doubles this measure, so a tight bound is Θ(n).

## Count an inner loop that keeps shrinking

An animation visits n bars, then half as many, then half again, ending with one. Assume n is a positive power of two. Give an exact count of visits and a tight growth class. Compare it with a version that performs the same number of passes but visits all n bars on every pass. Work out both counts for n = 64.

### Hint

Write T = n + n/2 + … + 1. Compare 2T and T after aligning equal terms.

### Solution

Twice the sum is 2n + n + n/2 + … + 2. Subtract the original sum to cancel the shared terms. This leaves T = 2n − 1. The work is Θ(n), giving 127 visits at 64 bars.

The passes at size 64 have lengths 64, 32, 16, 8, 4, 2 and 1. There are log₂(n) + 1 passes in general. Visiting every bar on every pass would cost n(log₂(n) + 1), or 448 visits for 64 bars. Its tight growth class is Θ(n log n). Counting the passes alone hides the changing cost inside each one.
