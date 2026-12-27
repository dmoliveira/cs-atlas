# What makes an almost sorted file cheap to repair?

A sensor log arrives nearly in time order. Its timestamps are [2, 4, 7, 9, 5, 10]. Insertion sort starts with a one-element prefix, then inserts each new reading into the correct place among earlier ones.

The first four entries are already sorted. When 5 arrives, hold it aside. Compare it with 9 and shift 9 right. Compare it with 7 and shift 7 right. The comparison with 4 stops the scan. Placing 5 in the open position restores order. The final 10 needs no shifts.

The original file has two **inversions**, pairs whose earlier key is strictly greater than the later one. They are (7, 5) and (9, 5). Each rightward shift crosses exactly one such pair. A larger element in the sorted prefix must cross the inserted element. Each smaller or equal element stays before it.

Therefore the number of shifts equals the inversion count. This observation explains why disorder matters. A sorted input of n items costs no shifts. A strictly descending input has every pair inverted and needs n(n − 1)/2 shifts. Moving a few readings a short distance creates just a few inversions.

A near-sorted log can still be slow if one very early record arrives at the end. That record must cross every preceding item. Ask how far the displaced entries moved before assuming the extra work is negligible.

### Predict

For the log [3, 6, 2, 5, 1], how many rightward shifts does insertion sort perform?

### Hint

For each new entry, count earlier entries with a strictly larger key.

### Answer

**7**. The entry 2 crosses 3 and 6. The entry 5 crosses 6. The final 1 crosses all four earlier entries. The total is 2 + 1 + 4.

## Separate the search cost from the cost of moving data

A developer proposes using binary search to locate each insertion point. For a sorted prefix of length eight, a linear scan from the end might inspect all eight entries. Binary search can narrow the possible positions much faster.

Now insert a record smaller than all eight. The improved search still needs to move eight records to make room at the front of the array. Binary search reduces the number of comparisons. It leaves the number of shifts unchanged.

If record comparisons are expensive, this can be a good trade. If the records are large and copying dominates, reducing comparisons may barely affect the run time. A different representation could store compact references to records so that a shift moves one reference instead of the full record.

A stability requirement also affects the search. Suppose two records have timestamp 10 and a third 10 arrives later. The new record belongs after the two old ones to preserve arrival order. Search for the first existing key strictly greater than 10. The first key greater than or equal to 10 would place the newcomer before the old records.

When comparing algorithms, define what is counted. A key inspection, an assignment to an array slot and a complete record copy are distinct events. A single number called “operations” can obscure the cost that actually matters.

### Predict

The prefix [2, 4, 4, 4, 9] receives another 4. Enter the zero-based position required for a stable insertion and the number of existing records shifted.

### Hint

Keep all three older copies of 4 ahead of the newcomer. Only strictly greater records have to move.

### Answer

**4, 1**. The first four positions remain unchanged. The newcomer occupies index 4 and pushes 9 to index 5.

## Count both inspections and shifts

Implement `sortCost(values)`. Run insertion sort with a backward linear scan. Count each comparison of the held value with a prefix key, including a final comparison that stops the scan. Count rightward shifts of existing entries separately. Return [comparisons, shifts].

### Starter

~~~js
function sortCost(values) {
  let shifts = 0
  for (let i = 1; i < values.length; i++) {
    const value = values[i]
    let j = i
    while (j > 0 && values[j - 1] > value) {
      values[j] = values[j - 1]
      j--
      shifts++
    }
    values[j] = value
  }
  return [shifts, shifts]
}
~~~

### Test cases

~~~json
[
  [[[]],[0,0]],
  [[[1,2,3,4]],[3,0]],
  [[[4,3,2,1]],[6,6]],
  [[[2,4,7,9,5,10]],[7,2]],
  [[[4,4,4]],[2,0]]
]
~~~

### Hint

Enter the loop only when a previous key exists. Increment the comparison counter before deciding whether to shift or stop.

### Solution

~~~js
function sortCost(values) {
  let comparisons = 0, shifts = 0
  for (let i = 1; i < values.length; i++) {
    const value = values[i]
    let j = i
    while (j > 0) {
      comparisons++
      if (values[j - 1] <= value) break
      values[j] = values[j - 1]
      j--
      shifts++
    }
    values[j] = value
  }
  return [comparisons, shifts]
}
~~~

A comparison either triggers one shift or ends the current insertion. At most one comparison per insertion ends without a shift. This bounds the difference between the two counts by n − 1 for a nonempty input.

A sorted list achieves that difference. A reversed list has no stopping comparison because each scan reaches index zero. Use both as controls when measuring the cost of preparing data for binary search.

## Predict shifts from pairs that are out of order

A classroom tool compares the cost of inserting the final reading into a sorted prefix. The first four values are 2, 4, 6 and 8. Each run appends a different fifth value.

An inversion is a pair of positions where the earlier value exceeds the later one. In this experiment every inversion involves the final value. Count how many earlier keys exceed it. Each must shift one place to the right during insertion.

The first four readings already cost three comparisons to insert, one for each after the first. The fifth reading can cause a final comparison with a smaller or equal prefix key. If it belongs at the very beginning, the scan reaches the boundary instead.

The two returned numbers therefore answer different questions. The shift count measures displaced records, while the comparison count includes the work needed to decide when to stop.

### Inputs

~~~json
[
  ["Append ten",[[2,4,6,8,10]]],
  ["Append six",[[2,4,6,8,6]]],
  ["Append three",[[2,4,6,8,3]]],
  ["Append one",[[2,4,6,8,1]]]
]
~~~

### Predict

What is the difference in the number of shifts between the last two runs?

### Hint

Count earlier values larger than three, then larger than one.

### Answer

**1**. Both runs make seven comparisons in total, but one moves all four earlier records while the other moves only three.

### Observations

~~~json
[
  [[4,0],"The first comparison stops the insertion. No earlier record shifts."],
  [[5,1],"Eight moves right. The scan stops at the earlier six."],
  [[7,3],"Eight, six and four shift. Comparing with two ends the scan."],
  [[7,4],"All four earlier values shift. There is no fifth comparison in the final scan."]
]
~~~

### Transfer

For [5, 1, 4, 2], count the inversions directly. Then trace insertion sort and check whether every inversion causes exactly one shift.

### Worked solution

Five exceeds one, four and two. Four exceeds two. These are the four inversions. Inserting one shifts five. Inserting four shifts five again. Inserting two shifts five and four. Each shift moves the held key past one larger key, removing that inversion. Equal keys would contribute no inversion under the stable comparison.
