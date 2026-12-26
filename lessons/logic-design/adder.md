# Where does the extra bit in an addition go?

Two wheels count arrivals at the east and west doors of a gallery. Each reports a four-bit unsigned count. A builder connects the matching positions to four independent XOR gates. The display seems fine when the counts are 8 and 3. When both doors report 1 the display says zero. How can a pair of ones disappear?

## Separate the local digit from its contribution next door

At the rightmost position the possible totals are zero, one and two. The first two fit in one bit. The value two needs the pattern 10. Its low bit is zero and the position immediately to the left is worth two. Pass the extra one to that position as a **carry**.

A half adder takes A and B and produces S = A XOR B and C = A AND B. Check its contract using ordinary arithmetic. For any pair of input bits, A + B = S + 2C. This equality explains why we use two output wires and gives us a way to test the circuit without inspecting the gates.

At any later position there is a third input, the carry from the right. The largest local total becomes three, written 11. The output still fits in two bits. A **full adder** must satisfy the following rule at every position.

~~~text
A + B + carryIn = sumBit + 2 × carryOut
~~~

The low bit records whether the local total is odd. The carry records whether at least two of the three inputs are high.

## Combine two half adders

Use a first half adder on A and B. Call its low bit P and its carry G. Add the incoming carry to P with a second half adder. Its low output is the final sum bit. Its carry H and the earlier G can be combined with OR.

~~~js
function column(a, b, incoming) {
  const p = a ^ b
  const g = a & b
  const h = p & incoming
  return { bit: p ^ incoming, carry: g | h }
}
~~~

~~~try
// Find two different inputs that produce a carry and a zero bit. Check that the bit plus twice the carry equals the input sum.
console.log(column(0, 1, 1))
console.log(column(1, 1, 1))
~~~

The function expects numbers 0 or 1. These operators act on individual bits. If G is one, A and B are both one, so P must be zero. In that case H cannot also be one. The two possible carry sources are mutually exclusive.

Connect the carry outputs to the next column on the left. The result is called a ripple-carry adder. Adding 1 to a long string of ones makes the decision travel through every position. More columns increase the longest chain that must settle before the result can be sampled reliably.

## Add the gallery counts on paper

The east door reads 1011 and the west door reads 0111. Begin with a zero carry at the position worth one. Write each new result bit to the left of those already collected.

| Weight | Inputs plus carry | Local total | Bit | Carry out |
| --- | --- | --- | --- | --- |
| 1 | 1 + 1 + 0 | 2 | 0 | 1 |
| 2 | 1 + 1 + 1 | 3 | 1 | 1 |
| 4 | 0 + 1 + 1 | 2 | 0 | 1 |
| 8 | 1 + 0 + 1 | 2 | 0 | 1 |
| 16 | Final carry | 1 | 1 | 0 |

Read the result from the bottom upward, 10010. Converting independently gives 11 + 7 = 18. A display with only four positions would show 0010, the remainder after subtracting 16. Give the gallery a fifth position or light an overflow indicator when the full count cannot be shown.

## The carry that vanished

A student analyzes a column with A = 1, B = 1 and incoming carry 1.

1. The first half adder gives low bit 0 and carry 1.
2. The second gives low bit 1 and carry 0, so the column carry is 0.
3. The two output wires together represent a local total of 1.

### Feedback

1. Adding the first two ones produces binary 10. The first carry has already been generated.
2. **First error.** The second half adder is described correctly, but its carry is only one source. Combine it with the first carry using OR to get 1.
3. Three input ones must contribute three units at this weight. The correct output pair is 11, giving 1 + 2 × 1 = 3.

## Accumulate a third door count

The gallery adds a third four-bit counter. Determine the smallest width that can hold every possible total. Design the addition in two stages, specifying the width of each intermediate result. Test your design on 1111, 1111 and 0011. What value would the final display give if the first stage silently dropped its carry?

### Hint

Find the maximum possible sum before choosing widths. Give the shorter input leading zeros when it meets a wider intermediate value.

### Solution

Each counter reaches 15. Three can reach 45, which exceeds the five-bit maximum of 31 and fits in six bits. Add the first pair as four-bit numbers and keep the carry to form a five-bit result. Extend the third input to five bits and keep the second adder’s final carry as bit six.

The first pair produces 11110, or 30. Adding 00011 gives 100001, or 33. Discarding the first carry would leave 1110, worth 14. The later addition would produce 17, exactly 16 short. A wider final display cannot recover information already lost in the middle.
