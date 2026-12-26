# How can a test cover a list of any length?

An editor shows a live word count for the portion of a document selected so far. Each time a paragraph joins the selection, the editor adds its word count to a running total. You try documents with one, two and a hundred paragraphs. They all work. What reasoning would justify the same result for a document longer than anyone has tested?

## Write a claim about the middle of the computation

Assume a fixed list of nonnegative paragraph counts and exact integer addition. A **prefix** of length k consists of its first k entries. Define P(k) to mean “After processing exactly k entries, the accumulator equals the sum of the prefix of length k.” The word “after” is important. It specifies the moment when we will compare the implementation with the mathematical sum.

~~~js
function total(counts) {
  let acc = 0
  for (const count of counts) {
    acc = acc + count
  }
  return acc
}
~~~

~~~try
// Append one more count. Can you predict the new result from the old one without summing the entire list again?
const counts = [2, 0, 5]
console.log(total([]), total(counts))
console.log(total([...counts, 4]))
~~~

Begin with the **base case** P(0). The accumulator is initialized to zero. An empty sum is zero because adding no entries should leave any existing total unchanged. This establishes agreement even for an empty document, where the loop body never runs.

The proof is about arithmetic in a model. In JavaScript, integer results of ordinary Number addition are exact here if the input counts and every partial sum are safe integers. For very large files you would need to enforce a bound or choose a different numeric representation. A proof is useful in part because it tells you what assumptions to test.

## Build the bridge from k to k plus one

Let k be any nonnegative integer smaller than the list length. Assume P(k) for this step. The next iteration reads the element at index k because indexing starts at zero. The old value of the accumulator is the sum of entries with indices 0 through k minus one. The update adds precisely the next entry. The result is the sum of the first k + 1 entries, which is P(k + 1).

Why is it legitimate to assume P(k)? You are proving the conditional “if P(k), then P(k + 1)” for every allowed k. The base case supplies the first true input to that rule. Repeated applications reach any chosen finite length. Equivalently, if there were a first failure, it could not be zero, and the valid preceding case would force it to succeed.

At the end of the loop all entries have been processed. The prefix is now the whole list. To also justify termination, observe that each iteration reduces the number of unprocessed entries by one and the fixed list is finite.

## Prove the cost of a growing display

Row i of a display contains i lights, starting with one. Let S(n) count the lights in the first n rows. The candidate formula is n(n + 1)/2. Follow the proof and identify the one line that uses the induction hypothesis.

| Stage | Expression | Reason |
| --- | --- | --- |
| Start at zero | S(0) = 0 | The display is empty. |
| Add row k + 1 | S(k + 1) = S(k) + k + 1 | The new row contributes its width. |
| Substitute | k(k + 1)/2 + k + 1 | Use the assumed formula at k. |
| Collect | (k + 1)(k + 2)/2 | Factor out k + 1. |
| Compare | (k + 1)((k + 1) + 1)/2 | The formula holds at the next size. |

For four rows the prediction is ten. Count the row lengths directly to check it. In the symbolic proof the factorization works for any k. A numerical example can expose an algebra mistake, while the general step supplies the reason the pattern continues.

## A proof that skips some cases

A teammate wants to prove a statement Q(n) for every nonnegative integer.

1. I proved Q(0) directly.
2. I proved that Q(k) implies Q(k + 2) for every nonnegative k.
3. The two results establish Q(n) for every nonnegative integer.

### Feedback

1. Zero is a valid first case for the stated domain. Check the reach of the step next.
2. A two-place step is a useful conditional. It preserves whether an index is even or odd.
3. **First error.** From zero, steps of two reach only the even indices. The statement “n is even” itself passes both earlier tests. Prove Q(1) as a second base or change the step.

## Count the joins in a split document

A nonempty document is recursively split into two nonempty pieces until every piece is one page. Each split costs one operation. Prove that a document of n pages always needs n − 1 splits, even when the two sides differ dramatically in length. Explain why a proof that only handles equal halves would leave a gap.

### Hint

Use strong induction. Assume the formula for every positive size up to k. Both children of a split of k + 1 pages fall in that range.

### Solution

One page needs zero splits, matching 1 − 1. For a document of k + 1 pages let the first split yield a and b pages, with a + b = k + 1. Both sizes lie between 1 and k. By the hypothesis their subsequent splits cost a − 1 and b − 1. Including the first split gives 1 + (a − 1) + (b − 1) = a + b − 1 = k.

This is the desired cost for k + 1 pages. Both child sizes are smaller, so the process terminates. Equal halves would exclude odd lengths and would leave cases like 1 plus 99 unproved.
