# How can the same eight lamps mean 250 or minus six?

A temperature recorder exports the byte 11111010. A display shows 250 degrees, but the laboratory thermometer reads six degrees below zero. The wiring passes every individual bit correctly. The disagreement comes from the mathematical rule used to interpret the byte. How can an ordinary binary adder work under both rules?

## Replace one place value

For an unsigned byte the eight place values are 128, 64, 32, 16, 8, 4, 2 and 1. In **two’s complement**, the leftmost weight changes from positive 128 to negative 128. The seven lower positions still contribute between zero and 127. A leading zero therefore represents 0 through 127. A leading one represents −128 through −1.

For 11111010 the lower positions contribute 64 + 32 + 16 + 8 + 2 = 122. Using the negative weight gives −128 + 122 = −6. Using the positive weight gives 128 + 122 = 250. The two readings differ by 256, exactly the number of patterns in one byte.

For a general width w, let U be the unsigned value. If the leading bit is set, subtract 2ʷ to obtain the signed value. This reuse of patterns explains the asymmetric range. There is one zero, and the remaining odd number of patterns cannot split evenly into positive and negative values.

~~~js
function signedByte(unsigned) {
  if (!Number.isInteger(unsigned) || unsigned < 0 || unsigned > 255) {
    throw new RangeError('Expected one byte')
  }
  return unsigned < 128 ? unsigned : unsigned - 256
}
~~~

~~~try
// Find the greatest positive result. Which pair of consecutive byte patterns causes the largest jump in the signed reading?
console.log([0, 126, 127, 128, 129, 255].map(signedByte))
~~~

## Derive negation and recognize overflow

Flipping every bit of a byte with unsigned value x produces 255 − x. Add one and you obtain 256 − x. Adding this pattern to x gives 256, whose low eight bits are zero. This is why invert-and-add-one produces an additive inverse when arithmetic keeps a fixed number of low bits.

Try 6. Its pattern is 00000110. Invert to 11111001 and add one to reach the recorded 11111010. Now try the exceptional value −128. Its pattern 10000000 maps back to itself, because positive 128 is outside the signed byte range. A mathematically valid operation can have an unrepresentable result.

A signed sum overflows when two nonnegative inputs yield a negative decoded result or two negative inputs yield a nonnegative result. Opposite signs cannot push the sum outside the original signed range. The carry out of the highest position answers a separate question about the unsigned sum. Keep these indicators distinct.

## Interpret a four-bit adder two ways

The signed range here is −8 through 7. Add the patterns as unsigned bit strings, retaining only the low four bits for the stored result. Then ask whether the true signed sum fits.

| Inputs | Stored bits | Carry | Signed arithmetic | Signed overflow |
| --- | --- | --- | --- | --- |
| 0011 + 0010 | 0101 | 0 | 3 + 2 = 5 | No |
| 0111 + 0001 | 1000 | 0 | 7 + 1 = 8 | Yes |
| 1111 + 0001 | 0000 | 1 | −1 + 1 = 0 | No |
| 1011 + 1100 | 0111 | 1 | −5 − 4 = −9 | Yes |

The four rows cover every pairing of carry and signed overflow. In the last row the stored pattern decodes to positive seven, sixteen greater than the exact result. Adding or subtracting a multiple of sixteen preserves the low four bits, which is precisely the behavior of this adder.

## A larger register changes the temperature

A student wants to preserve the signed value of four-bit 1101 when copying it into an eight-bit register.

1. The high positions added during widening always get zeros.
2. Using that extension gives 00001101.
3. The eight-bit signed value is still −3.

### Feedback

1. **First error.** That rule preserves an unsigned value. In two’s complement an added leading position must repeat the sign bit. Here the sign bit is 1.
2. That is the result of the proposed operation. Its leading bit is zero, so check whether a negative value could have survived.
3. 00001101 means 13. Correct extension gives 11111101. Its signed value is −128 + 64 + 32 + 16 + 8 + 4 + 1 = −3.

## Choose a width for an exact total

Two instruments each report signed eight-bit readings. Their current patterns are 10110000 and 11000000. Find the exact sum, the low eight bits of the sum and their signed interpretation. Determine the smallest two’s complement width that can represent every possible sum of two such readings. Show the current addition at that width.

### Hint

Find the extreme sums using the smallest and largest legal readings. Extend each original input before adding if you want to retain the exact signed answer.

### Solution

The readings decode as 176 − 256 = −80 and 192 − 256 = −64. Their sum is −144. Keeping eight bits gives 01110000, worth positive 112, so signed overflow has occurred.

The full range of possible sums is −256 through 254. A nine-bit signed value covers −256 through 255. Eight bits fail at both extremes, so nine is minimal. Sign extension gives 110110000 and 111000000. Adding and keeping nine bits yields 101110000. Its signed weights give −256 + 64 + 32 + 16 = −144. The carry beyond nine bits can be discarded here because the exact signed sum fits.
