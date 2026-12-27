# Can the processor distinguish a carry from signed overflow?

An eight-bit accumulator adds two readings. The hardware keeps the low eight bits of the result. A separate carry flag records whether the sum of the unsigned operands reached 256. The software interprets each operand as a signed two’s complement integer.

For a stored pattern u from 0 to 255, use u directly below 128. At or above 128 subtract 256. The pattern 250 therefore represents −6. An eight-bit addition of 250 and 10 produces 260 before truncation. The stored output is 4 and the carry flag is one.

As signed arithmetic, the same operation is −6 + 10 = 4. That fits in the range −128 through 127. There is a carry but no signed overflow.

Now add 100 and 40. The unsigned sum is 140, so there is no carry. Interpreting the result as signed gives −116. Two positive inputs have produced a negative result because the mathematical sum exceeded the signed range. The signed overflow flag must be set.

~~~text
Stored inputs    Stored sum    Signed sum    Carry    Overflow
250, 10               4             4          1         0
100, 40             140          -116          0         1
255, 255            254            -2          1         0
128, 128              0             0          1         1
~~~

A carry and an overflow answer different questions. One describes the unsigned range and the other the signed interpretation. The same addition circuit can serve both kinds of arithmetic.

### Predict

Add the stored patterns 127 and 1. Enter the signed result, the carry flag and the signed overflow flag, using 0 and 1 for flags.

### Hint

Find the stored result first. Then compare its sign with the signs of the operands.

### Answer

**-128, 0, 1**. The unsigned result 128 fits in eight bits. It represents −128. Adding two positive signed numbers cannot produce a negative mathematical result, so the sign change signals overflow.

## Derive an overflow check from sign bits

Let the high bit of each operand indicate whether its signed value is negative. With two nonnegative operands the true sum is at least zero. It can overflow only by exceeding 127, in which case the stored result has its high bit set.

With two negative operands the sum is negative. If the true sum drops below −128, wrapping upward by 256 gives a result with a clear high bit. A change from negative operands to a nonnegative stored result signals this second kind of overflow.

With opposite signs the sum lies between the two operands, so it cannot exceed either end of the signed range. We can therefore test for overflow by asking whether the inputs have the same sign and the result has a different one.

Consider the pattern 128 by itself. It is the most negative signed value. Negating it mathematically gives 128, which cannot be represented as a positive signed byte. The wrapped result is the same pattern, 128. This boundary case matters for code that tries to take the absolute value of every byte.

### Predict

The machine adds stored patterns 200 and 180. Enter the signed result and the two flags, carry first.

### Hint

Interpret the inputs as −56 and −76. Compare their mathematical sum with the signed minimum.

### Answer

**124, 1, 1**. The unsigned sum is 380 and wraps to 124. The signed sum should be −132, below −128. The result is positive and both flags are set.

## Return the signed result and both flags

Write `addByte(a, b)` for two stored byte patterns from 0 through 255. Return [signed result, carry, overflow] with numeric flags. Ignore any previous flags.

### Starter

~~~js
function addByte(a, b) {
  const sum = a + b
  const byte = sum % 256
  const carry = Number(sum >= 256)
  return [byte, carry, carry]
}
~~~

### Test cases

~~~json
[
  [[250,10],[4,1,0]],
  [[100,40],[-116,0,1]],
  [[255,255],[-2,1,0]],
  [[128,128],[0,1,1]],
  [[127,1],[-128,0,1]],
  [[0,0],[0,0,0]]
]
~~~

### Hint

Compute the unsigned carry directly. Use a separate test for equal operand signs and a different result sign.

### Solution

~~~js
function addByte(a, b) {
  const sum = a + b
  const byte = sum % 256
  const negative = byte >= 128
  const overflow = (a >= 128) === (b >= 128) && negative !== (a >= 128)
  return [negative ? byte - 256 : byte, Number(sum >= 256), Number(overflow)]
}
~~~

The high bit is set precisely for a stored value of at least 128. The Boolean comparisons implement the sign argument above. The output is converted into a signed value only after the low byte is determined.

An independent test can interpret both inputs as signed numbers, add them mathematically and compare the result with the allowed range. Check all 65,536 pairs if you want exhaustive coverage of this small instruction.

## Find all four combinations of the two addition flags

The same byte can represent an unsigned integer or a signed two’s complement integer. The processor sets a carry flag for an unsigned sum of at least 256. It sets a signed overflow flag when the mathematical sum lies outside −128 through 127.

A student assumes that if the carry flag is set, the signed result must also be wrong. Choose pairs that test this implication in both directions.

For each pair, first add the stored patterns as unsigned numbers. Then decode both operands as signed numbers and add again. Compare the exact signed result with the signed range before you inspect the stored result byte.

The output gives the signed interpretation of that byte followed by carry and overflow. A wrapped value may still be meaningful for one interpretation.

### Inputs

~~~json
[
  ["Small positives",[60,50]],
  ["Positive overflow",[120,20]],
  ["Mixed signs",[240,32]],
  ["Negative overflow",[150,170]]
]
~~~

### Predict

In how many trials do the two flags disagree?

### Hint

Compare the last two components of each result. A mixed-sign sum can have carry without signed overflow.

### Answer

**2**. The positive overflow sets only overflow. The mixed-sign example sets only carry. The other two trials have matching flags.

### Observations

~~~json
[
  [[110,0,0],"The exact sum fits both ranges."],
  [[-116,0,1],"The unsigned sum is 140. The positive signed sum exceeds 127."],
  [[16,1,0],"The signed sum is −16 + 32 = 16, even though 240 + 32 exceeds 255."],
  [[64,1,1],"The signed sum is −106 − 86 = −192. The stored byte wraps to 64."]
]
~~~

### Transfer

Construct a pair of stored byte patterns that yields zero with both flags set. Explain why the same result byte can also appear with neither flag set.

### Worked solution

Adding 128 and 128 gives an unsigned total of 256, so the stored result is zero and carry is set. Both operands represent −128. Their signed sum is −256, outside the range, so overflow is set too. Adding zero to zero gives the same stored result with both flags clear.
