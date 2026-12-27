# Follow a carry through four neighboring columns

The output of a four-bit adder is a five-bit word. Consider adding 0111 and 0001. The rightmost column has two ones, so it outputs zero and sends a carry of one into the next column. There the carry arrives beside a one and a zero. Again the output is zero and the carry continues.

At the third column the same event occurs. At the fourth, both operand bits are zero, so the carry becomes the only one present. The result is 01000. In decimal the input values were seven and one, and the output value is eight.

A **full adder** receives two bits and the carry from the preceding column. Its outputs are the remainder and quotient after dividing the total by two. This works because the total has only four possible values, from zero to three.

~~~text
Number of ones      Result bit      Carry out
       0                 0              0
       1                 1              0
       2                 0              1
       3                 1              1
~~~

The local rule preserves value at every weight. At weight 4, three ones contribute 12. The output gives one unit at weight 4 and one at weight 8, still 12. The sum of the output bits and all unresolved carries therefore equals the original total throughout the process.

The leftmost carry has weight 16. Ignoring it would give the remainder modulo 16. That can be a deliberate four-bit arithmetic rule. A display meant to show the exact sum needs the extra lamp.

### Predict

Add 1011 and 0111. Enter the five output bits from left to right, separated by commas.

### Hint

Work from the right. Each column receives the carry that the previous column generated.

### Answer

**1, 0, 0, 1, 0**. The inputs are 11 and 7. From right to left the local totals are 2, 3, 2 and 2. The four low bits are 0010 and the last carry gives the leading one, for a total of 18.

## Predict which carries have to wait

The adder’s designer wants to estimate how long the lamps take to settle. An input pair of 11 always generates an outgoing carry. A pair of 00 always clears it. The two mixed pairs pass the incoming carry along unchanged. These are the **generate**, **kill** and **propagate** cases.

Let g be the AND of the two bits and p their XOR. An incoming carry c produces a new carry by the rule g OR (p AND c). The expression works in each of the three cases. In a mixed pair g is zero, p is one and the output is c.

For the next column, substitute the earlier rule. With c₀ as the initial carry, c₂ is determined by g₁, p₁, g₀, p₀ and c₀.

~~~text
c₁ = g₀ OR (p₀ AND c₀)
c₂ = g₁ OR (p₁ AND g₀) OR (p₁ AND p₀ AND c₀)
~~~

The three alternatives for c₂ are a local generation, a generation one column back that propagated, and an incoming carry that crossed both columns. This expression allows hardware to compute a carry using signals from several positions at once. A carry-lookahead circuit uses more logic to shorten chains of waiting.

The longest path in a simple ripple design occurs when each outgoing carry depends on the preceding one. Physical delay depends on the actual gates and wiring. Counting propagation cases is a model of dependencies, not a measured timing result.

### Predict

For the sum 1111 + 0001, how many columns propagate the incoming carry after the first column generates it?

### Hint

The rightmost pair is 11. Examine each of the three remaining pairs in turn.

### Answer

**3**. All three remaining pairs are 10. Each passes the carry through. The eventual output is 10000.

## Wire the four full adders together in code

Implement `addWord(a, b)` for two four-element arrays in most-significant-bit-first order. Return the five output bits in the same order. Each input element is 0 or 1. Use a carry variable to connect adjacent columns.

### Starter

~~~js
function addWord(a, b) {
  const bits = []
  let carry = 0
  for (let i = 3; i >= 0; i--) {
    const total = a[i] + b[i]
    bits.unshift(total % 2)
    carry = Math.floor(total / 2)
  }
  return [carry, ...bits]
}
~~~

### Test cases

~~~json
[
  [[[0,0,0,0],[0,0,0,0]],[0,0,0,0,0]],
  [[[0,1,1,1],[0,0,0,1]],[0,1,0,0,0]],
  [[[1,1,1,1],[0,0,0,1]],[1,0,0,0,0]],
  [[[1,0,1,1],[0,1,1,1]],[1,0,0,1,0]],
  [[[1,1,1,1],[1,1,1,1]],[1,1,1,1,0]]
]
~~~

### Hint

Include the incoming carry in each local total before taking the remainder and quotient.

### Solution

~~~js
function addWord(a, b) {
  const output = [0, 0, 0, 0, 0]
  let carry = 0
  for (let i = 3; i >= 0; i--) {
    const total = a[i] + b[i] + carry
    output[i + 1] = total % 2
    carry = Math.floor(total / 2)
  }
  output[0] = carry
  return output
}
~~~

The result uses a slot for each input position and one extra slot on the left. The loop processes the columns from units upward. When a column finishes, its output digit is final and the carry records exactly what remains to be added at the next weight.

For the adding-machine project, enumerate all 16 possible values of each input. Check all 256 pairs with the decoder from the first lesson. An implementation that dropped every carry could still produce a plausible answer for many pairs whose active bits never overlap.

## Locate the first sum that needs a fifth bit

The adding machine receives two four-bit unsigned words. Its front panel has four ordinary lamps and a separate carry lamp. A student wants to know when that extra lamp turns on as the second input increases.

Fix the first word at 1101, which represents thirteen. The largest value representable by four bits is fifteen. The extra lamp turns on when the combined value first reaches sixteen.

Use the four trial inputs in order. For each one, record the four low bits before reading the leading carry. The low bits alone can appear to decrease while the true sum continues to increase.

The machine returns the full five-bit sum. Treating the carry as a continuation of the position weights lets you recover the correct value without repeating the arithmetic.

### Inputs

~~~json
[
  ["Add one",[[1,1,0,1],[0,0,0,1]]],
  ["Add two",[[1,1,0,1],[0,0,1,0]]],
  ["Add three",[[1,1,0,1],[0,0,1,1]]],
  ["Add four",[[1,1,0,1],[0,1,0,0]]]
]
~~~

### Predict

Which decimal value of the second operand first makes the carry lamp light?

### Hint

Subtract the fixed first operand from sixteen.

### Answer

**3**. Adding two reaches fifteen, the largest four-bit unsigned result. Adding three reaches sixteen and turns on the carry.

### Observations

~~~json
[
  [[0,1,1,1,0],"Thirteen plus one is fourteen. The carry lamp stays off."],
  [[0,1,1,1,1],"Fifteen fills all four low positions."],
  [[1,0,0,0,0],"Sixteen sets only the fifth bit."],
  [[1,0,0,0,1],"Seventeen uses the fifth bit and the units bit."]
]
~~~

### Transfer

A technician sees only the low four bits 0010. Give one addition that produces this display without a carry and another that produces it with a carry. Can those four lamps alone distinguish the two cases?

### Worked solution

One plus one gives two, displayed as 00010 across all five lamps. Nine plus nine gives eighteen, displayed as 10010. The low bits agree because the totals differ by sixteen. Without the leading bit, both appear as 0010.
