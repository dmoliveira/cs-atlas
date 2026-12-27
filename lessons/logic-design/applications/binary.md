# Read the switches on a four-bit adding machine

A student wires four switches to a row of lamps. Moving the rightmost switch changes the displayed decimal value by one. The next changes it by two. The remaining two change it by four and eight. How can the same switches represent every whole number from zero through fifteen?

Label the wires b₃, b₂, b₁ and b₀ from left to right. Each carries a low or high signal. In this exercise low means 0 and high means 1. The value of the entire word is 8b₃ + 4b₂ + 2b₁ + b₀. The word `1010` therefore represents ten.

To see why four switches suffice, start with one switch. Its possible values are zero and one. Adding a second switch extends the range by adding two to either of those values. The two copies cover 0 through 1 and 2 through 3. The next switch adds four, then the fourth adds eight. At each extension the two ranges touch without overlapping.

This explains two important properties. Every number in the range has a representation, and no two switch patterns represent the same number. A word with four independent bits has 16 patterns. With zero included, its largest unsigned value is 15.

A fifth output lamp on the adding machine has weight 16. It can show the extra amount carried beyond four bits. The biggest possible sum is 15 + 15 = 30, so five lamps suffice even for the largest pair.

### Predict

The first input switches read 1101 and the second read 0110. Enter their two decimal values and their sum, in that order.

### Hint

Use the weights 8, 4, 2 and 1 on each input. Add only the weights under a one.

### Answer

**13, 6, 19**. The first row contributes 8 + 4 + 1. The second gives 4 + 2. Their sum of 19 needs the fifth lamp and leaves a low word worth three.

## Locate a wiring fault with four experiments

The machine reports a wrong number for a particular input. It could be a bad switch, a crossed wire or an incorrect decoder. Before testing the adder, disable the second operand by setting it to zero. The first operand should now appear unchanged at the output.

Use a sequence where just one switch is on at a time. Each trial has a single expected contribution. Suppose the observed values below come from the display.

~~~text
Input    Expected    Observed
0001         1           1
0010         2           4
0100         4           2
1000         8           8
~~~

The two middle positions appear crossed. The test with all four switches high would pass because that swap leaves the number 15 unchanged. So would an all-zero test. A pattern such as 0110 also conceals the fault because the two swapped positions have the same value.

A single-switch test distinguishes the positions. It cannot prove every possible combination is correct if the display has other faults that appear only with several inputs high. With four switches, all sixteen patterns are small enough to test.

Before rewiring, verify the bit order at the decoder as well as at the display. A student who reads the input in reverse and the output in reverse could make a faulty connection appear correct.

### Predict

With the two middle positions crossed as shown, which decimal value would the display show for input 1011?

### Hint

Swap the second and third digits, then decode the altered word using the original weights.

### Answer

**13**. The altered pattern is 1101. The active weights are 8, 4 and 1. A correctly wired display would have reported eleven.

## Decode a stream of high and low signals

Write `decodeWord(bits)` for an array of four numeric bits ordered from highest weight to lowest. Return the unsigned value. The starter processes the bits with the opposite convention.

### Starter

~~~js
function decodeWord(bits) {
  let value = 0
  for (let i = 0; i < bits.length; i++) {
    value += bits[i] * 2 ** i
  }
  return value
}
~~~

### Test cases

~~~json
[
  [[[0,0,0,0]],0],
  [[[0,0,0,1]],1],
  [[[1,0,0,0]],8],
  [[[1,0,1,1]],11],
  [[[1,1,1,1]],15]
]
~~~

### Hint

Each new bit makes the previous prefix twice as valuable. Add the incoming bit after doubling.

### Solution

~~~js
function decodeWord(bits) {
  let value = 0
  for (const bit of bits) {
    value = value * 2 + bit
  }
  return value
}
~~~

After reading 1, 0, 1 and 1 the running values are 1, 2, 5 and 11. Each step shifts the prefix one place to the left, leaving a units position for the new digit. The calculation also works for a five-bit output. In the project, decode the output lamps independently of the adder and compare the value with ordinary addition.

Check the asymmetric inputs first. A reversed decoder passes 0000 and 1111. Both look the same from either end.
