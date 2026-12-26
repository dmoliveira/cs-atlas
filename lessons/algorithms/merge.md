# Can two cameras produce one timeline without sorting everything again?

Two cameras at a robotics contest export clips in timestamp order. The editor wants one chronological list with every clip included. If two clips share a timestamp, the edit from camera A should appear before the edit from camera B. You can read each file from beginning to end only once. How much of each file do you need to see before making the next decision?

## Use what the sorted inputs already guarantee

Look at the first unused clip from each camera. Every remaining timestamp in A is at least A’s current timestamp. The same is true of B. The smaller of those two candidates is therefore no later than any remaining clip. Append it to the output and advance only the camera that supplied it. When the timestamps tie, take A to honor the editing rule.

Before each decision, maintain a useful invariant. The output is the correct initial portion of the combined timeline, and the two unconsumed suffixes contain exactly the clips still needed. Selecting the smaller head preserves this invariant. Each selection reduces the total number of remaining clips by one. When either input runs out, the rest of the other one is already in order.

~~~js
function merge(a, b) {
  const out = []
  let i = 0, j = 0
  while (i < a.length && j < b.length) {
    if (a[i].time <= b[j].time) out.push(a[i++])
    else out.push(b[j++])
  }
  while (i < a.length) out.push(a[i++])
  while (j < b.length) out.push(b[j++])
  return out
}
~~~

~~~try
// Two arrivals share the same time. Which source wins the tie? Check the other source still appears if its list is longer.
const a = [{time:1, id:'A'}]
const b = [{time:1, id:'B'}, {time:3, id:'C'}]
console.log(merge(a, b).map(x => x.id))
~~~

The returned array occupies space for all output clips. With readers and a streaming writer, you could instead hold one candidate from each source and send each choice directly to the destination.

## Turn a two-list operation into a complete sort

What if a camera provides an unsorted list? Divide it into two contiguous halves. Sort each half by the same recipe and merge the two sorted results. A list containing zero or one element is already sorted. This gives **merge sort**. Contiguous halves and a left-first rule on ties preserve the original order of equal keys through every merge.

For two nonempty inputs of lengths p and q, each key comparison writes one item. After at most p + q − 1 comparisons only one item remains and no further comparison is possible. If the first list ends much earlier, many items may be copied without comparisons. Either way, every item is written once.

For n a power of two, repeated halving produces log₂(n) merging levels. Across any one level the merged output lengths add to n. Counting the writes gives n log₂(n) in a design that writes each merged result once. Temporary storage and extra copying depend on how the halves are represented.

## Interleave clips with the same timestamp

Camera A supplies 2A, 5A and 9A. B supplies 1B, 5B, 6B and 8B. The letter records the source. Predict which clip is emitted on equality and count only comparisons of timestamps.

| A head | B head | Emit | Comparisons so far |
| --- | --- | --- | --- |
| 2A | 1B | 1B | 1 |
| 2A | 5B | 2A | 2 |
| 5A | 5B | 5A | 3 |
| 9A | 5B | 5B | 4 |
| 9A | 6B | 6B | 5 |
| 9A | 8B | 8B | 6 |
| 9A | Empty | 9A | 6 |

The two fives survive in the requested order. Check the output by crossing off each original clip exactly once and verifying that adjacent timestamps never decrease. Six comparisons reach the upper bound for seven items. A list containing only items earlier than the other camera’s first timestamp would end much sooner.

## A tempting equal-time shortcut

A developer sees 5A and 5B at the heads and tries to save output space.

1. A timestamp uniquely identifies a clip, so 5A and 5B represent the same record.
2. After writing 5A, advance both input pointers.
3. The output remains ordered, so the merge is correct.

### Feedback

1. **First error.** The timestamp is the sort key. The labels A and B distinguish clips that happen to start together. A sort key need not be a unique identifier.
2. Advancing the second pointer consumes 5B without writing it. This follows from the earlier mistaken identity claim.
3. Order alone cannot detect a dropped record. Also compare the total count and the multiplicity of every input record.

## Merge four streams under a memory limit

Four sorted streams each contain m clips, with m positive. Compare two schedules for pairwise merging. The first merges A with B, then the result with C, then that result with D. The second merges A with B and C with D, then merges those two results. Count all clip writes, including intermediate results. Can you implement the second schedule without storing the intermediate lists in full?

### Hint

Write the output length above each merge. Imagine asking a pairwise merge to produce just its next clip whenever its consumer needs one.

### Solution

The first schedule writes 2m, 3m and 4m clips for a total of 9m. The balanced schedule writes 2m, 2m and 4m for a total of 8m. For m = 100 that saves one hundred writes if each intermediate list is materialized.

Implement each pair as a lazy stream that keeps its two current input candidates. The final merge requests one candidate from each pair and asks for a replacement only from the pair it just consumed. A bounded number of candidates now suffices regardless of m. Only the final 4m clips need to be written to storage.
