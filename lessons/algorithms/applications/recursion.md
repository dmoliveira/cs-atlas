# Count visits in a recursive search

A student writes a recursive function to count how many records in a sorted array have a value at most t. The question has a boundary. Every key through the last qualifying position counts; later keys do not.

Consider [2, 4, 4, 8, 10, 12] and t = 4. The answer is three. Search the half-open range from zero through the length, keeping an exclusive upper bound. At a middle index with value at most t, every position through that middle qualifies. Advance the lower bound beyond it. Otherwise keep the left half.

~~~text
Call       Range     Middle      Key    Next range
  1        [0,6)       3          8       [0,3)
  2        [0,3)       1          4       [2,3)
  3        [2,3)       2          4       [3,3)
  4        [3,3)     none         −       return 3
~~~

The last call is the base case. It performs no inspection. It returns the common boundary directly to its caller. The earlier calls each return the same result because no extra work remains after the recursive call.

A **call count** includes this final empty interval. An inspection count excludes it. Thus the example uses four invocations and three comparisons. The same distinction matters when measuring time spent creating stack frames.

### Predict

Use the same array with t = 8. Enter the qualifying count, the number of key inspections and the number of calls including the base case.

### Hint

The first middle is index 3. It qualifies, so continue with the range [4, 6).

### Answer

**4, 3, 4**. The keys inspected are 8, 12 and 10. The final empty range is [4, 4). Its base call returns 4, which counts the four qualifying positions.

## Prove termination and bound the stack

Before calling recursively, verify that the candidate range gets smaller. For a nonempty range of length n, the middle lies between lo and hi − 1. The two possible new lengths are mid − lo and hi − mid − 1. Both are strictly smaller than n.

The largest new length is at most floor(n/2). Repeated halving must reach zero. The maximum number of frames alive simultaneously is therefore logarithmic in the original length, plus the base frame.

If the programmer forgets the extra one in `mid + 1`, a length-one range containing a qualifying key can call itself with unchanged bounds. A test of a missing value below every key might pass because that path keeps selecting the left branch. Use a one-element array and an equal target to find the fault.

The recursive formulation is a useful way to express the proof. An iterative formulation can replace the call with a loop that assigns new bounds. Both use the same comparisons. The loop needs only the current bounds and has no growing stack of pending calls.

### Predict

A recursive search starts on a sorted array of length 8. What is the largest possible number of simultaneous calls, including the empty base call?

### Hint

Write the longest possible sequence of range sizes until it reaches zero.

### Answer

**5**. The sizes can be 8, 4, 2, 1 and 0. Four comparisons lead to five active calls if no frame is removed before the base case.

## Return the count and number of inspections

Write `countThrough(values, limit)` for an ascending array that may contain repeated keys. Use the recursive upper-bound search with middle rounded down. Return [number at most limit, inspections]. Count only comparisons of a key with the limit.

### Starter

~~~js
function countThrough(values, limit) {
  let inspections = 0
  function search(lo, hi) {
    if (lo === hi) return lo
    const mid = Math.floor((lo + hi) / 2)
    inspections++
    if (values[mid] < limit) return search(mid + 1, hi)
    return search(lo, mid)
  }
  return [search(0, values.length), inspections]
}
~~~

### Test cases

~~~json
[
  [[[],4],[0,0]],
  [[[4],4],[1,1]],
  [[[2,4,4,8,10,12],4],[3,3]],
  [[[1,2,3,4],0],[0,3]],
  [[[1,2,3,4],5],[4,2]]
]
~~~

### Hint

Each occurrence equal to the limit belongs in the counted prefix. Examine the branch that handles equality.

### Solution

~~~js
function countThrough(values, limit) {
  let inspections = 0
  function search(lo, hi) {
    if (lo === hi) return lo
    const mid = Math.floor((lo + hi) / 2)
    inspections++
    if (values[mid] <= limit) return search(mid + 1, hi)
    return search(lo, mid)
  }
  return [search(0, values.length), inspections]
}
~~~

The counter is shared by the calls of this one search. Each invocation contributes at most one. The returned boundary is the number of qualifying keys because the array begins at index zero.

Count occurrences of an exact target by subtracting the number strictly below it from the number at most equal to it. This uses two searches. It can count a long run of duplicate values without reading every copy.

## Watch a duplicate run move the boundary

A sorted archive contains [1, 3, 3, 3, 7, 9, 11]. A recursive search returns how many entries are at most a limit and how many keys it inspected to decide.

For a limit of three, the middle key at index three qualifies. The algorithm can count the entire prefix through that index without inspecting the two earlier copies of three. It searches the remaining interval [4, 7) to see whether more entries qualify.

For a limit of two, the same first comparison sends the search left. An equal-value test that stops immediately at the first match would fail to account for later duplicates in other arrays.

Each run starts with seven keys, so the middle divides the range into two three-entry parts. Predict whether the number of inspections changes even when the number of qualifying entries changes sharply.

### Inputs

~~~json
[
  ["Limit two",[[1,3,3,3,7,9,11],2]],
  ["Limit three",[[1,3,3,3,7,9,11],3]],
  ["Limit six",[[1,3,3,3,7,9,11],6]],
  ["Limit seven",[[1,3,3,3,7,9,11],7]]
]
~~~

### Predict

Enter the largest jump in the qualifying count between consecutive runs.

### Hint

Compare the prefix sizes when the limit changes from two to three.

### Answer

**3**. The three equal keys enter the prefix together. The count changes from one to four in a single step.

### Observations

~~~json
[
  [[1,3],"Indices three, one and zero are inspected. Only the first key qualifies."],
  [[4,3],"The whole run of threes belongs to the qualifying prefix."],
  [[4,3],"No stored value lies between three and six."],
  [[5,3],"Index four now qualifies, extending the prefix by one."]
]
~~~

### Transfer

Append twelve to the archive. For limits zero and twelve, how many comparisons does each recursive search perform? Use the half-open range and the stated middle rule.

### Worked solution

With eight keys the initial middle is index four. For zero the search visits indices four, two, one and zero before reaching an empty interval. For twelve it visits four, six and seven. The counts are four and three. An even-length interval leaves one more candidate on the left than on the right.
