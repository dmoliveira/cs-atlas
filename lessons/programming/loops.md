# How can one short instruction process a long list?

A bus driver records the number of passengers who board at each stop. For three stops, you could write three additions. Tomorrow the route changes and there might be forty stops. A useful program should handle either route, including a day when no service runs. The key question is what the program must remember between stops.

## Give the counter a precise meaning

Suppose the recorded counts are `[4, 0, 3, 2]`. The square brackets form an array, an ordered collection. Index 0 names its first position. The last valid index here is 3, one less than the length. The following loop counts boardings, including a possible second trip by the same person.

~~~js
const boardings = [4, 0, 3, 2]
let total = 0
for (let i = 0; i < boardings.length; i++) {
  total = total + boardings[i]
}
~~~

~~~try
// Put a zero at the beginning and a five at the end. Predict both the total and the number of loop visits.
console.log("Total", total)
console.log("Stops", boardings.length)
~~~

The control line has three parts. Initialize `i` once. Before each pass, ask whether there is another record. After the body runs, increase `i` by one. If the test fails, execution continues after the loop. This order explains why an empty list never enters the body.

Just before each test, `i` is both the number of records already processed and the position of the next record, if one exists. These meanings fit together because indexing starts at zero. At the final test, `i` is 4. Four records have been processed, but there is no record at position 4.

## Prove that the loop does the job

Use a sentence that you can check at every visit to the test. “The value of total equals the sum of the first i records.” This is a loop invariant. It connects the variables to the job you care about.

It holds initially because the sum of zero records is zero. Assume it holds just before some successful test. The body adds the next record exactly once. The increment increases the number of processed records by one. The sentence therefore holds again at the next test. When the test fails, the number processed equals the list length, so the sum covers the whole list.

Correctness also requires the program to finish. The number of records remaining is `boardings.length - i`. It starts finite, stays nonnegative and falls by one on every pass. This argument depends on keeping the array length fixed. Appending a fresh item in every pass would defeat it.

## Count only stops with passengers

Change the question. The dispatcher wants the number of busy stops, where busy means at least three boardings. Use the same four records and a counter named `busy` starting at zero. Increment that counter only when the current record reaches the threshold.

| Position | Record | Busy after this record | Reason |
| --- | --- | --- | --- |
| 0 | 4 | 1 | Four reaches the threshold. |
| 1 | 0 | 1 | A stop occurred even though nobody boarded. |
| 2 | 3 | 2 | Equality counts under the rule. |
| 3 | 2 | 2 | Two falls short. |
| Final test | No read | 2 | Position four is outside the array. |

The original total was nine. The new result is two because each qualifying record contributes one, whatever its passenger count. A counter for positions must advance even when the test for a busy stop fails. Otherwise an empty stop could trap the program forever.

## A loop that looks almost right

A teammate sums `[5, 7, 9]` starting with `i = 0`. They replace the loop condition with `i <= 3`.

1. The body runs for positions 0, 1 and 2 and the subtotal reaches 21.
2. The increment after position 2 leaves i at 3.
3. The loop now exits because three records have been processed.

### Feedback

1. All three reads are valid. The subtotal is correct up to this point.
2. The increment happens before the next comparison, so i really is 3.
3. **First error.** The machine evaluates 3 <= 3, which is true. It enters again. In JavaScript the missing element gives undefined and adding it to 21 gives NaN. Use i < 3 or compare against the length.

## Find the first stop that reaches capacity

A shuttle starts empty. Passengers board in groups of `[3, 2, 4, 1]` and nobody leaves. Return the first stop number, starting at one, where the running count reaches or exceeds a positive limit. Use 0 if it never does. Work through limits 5, 8 and 12. Explain why it is safe to stop early.

### Hint

Check the limit immediately after adding a group. The first successful comparison identifies a prefix of the list. Its length is one greater than the current index.

### Solution

~~~js
const groups = [3, 2, 4, 1]
const limit = 8
let riders = 0
let stop = 0
for (let i = 0; i < groups.length; i++) {
  riders += groups[i]
  if (riders >= limit) {
    stop = i + 1
    break
  }
}
~~~

~~~try
// What will stop contain if no group brings the total to the limit? Try a limit of eleven, then five.
console.log("Riders", riders, "Stop", stop)
~~~

The prefix counts are 3, 5, 9 and 10. Limits 5 and 8 are first reached at stops 2 and 3. Limit 12 returns 0. The instruction `break` leaves the loop immediately. All earlier stops have already failed the comparison, and a later stop cannot be earlier than the one just found. An empty list keeps the initial result 0.
