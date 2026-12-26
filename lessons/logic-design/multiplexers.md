# How can one display switch between four instruments?

A weather station has a single four-bit display and four instruments. Each instrument continuously supplies its own four-bit reading. The operator turns a two-bit selector to choose an instrument. You need to route the selected reading to the display while all four instruments continue working. Which connections should change when the operator turns the dial?

## Use a bit to allow one signal through

Begin with two one-bit sources A and B and a control bit S. Agree that zero selects A and one selects B. An AND gate with one input held at zero always produces zero. With that input held at one it simply copies its other input. That behavior lets us build a controlled route.

Send A through an AND gate controlled by NOT S. Send B through another AND gate controlled by S. Combine their outputs with OR. The resulting two-to-one **multiplexer**, often called a mux, follows this equation.

~~~text
out = ((NOT S) AND A) OR (S AND B)
~~~

Test it by fixing S first. For zero, the first branch copies A and the second gives zero, leaving A OR 0. For one, the first branch goes dark and the second copies B. If A and B happen to agree, changing S leaves the settled output unchanged. Choose different values when testing whether the selector actually works.

The selector decides which source to forward. It supplies no storage. A selected instrument that changes its reading will change the output after the gates settle, even when the dial stays still.

## Share controls across a word and combine stages

For a four-bit reading, place four identical one-bit multiplexers side by side. Connect corresponding bit positions and use the same S everywhere. This packages four decisions into one word-wide choice. A mismatched select wire could produce a pattern assembled from two instruments, a bug that is easy to miss when neighboring readings are similar.

Label the four instrument values A, B, C and D. To select one with two bits, let the low bit choose between A and B and simultaneously between C and D. Let the high bit choose which pair’s result to keep. Write the high bit first when reading the dial.

~~~js
function select4(a, b, c, d, high, low) {
  const left = low ? b : a
  const right = low ? d : c
  return high ? right : left
}
~~~

~~~try
// Which two selector bits retrieve 5? Swap the meanings of high and low and predict which cases will change.
for (const high of [0, 1]) {
  for (const low of [0, 1]) {
    console.log(high, low, select4(3, 12, 5, 10, high, low))
  }
}
~~~

Three word-wide selectors do the job. A signal passes through two selector stages. Expanding to eight sources would add one more level in a balanced tree. Count the pieces you have to build separately from the number of decisions encountered along a single route.

## Test every dial position

Use A = 0011, B = 1100, C = 0101 and D = 1010. Hold the inputs stable. Work out both first-stage results even if one is discarded. This makes it possible to locate a wiring fault inside the tree.

| Dial | A or B | C or D | Display | Source |
| --- | --- | --- | --- | --- |
| 00 | 0011 | 0101 | 0011 | A |
| 01 | 1100 | 1010 | 1100 | B |
| 10 | 0011 | 0101 | 0101 | C |
| 11 | 1100 | 1010 | 1010 | D |

Flip just the high bit and compare 00 with 10. The two middle columns should be unchanged. If they move, inspect the first-stage control lines. Comparing 00 with 01 instead tests the choice within a pair. To verify every data wire, repeat with one lit bit at a time on each source.

## Two controls with swapped jobs

A board should use the high bit for the last stage. A student traces dial 10, with the high bit written on the left.

1. The high bit is 1 and the low bit is 0.
2. The first stage should take B and D because the high bit is 1.
3. The last stage uses the low bit, giving B.

### Feedback

1. This is the agreed order of the written bits. Now follow each bit to its intended stage.
2. **First error.** The low bit controls the first stage. With low = 0, the intermediate words must be A and C.
3. The high bit should choose the second pair’s result, C. Reversing the roles also swaps the outcomes for 01 and 10 while leaving 00 and 11 unchanged.

## Turn the selector into a logic function

A three-input lamp should light when an odd number of X, Y and Z are high. Use a single four-to-one mux with X as the high select bit and Y as the low select bit. Each data input can be wired to a constant, Z or NOT Z. Find all four data connections. Explain how many extra inverters are needed if a single inverter output can feed several inputs.

### Hint

Freeze X and Y at 01. Decide what the lamp should do as Z changes from zero to one. Treat that two-row answer as one data source.

### Solution

With XY = 00, zero votes are already high. The lamp should copy Z. For 01 and 10 there is one high vote, so a low Z lights the lamp and a high Z turns it off. Both positions need NOT Z. With 11 the two high votes contribute an even count, so the lamp copies Z again.

Connect A to Z, B and C to the output of one shared inverter, and D to Z. The four cases each cover both possible Z values, proving the behavior on all eight input combinations. Only one extra inverter is required.
