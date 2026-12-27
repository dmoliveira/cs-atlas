# Detect exactly when a carry is possible

The two lowest input switches of an adding machine control one output digit and one carry. Draw the truth table for two bits a and b. When both are zero the result is zero. A single high input represents one. Two high inputs make binary 10, so the low output is zero and the carry is one.

~~~text
a   b     low    carry
0   0      0       0
0   1      1       0
1   0      1       0
1   1      0       1
~~~

The carry column is true only when both inputs are high. This is an AND function. The low output is true if exactly one input is high. This is exclusive OR, often written XOR.

A laboratory has only AND, OR and NOT gates. To build XOR, first make a signal that says at least one switch is on. Next make a signal that says both are on. Invert that second signal and combine the two results with AND.

~~~text
any      = a OR b
both     = a AND b
low      = any AND NOT both
carry    = both
~~~

The gate computing `both` supplies two destinations. It drives the carry output and the inverter feeding the low output. Reuse is possible because the value on a wire can be read in more than one place. A real circuit still has electrical limits on the loads a gate can drive.

A half adder has these two outputs and no incoming carry. To check it, use the identity a + b = low + 2 × carry. It must hold for every row of the table.

### Predict

A faulty circuit uses ordinary OR for the low output and AND for the carry. How many of its four input pairs violate the identity?

### Hint

Evaluate the row in which both switches are on. Compare the low output with the actual low bit of the sum.

### Answer

**1**. On input 11 the faulty outputs are low = 1 and carry = 1. Their decoded value is three instead of two. The other three rows pass.

## Use the same gates to compare two words

A diagnostic lamp should illuminate when two four-bit input words are identical. A pair of bits disagrees precisely when its XOR is high. For each position compute a disagreement signal. Combine the four signals with OR. If the result is zero, every bit agrees.

Compare 1001 with 1011. The four disagreement bits are 0, 0, 1 and 0. Their OR is one. Invert that result to obtain a low equality lamp. Compare 1001 with itself and every disagreement becomes zero, lighting the equality lamp.

It is tempting to use one XOR across all the disagreement signals. That circuit would indicate an odd number of differences. With two differences the output would be zero, falsely indicating equality if you inverted it.

The distinction is between **any difference** and **odd parity**. A diagnostic next to an adder may need both. An even number of flipped wires is invisible to a single parity check. An equality test comparing the entire word can see any changed position.

To establish the equality circuit’s behavior beyond examples, suppose its lamp is high. The inverted OR must have seen a zero. An OR is zero only when every input is zero, so all pairs agree. Conversely, agreeing pairs all produce zero differences, which makes the equality lamp high.

### Predict

Two input words are 1100 and 0110. Enter the number of differing bits, the OR of the disagreement bits and their XOR.

### Hint

Compare each position independently. A pair of differences contributes two ones to the list of signals.

### Answer

**2, 1, 0**. The differences are 1, 0, 1 and 0. At least one is high, so OR gives one. There are two highs, giving even parity and an XOR of zero.

## Report equality and odd parity separately

Implement `compareBits(a, b)` for two equally long arrays of numeric bits. Return [equal, odd], using 1 for true and 0 for false. The first output signals agreement at every position. The second signals an odd number of disagreements.

### Starter

~~~js
function compareBits(a, b) {
  let odd = 0
  for (let i = 0; i < a.length; i++) {
    odd ^= a[i] ^ b[i]
  }
  return [1 - odd, odd]
}
~~~

### Test cases

~~~json
[
  [[[1,0,0,1],[1,0,0,1]],[1,0]],
  [[[1,0,0,1],[1,0,1,1]],[0,1]],
  [[[1,1,0,0],[0,1,1,0]],[0,0]],
  [[[1,1,1],[0,0,0]],[0,1]],
  [[[],[]],[1,0]]
]
~~~

### Hint

Keep a second accumulator that remembers whether any difference has ever occurred.

### Solution

~~~js
function compareBits(a, b) {
  let any = 0
  let odd = 0
  for (let i = 0; i < a.length; i++) {
    const different = a[i] ^ b[i]
    any |= different
    odd ^= different
  }
  return [1 - any, odd]
}
~~~

In JavaScript the bit operators `^` and `|` perform XOR and OR. With zero and one inputs, they give the required single-bit outputs. Once any becomes one it stays one. Odd toggles on every disagreement. These two forms of memory produce different answers when a second difference arrives.

The empty arrays agree at every inspected position and contain no differences. That is why the initial values already produce a meaningful result. In your adder project, use the equality signal to compare the expected and observed output words.
