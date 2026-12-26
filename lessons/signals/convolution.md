# What does a filter do to a single pulse, and why is that enough to predict a whole recording?

A vibration monitor reacts to an isolated input pulse with three readings, 2, 1 and −1. Later, two pulses arrive so close together that their responses overlap. If the monitor is linear and its behavior is unchanged by shifting the input in time, that one short experiment tells us how to predict every output sample. The calculation is called convolution.

## Rebuild a signal from shifted pulses

Define a unit impulse δ[n] to be one at n = 0 and zero elsewhere. A pulse of height three at time two is 3δ[n − 2]. Any finite sequence can be described as a sum of such pulses, one scaled by each sample value and shifted to its position.

Let h[n] be the filter’s response to a unit impulse. Linearity means that scaling an impulse scales its response and adding impulses adds their responses. Time invariance means a shift in the input simply shifts the response by the same amount. Therefore a pulse x[k] at time k contributes x[k]h[n − k] at output time n.

~~~text
y[n] = Σ over k of x[k] h[n − k]
     = Σ over j of h[j] x[n − j]
~~~

The second form names the age j of each contributing sample. With h = [2, 1, −1] starting at time zero, the output is twice the current input, plus the previous input, minus the one before that. Values outside this three-sample response are zero. This is a causal finite impulse response filter.

## Set the boundaries before multiplying

For two nonempty finite sequences of lengths N and M beginning at zero, extend both with zeros outside their ranges. The first possible contribution is at index zero. The last is at (N − 1) + (M − 1). Counting both endpoints gives N + M − 1 output positions for **full linear convolution**.

~~~js
function convolve(x, h) {
  if (!x.length || !h.length) return []
  const y = Array(x.length + h.length - 1).fill(0)
  for (let k = 0; k < x.length; k++) {
    for (let j = 0; j < h.length; j++) {
      y[k + j] += x[k] * h[j]
    }
  }
  return y
}
~~~

~~~try
// Move the impulse right by one sample. Which part of the response moves? Replace the impulse by two neighboring ones.
console.log(convolve([1, 0, 0], [2, -1, 3]))
console.log(convolve([0, 1, 0], [2, -1, 3]))
~~~

This implementation distributes every input’s response into the output array. A streaming implementation often reports one output per arrival and stops when the input ends. To obtain the full tail, feed M − 1 additional zeros. A circular convolution would wrap late contributions into earlier positions, a different boundary rule with different numerical results.

## Add the overlapping responses

Use input [3, 1, 2] and response [2, 1, −1]. The first pulse contributes [6, 3, −3] beginning at zero. The next two begin one and two samples later. Compute each row by summing the active contributions at that output time.

| Output index | From 3 at 0 | From 1 at 1 | From 2 at 2 | Sum |
| --- | --- | --- | --- | --- |
| 0 | 6 | 0 | 0 | 6 |
| 1 | 3 | 2 | 0 | 5 |
| 2 | −3 | 1 | 4 | 2 |
| 3 | 0 | −1 | 2 | 1 |
| 4 | 0 | 0 | −2 | −2 |

The five values sum to twelve. Independently, the input sums to six and the response sums to two. Every input value contributes its own multiple of the entire response, so the sum of a full convolution equals the product of those two sums. This catches some missing-tail errors without checking every position.

## A filter with reversed time

A student implements h = [2, −1] for x = [3, 5, 4], with zero prehistory.

1. The first coefficient always multiplies the oldest sample in a left-to-right window.
2. At index one, the window in chronological order is [3, 5].
3. The output is 2 × 3 − 5 = 1.

### Feedback

1. **First error.** In this causal convolution the coefficient index is the delay. Index zero means the current sample, so 2 multiplies 5 here.
2. That is the correct window. Its order matters when you pair entries with coefficients listed by increasing delay.
3. That arithmetic implements the earlier reversed assignment. Label delays 0 and 1 explicitly to get 2 × 5 − 3 = 7.

## Replace two stages with one

A sensor chain first applies a two-sample average with h = [0.5, 0.5], then a first difference with g = [1, −1]. Both start with zero history. Derive a single filter giving the same output, calculate its full output on [2, 4, 8] and explain why it gives zero on a long constant signal away from the boundaries.

### Hint

Write the difference as the current average minus the previous average. Expand both averages and find the term that appears with opposite signs.

### Solution

The output is 0.5(x[n] + x[n − 1]) − 0.5(x[n − 1] + x[n − 2]). The middle terms cancel. The single response is [0.5, 0, −0.5], also obtained by convolving h and g.

With zero extension the full output is [1, 2, 3, −2, −4]. The last two entries come from the delayed negative contribution after input ends. The response coefficients sum to zero, so a constant input contributes equal positive and negative terms once both positions are filled. The full output also sums to zero, agreeing with the product-of-sums check.
