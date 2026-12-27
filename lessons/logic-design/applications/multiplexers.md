# Let one display show four useful signals

A four-bit adding machine has five output lamps. During testing, you also want to read operand A, operand B and the carry pattern. Adding a separate row of lamps for each would make the controls crowded. A selector can route one word to the display.

Use two control bits, high and low. The low bit selects one member of each pair of inputs. The high bit selects the pair. With four inputs numbered from zero, the requested input is 2 × high + low.

~~~text
High    Low    Source
  0      0     Operand A
  0      1     Operand B
  1      0     Sum
  1      1     Carry pattern
~~~

Each operand occupies four bits, so put a zero in its leading position to make a five-bit display word. Use five positions for the sum. Give the carry pattern a documented order. In this design the leading lamp is unused and the remaining four show the carries out of the four columns, most significant first.

Consider A = 0111 and B = 0001. The sum is 01000. The carries from right to left are 1, 1, 1 and 0. The display should show 00111, 00001, 01000 and 00111 under the four selections. The matching first and last values are a coincidence. They describe entirely different signals.

A two-input selector chooses one bit. A five-bit selector repeats that logic for five wires while sharing a control bit. Two first-stage selectors and a final selector make a four-input selector for each position.

### Predict

A and B are 0011 and 0010. Enter the decimal values shown for control settings 01, 10 and 00 in that order.

### Hint

Decode the control bits as an index. The sum uses the full width of the display.

### Answer

**2, 5, 3**. The settings choose B, the sum and then A. Their five-bit words are 00010, 00101 and 00011.

## Prove the selected word reaches every lamp

Write the output of a two-input selector as `choose(s, x, y)`. With s low, the output is x. With s high, it is y. The four-input design can now be written as three calls.

~~~text
lower   = choose(low, A, B)
upper   = choose(low, Sum, Carry)
display = choose(high, lower, upper)
~~~

The same equation applies to each wire independently. With high = 1, the final selector chooses the upper word. Low then distinguishes Sum from Carry. The two unused input words cannot influence the output because their pair was discarded.

A common wiring error exchanges the high and low controls. The settings 00 and 11 still work, while 01 and 10 trade places. To expose that fault choose operands for which B and Sum differ. Setting A to zero would make them equal and hide the error.

Another fault would wire one output position to a different selector. Test with a distinctive pattern in every source, then flip one source bit at a time. When that source is selected, exactly one lamp should change. Under other selections the display should remain unchanged.

This is a useful form of **independence** testing. Keep the control bits fixed and vary a source that should be irrelevant. An unexpected output change gives a small counterexample to the circuit specification.

### Predict

A technician sets A to zero and B to nine. Can the observations at 01 and 10 alone distinguish the correct circuit from a circuit with reversed select wires?

### Hint

Compare the numeric value of B with the sum produced by the two operands.

### Answer

**no**. B and the sum both have value nine. Swapping the two control wires exchanges identical displayed words. A nonzero A would give a better test.

## Model the selector tree

Implement `display(words, high, low)` for four five-bit numeric words represented by integers from 0 through 31. Use the two control bits to select one word. Return its value without modifying the input.

### Starter

~~~js
function display(words, high, low) {
  return words[high + 2 * low]
}
~~~

### Test cases

~~~json
[
  [[[1,2,3,4],0,0],1],
  [[[1,2,3,4],0,1],2],
  [[[1,2,3,4],1,0],3],
  [[[1,2,3,4],1,1],4],
  [[[15,1,16,15],1,0],16]
]
~~~

### Hint

Select each pair with low first, then choose between those intermediate words with high.

### Solution

~~~js
function display(words, high, low) {
  const lower = low ? words[1] : words[0]
  const upper = low ? words[3] : words[2]
  return high ? upper : lower
}
~~~

The ternary expression models a two-way choice on an entire word. The two intermediate words each have the selected offset inside their pair. The final stage picks which pair reaches the display.

For four sources, five positions require fifteen one-bit selectors. There are two stages along a path to any lamp. When you expand to eight sources, sketch how many selectors you need and how many stages a signal must traverse.

## Read the selector by changing one control bit

The display selector receives four five-bit values. Use the words [9, 7, 16, 15], representing the two operands, their sum and a carry pattern. Adding 1001 to 0111 produces a carry from each of the four columns, so the carry pattern is 01111. Each setting selects an index using twice the high control plus the low control.

A technician wants to test each wire with only one switch movement at a time. The sequence 00, 01, 11, 10 visits every setting. Only one bit changes between consecutive settings, so each observed change can be linked to a single switch.

Record the sequence of selected words. Then consider a wiring mistake that exchanges the two controls. The settings where both controls agree would remain unchanged. At the other settings the selected word would come from a different input.

The values are deliberately distinct. Duplicate values would make some selector errors invisible to this test.

### Inputs

~~~json
[
  ["Both controls low",[[9,7,16,15],0,0]],
  ["Raise low control",[[9,7,16,15],0,1]],
  ["Raise high control",[[9,7,16,15],1,1]],
  ["Lower low control",[[9,7,16,15],1,0]]
]
~~~

### Predict

Enter the values shown by a circuit with the two controls exchanged at settings 01 and 10, in that order.

### Hint

The physical setting 01 would reach the selector as 10. The physical setting 10 would reach it as 01.

### Answer

**16, 7**. The wiring error swaps the second operand and the sum at these settings. The display is still correct at 00 and 11.

### Observations

~~~json
[
  [9,"Index zero selects the first operand."],
  [7,"Index one selects the second operand."],
  [15,"Index three selects the carry pattern."],
  [16,"Index two selects the sum."]
]
~~~

### Transfer

Assume the only possible faults are correctly connected controls or exchanged controls. With these words, what is the smallest number of settings needed to distinguish the two cases? What changes if the second and third words become equal?

### Worked solution

One observation at 01 suffices because the two candidate circuits predict seven and sixteen. If the second and third words are equal, every setting produces the same value in both circuits. You must first choose a different input word set.
