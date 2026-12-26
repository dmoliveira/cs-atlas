# How could a sort that deletes everything pass a thousand tests?

A teammate writes a property for a sorting function. Sorting an already sorted result should leave it unchanged. A thousand generated arrays pass. During a demo the function returns an empty array for every input. The property holds exactly as written. Which additional statements would force the output to be the correct sorted version of the input?

## Separate a necessary rule from a complete description

A **property** describes a relationship expected to hold for many inputs. Idempotence is one such relationship. If S sorts an array of ordinary integers into ascending order, S(S(x)) should equal S(x) element by element. A constant function also has this property. A test that checks it can detect some faults and miss others.

For the sorting task we can combine two stronger requirements. First, every adjacent pair of output values is in nondecreasing order. Second, the output contains exactly the same values as the input with the same multiplicities. Together these characterize the required numeric result. The first property fixes the order and the second fixes what must appear in it.

A set comparison would lose repeated values. A length check would miss a replacement of one value by another. Even matching the sum and the length is too weak. Inputs [1, 4] and [2, 3] have equal sums and lengths while representing different collections. Build a frequency table or compare against an independently trusted reference when testing preservation.

## Write a checker that keeps the original evidence

~~~js
function validOrder(input, output) {
  if (input.length !== output.length) return false
  const count = new Map()
  for (const x of input) count.set(x, (count.get(x) ?? 0) + 1)
  for (let i = 0; i < output.length; i++) {
    const x = output[i]
    if (i > 0 && output[i - 1] > x) return false
    if (!count.get(x)) return false
    count.set(x, count.get(x) - 1)
  }
  return true
}
~~~

~~~try
// Each proposed output is sorted. Why does just one preserve the input? Try a valid multiset in the wrong order.
const input = [3, 1, 3]
console.log(validOrder(input, [1, 1, 3]))
console.log(validOrder(input, [1, 3, 3]))
~~~

Assume dense arrays of ordinary finite integers. Equal lengths and successful consumption of one available input occurrence per output position guarantee that no count remains positive. If the candidate sort mutates its argument, save a copy of the original array first. Otherwise an implementation that overwrites its input could also overwrite the evidence needed by the checker.

Generate inputs that vary in length, order and number of duplicates. Preserve a failing input and try removing items while the same failure remains. This reduction, often called shrinking, helps turn a large failing example into a short regression test. A small example also makes it easier to tell which property actually failed.

## Compare four incorrect or correct outputs

Use original input [3, 1, 3, 2]. For each candidate, check adjacent order separately from frequency preservation. The empty list has no adjacent pair that violates order, so that check passes vacuously.

| Output | Ordered? | Frequencies preserved? | Verdict |
| --- | --- | --- | --- |
| [] | Yes | No | Lost everything |
| [1, 2, 3] | Yes | No | Dropped one 3 |
| [1, 3, 2, 3] | No | Yes | Descending pair |
| [1, 2, 3, 3] | Yes | Yes | Correct |

The two middle rows fail different parts of the contract. A useful failure report names the failed rule and the smallest concrete witness, such as “position 1 exceeds position 2” or “expected two occurrences of 3”. This information guides debugging more directly than a single false result.

## A checker that shares the mutation

A function is permitted to reorder its array in place. The test sets `const original = input`, calls the function on input, then compares the output’s contents with original.

1. Assigning original another reference to input preserves a second independent copy of the starting elements.
2. A function that clears the array and returns it would leave original unchanged.
3. The frequency test is therefore guaranteed to detect that deletion.

### Feedback

1. **First error.** The two names point to one mutable array. For these numeric elements, save an independent snapshot with `const original = [...input]` before calling the function.
2. Clearing the shared array also makes original appear empty. The name remains bound while its contents change.
3. Comparing an empty output with an already emptied reference passes. Keep the snapshot outside the candidate’s reach.

## Test a function that removes duplicates

A new function should return the first occurrence of each integer in encounter order. Propose properties that distinguish the desired behavior from returning the sorted unique values or retaining the last occurrence of each value. Find one short input that exposes both faulty methods. Explain why uniqueness and membership alone are incomplete.

### Hint

Write the input position of each value’s first appearance under the candidate output. What must be true of that sequence of positions?

### Solution

Require every input value to appear in the output, every output value to come from the input and each output value to occur only once. Then require the first input positions of consecutive output values to increase strictly. Those conditions determine the order by first occurrence.

For [2, 1, 2], the expected result is [2, 1]. Sorting the distinct values produces [1, 2]. Keeping the last occurrences in their encounter order also gives [1, 2]. Their first input indices are 1 then 0, revealing the violation. Both wrong outputs satisfy uniqueness and membership. Preserve the three-element witness and add empty, all-equal and already-unique inputs.
