# Where did the first wrong value appear?

A counter reports 10 when a sum from 1 through 5 should be 15. Someone proposes adding five to the result. It repairs the example on the screen. Before accepting the change, ask what would happen for 6, 1 and 0. A useful explanation predicts which other inputs fail and by how much.

## Reproduce the failure with less noise

Write down the intended behavior first. For a nonnegative integer n, add every whole number from 1 through n, including the endpoint. At zero the sum is empty and equals zero. Read the following code as a claim about that behavior.

~~~js
function total(n) {
  let result = 0
  for (let i = 1; i < n; i++) {
    result += i
  }
  return result
}
~~~

~~~try
// The function should include the final number in the sum. Find the smallest positive failing case and change one comparison to repair it.
console.log(total(1), total(4), total(5))
~~~

Run the computation on paper for 0. The first test fails and the function returns 0, as required. Now try 1. The first test fails again. The expected answer is 1, so a failure that originally involved several passes now needs no passes at all.

This is a **minimal failing case** within the permitted input domain. It removes distractions. The addition statement never runs, so changing addition to some other operation cannot fix this case. Inspect the initial values and the decision about entering the loop.

## Form predictions that distinguish explanations

Consider two hypotheses. The program might start its sum at the wrong value, introducing a constant difference. Alternatively, it might skip the final term, causing a difference equal to n. Both could explain a single failure at five if you knew nothing about the code.

The smallest example helps. At n = 1 the difference is one. At n = 3, adding 1 and 2 gives 3 where the expected sum is 6. The difference is three. Together those observations contradict the constant-difference theory. They agree with a missed endpoint. Read the strict comparison again. It excludes exactly the value you predicted.

Change one thing at a time. Replace `i < n` with `i <= n` and repeat the smallest failing input, the original input and the input that already worked. A repair that makes 1 succeed but breaks 0 trades one defect for another.

## Trace a different kind of failure

A station reports remaining seats for bookings of 2, 1 and 4 from a starting capacity of 10. A faulty program calculates `remaining = capacity - booking` on every pass. Record the correct state and the observed state side by side.

| Point | Expected | Observed | What this tells you |
| --- | --- | --- | --- |
| Open | 10 | 10 | Initialization agrees. |
| Book 2 | 8 | 8 | The starting and current counts were identical. |
| Book 1 | 7 | 9 | The first mismatch occurs on the second update. |
| Book 4 | 3 | 6 | The final symptom includes earlier lost bookings. |

The first update succeeds under both rules. Only a second booking separates them. The faulty expression uses the fixed starting capacity instead of the current balance. A useful regression test must therefore include at least two bookings and a nonzero first booking. The pair `[2, 1]` is enough to expose the fault.

## A patch that passes one demonstration

A classmate fixes the original sum by adding 5 immediately before returning the result. Review their argument.

1. For every allowed n, the loop always misses the same amount, 5.
2. At n = 5 the patch gives 10 + 5 = 15.
3. The example passes, so we can skip the tests for n = 0 and n = 1.

### Feedback

1. **First error.** The missing term is n. For n = 1 the missing term is 1, while for n = 0 the sum should already be zero. The observed gap of five belongs to one input.
2. This calculation is correct. An example can support a bad generalization by coincidence. Try a value with a different last term.
3. Those cases would return 5 and 5 instead of 0 and 1. They expose the earlier assumption. Repair the loop boundary and keep both tests.

## Catch the first bad maximum

A function should return the largest number in a nonempty array. It starts with `best = 0` and replaces best whenever it sees a larger value. It passes `[3, 7, 2]`. Find a one-element failure, propose a correction and explain why your correction works for every nonempty array of finite numbers.

### Hint

If the result must be an element of the array, what evidence do you have that zero belongs to it? Start from a value you have actually seen.

### Solution

The input `[-4]` should return −4. The old function returns 0, a value absent from the input. Initialize the candidate with the first element and start comparisons at the second.

~~~js
function maximum(numbers) {
  let best = numbers[0]
  for (let i = 1; i < numbers.length; i++) {
    if (numbers[i] > best) best = numbers[i]
  }
  return best
}
~~~

~~~try
// What breaks if best starts at zero? Find a list where both versions agree and a list where they differ.
console.log(maximum([-7, -2, -3]))
console.log(maximum([1, 0, 3]))
~~~

Before each comparison, best is the maximum of the processed prefix. A larger item becomes the new best. A smaller or equal item leaves that statement true. Once the entire list is processed, the prefix is the full input. Keep tests for a single negative value, several negative values, a repeated maximum and the original mixed ordering. Empty input needs a separate contract.
