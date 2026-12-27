# Find the first reading that crosses a limit

A temperature log is sorted by value. The technician wants the first entry at or above 20 degrees. Multiple readings can equal the limit. A query for a value larger than every reading should return the position just past the end.

Use the array [12, 15, 19, 20, 20, 24, 30]. The answer is index 3. A binary search for any occurrence of 20 could return index 4, missing the first qualifying record. Search for the boundary between values below the limit and values at least the limit.

Maintain a half-open range [lo, hi). Initially lo is zero and hi is the length. Everything before lo is too small. Everything at or beyond hi, within the array, qualifies. The first qualifying position may equal hi, which is why the high endpoint can be the answer even though it is excluded from inspection.

~~~text
lo    hi    mid    value    action
 0     7     3      20      hi becomes 3
 0     3     1      15      lo becomes 2
 2     3     2      19      lo becomes 3
~~~

The range becomes empty when lo and hi both equal 3. Every earlier reading is too small and the reading at 3 qualifies. The index tells us where to insert a new reading while keeping all smaller ones before it.

With an empty input, the initial range is already empty and zero is the insertion position. With a target above the maximum, the same logic returns the length. Neither situation requires reading a nonexistent element.

### Predict

On the same array, search for the first value at least 21. Enter the final position and the number of inspections.

### Hint

The first middle is index 3. When its value is too small, exclude it and continue in [4, 7).

### Answer

**5, 3**. The first inspection is 20 at index 3. The next is 24 at index 5, which qualifies. The remaining candidate at index 4 has value 20, so the boundary is 5.

## Find an answer without storing a sorted array

A lab printer can print 18 pages per minute. A job needs 137 pages. You want the smallest whole number of minutes that is sufficient. There is no array to search, but the possible answers have the same structure as the temperature readings.

At minute t, the Boolean predicate `18 * t >= 137` is false for a prefix of the nonnegative integers and true thereafter. This is a **monotone predicate**. Use an upper bound of 16 minutes, which is known to suffice.

Test 8 minutes first. The printer could produce 144 pages, so eight is a candidate. Test four minutes and then six. Both fall short. Seven minutes allow 126 pages and also fall short. The first successful time is eight.

For this simple printer, direct division and rounding upward would be easier. Binary search becomes more useful when the predicate is expensive to invert. A model with several printers, breaks and different rates can still answer whether a particular deadline is feasible.

The method requires the predicate to stay true once it succeeds. A question such as “is the printer busy at minute t?” can switch from true to false and back. It cannot be searched with the same invariant.

### Predict

A printer completes 12 pages per minute. It stops during the third minute and resumes at the start of the fourth. How many whole minutes from the start are needed for 61 pages?

### Hint

Count the working minutes required, then account for the one lost minute before completion.

### Answer

**7**. Five working minutes yield 60 pages. The sixth working minute completes the job. The break delays that sixth minute until minute seven.

## Search the answer space for a production deadline

Write `deadline(rates, pages)` for one or more printers working simultaneously. Each printer has a positive integer rate per minute. There are no breaks. Return the first whole minute by which the combined capacity reaches the nonnegative page count. Use binary search on the interval from zero to pages.

### Starter

~~~js
function deadline(rates, pages) {
  let lo = 0, hi = pages
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    const done = rates.reduce((sum, rate) => sum + rate * mid, 0)
    if (done === pages) return mid
    lo = mid + 1
  }
  return lo
}
~~~

### Test cases

~~~json
[
  [[[18],137],8],
  [[[3,4],14],2],
  [[[3,4],15],3],
  [[[1],0],0],
  [[[9,8],1],1],
  [[[1],17],17]
]
~~~

### Hint

The capacity can exceed the requested pages. Keep a successful middle as the upper bound even when it overshoots.

### Solution

~~~js
function deadline(rates, pages) {
  let lo = 0, hi = pages
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    const done = rates.reduce((sum, rate) => sum + rate * mid, 0)
    if (done >= pages) hi = mid
    else lo = mid + 1
  }
  return lo
}
~~~

At least one page per minute is possible, so the initial upper bound suffices. Each test removes at least one candidate from further inspection. The search takes logarithmically many tests and each test scans the rates. For this particular model you can precompute their sum once.

Check the answer with a direct calculation using the total rate. For a positive result, its capacity should meet the request and the preceding minute should fall short. This pair of checks is an independent certificate of minimality.

## Find the boundary between two print deadlines

Two printers work at four and six pages per minute. The scheduler can ask whether a batch fits in a given number of minutes. Its answer is true once the total available capacity reaches the requested page count.

At minute two the printers can produce twenty pages. At minute three they can produce thirty. Focus on requests just below and above twenty. A one-page change may leave the answer unchanged or move the deadline by a full minute.

In each trial the function searches over whole minutes. Its answer is the first minute with enough capacity. Check the reported time t by verifying that ten times t reaches the request and ten times the previous minute falls short.

A successful test of the first inequality alone cannot establish minimality. A deadline of ten minutes would also suffice for every batch below.

### Inputs

~~~json
[
  ["Nineteen pages",[[4,6],19]],
  ["Exact capacity",[[4,6],20]],
  ["One extra page",[[4,6],21]],
  ["Two extra pages",[[4,6],22]]
]
~~~

### Predict

Enter the first feasible minute for each of the four runs in order.

### Hint

Find the smallest whole number t with 10 × t at least the number of pages.

### Answer

**2, 2, 3, 3**. Nineteen and twenty fit within two minutes. Twenty-one and twenty-two require a third minute.

### Observations

~~~json
[
  [2,"One minute gives ten pages. Two minutes give twenty."],
  [2,"The second minute meets the request exactly."],
  [3,"Two minutes fall short by one. Three minutes suffice."],
  [3,"The third minute has more than enough remaining capacity."]
]
~~~

### Transfer

The faster printer is unavailable during the second minute only. A job needs twenty-one pages. What is the first feasible deadline now? Explain why binary search can still work despite the interruption.

### Worked solution

The cumulative capacities are ten, fourteen and twenty-four pages at minutes one, two and three. The first feasible deadline is still three. Capacity never decreases, so once a time is feasible every later time remains feasible. The predicate must now account for the missing six pages from the interrupted minute.
