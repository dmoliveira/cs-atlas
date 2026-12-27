# Merge two indexes and count repeated keys

Two archive servers hold sorted lists of time stamps. A client needs an index of every distinct time and its number of appearances. Merging the lists and removing duplicate labels would lose the number of readings.

Start with [2, 2, 5, 8] and [2, 3, 5, 5, 9]. Compare the first available value from each side. The smaller value is the next time to report. When they match, both lists can contribute to the same report.

For time 2, the left list contributes two copies and the right one contributes one. Reading those runs leaves 5 and 3 as the next heads. Report one copy of 3. Next come one 5 from the left and two from the right. The remaining entries are 8 and 9.

~~~text
Time          2    3    5    8    9
Multiplicity  3    1    3    1    1
~~~

The row counts sum to nine, the combined input length. The distinct labels are strictly increasing. These are useful checks on the output, although neither check can prove every label received the right count.

The sorted order gives a stronger argument. Once both heads exceed a time, no later input can contain that time again. Every reported count is final as soon as both runs finish.

### Predict

Merge [1, 1, 3, 3, 3] and [1, 2, 2, 3]. Enter the multiplicities for keys 1, 2 and 3 in order.

### Hint

Count each key in each input before adding its two counts.

### Answer

**3, 2, 4**. Key 1 appears twice on the left and once on the right. Key 2 occurs twice on the right. Key 3 has three left copies and one right copy.

## Answer a query while merging

Suppose the technician needs the number of readings in a time interval. It may be wasteful to build the entire index for one request. Find the first qualifying key in each input by binary search, then merge only while the next time lies inside the interval.

For the first example, the interval [3, 8) includes 3 and 5. The left input starts at index 2 and the right input at index 1. The runs of 3 and 5 contribute four readings. Stop at 8, since the high endpoint is exclusive.

If the only question is the number of readings, even the merge is unnecessary. In each array, subtract the first position at least 3 from the first position at least 8. The differences are 1 and 3. The two arrays contain distinct records even when their times are equal, so their counts add.

If a report also needs every distinct time in order, a merge is useful. The same input can justify different algorithms depending on the output contract.

When the inputs are streams rather than arrays, random access may be unavailable. Scanning until the lower boundary is then unavoidable unless another index exists. The cost of accessing a key is part of the algorithm’s assumptions.

### Predict

For the original lists, count all records in the half-open interval [2, 5). Then count the distinct times in that interval.

### Hint

Include both copies of 2 in the first list. Exclude all copies of 5.

### Answer

**4, 2**. There are three readings at 2 and one at 3. Two different times are represented by four records.

## Build the compressed merged index

Implement `mergeCounts(a, b)` for sorted arrays of finite numbers. Return pairs [key, count] in ascending key order. Avoid concatenating and sorting the full input.

### Starter

~~~js
function mergeCounts(a, b) {
  let i = 0, j = 0
  const output = []
  while (i < a.length || j < b.length) {
    const key = Math.min(a[i] ?? Infinity, b[j] ?? Infinity)
    if (a[i] === key) i++
    if (b[j] === key) j++
    output.push([key, 1])
  }
  return output
}
~~~

### Test cases

~~~json
[
  [[[],[]],[]],
  [[[1,1,3],[1,2,3,3]],[[1,3],[2,1],[3,3]]],
  [[[],[2,2,2]],[[2,3]]],
  [[[-1,0,2],[0,4]],[[-1,1],[0,2],[2,1],[4,1]]],
  [[[5,8],[1,2]],[[1,1],[2,1],[5,1],[8,1]]]
]
~~~

### Hint

After choosing the smaller head, consume the whole run of that key on both sides. Count every consumed entry.

### Solution

~~~js
function mergeCounts(a, b) {
  let i = 0, j = 0
  const output = []
  while (i < a.length || j < b.length) {
    const key = Math.min(a[i] ?? Infinity, b[j] ?? Infinity)
    let count = 0
    while (a[i] === key) { i++; count++ }
    while (b[j] === key) { j++; count++ }
    output.push([key, count])
  }
  return output
}
~~~

A missing head has the substitute value Infinity, which is above every allowed key. The loop guard guarantees that at least one real key remains. Each iteration advances one or both indices, and neither index moves backward. The total number of consumed entries is the combined length of the inputs.

Use the output as a compact index for the search project. If you need the position of the first record at a particular time, store a running total of all preceding multiplicities alongside each key.
