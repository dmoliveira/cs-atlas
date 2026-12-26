# Why does one instrument report 513 while another reports 258?

A pair of loggers sends the same two bytes, 01 followed by 02 in hexadecimal. One diagnostic screen prints 513. Another prints 258. Neither has dropped a byte or reversed the bits within a byte. The disagreement is over which position has the larger weight. How can a file specify the intended interpretation independently of the computer reading it?

## Treat bytes as digits in base 256

An unsigned two-byte integer has a low byte worth individual units and a high byte worth groups of 256. Call them L and H. Its mathematical value is 256 × H + L, with both digits from zero through 255. Dividing the value by 256 gives the high byte as quotient and the low byte as remainder.

A **little-endian** layout places the least significant byte at the smallest address. In a **big-endian** layout the most significant byte comes first. These rules describe the placement of the digits in memory or in the stream. Once you have identified H and L, the value formula is identical.

~~~text
Increasing address       100   101
Stored bytes              01    02
Little-endian role         L     H
Big-endian role            H     L
~~~

The first reading is 2 × 256 + 1 = 513. The second is 1 × 256 + 2 = 258. One byte alone has no byte-order ambiguity. A field containing two identical bytes also hides the disagreement, so avoid relying on all-zero data to test a decoder.

## Make the choice explicit at the boundary

A binary file can mix field widths. Read a type byte first, then decode the following two-byte count according to its stated order. Avoid reversing an entire packet to fix one field. That would also move unrelated data and reverse the sequence of fields.

~~~js
const packet = Uint8Array.of(9, 1, 2, 65)
const view = new DataView(packet.buffer, packet.byteOffset, packet.byteLength)
const kind = view.getUint8(0)
const countLE = view.getUint16(1, true)
const countBE = view.getUint16(1, false)
const labelByte = view.getUint8(3)
~~~

~~~try
// Swap the two middle bytes. Which counts exchange places? Check that the surrounding fields stay unchanged.
console.log({ kind, countLE, countBE, labelByte })
~~~

Here the second argument to the two-byte reads explicitly chooses whether to use little-endian order. The first and last bytes remain 9 and 65. Both interpretations of the count read positions one and two.

For larger values, each step toward greater significance multiplies the positional weight by 256. A useful manual decoding technique is to visit the most significant digit first, repeatedly multiply the accumulated value by 256 and add the next digit. For a little-endian field, visit its stored bytes from last to first for this arithmetic.

## Decode a four-byte sample count

A little-endian field contains bytes 34 12 01 00 in hexadecimal, from low address to high. The decimal digits stored are 52, 18, 1 and 0. Follow the repeated multiplication method from the high end.

| Offset read | Hex byte | Arithmetic | Accumulator |
| --- | --- | --- | --- |
| 3 | 00 | 0 × 256 + 0 | 0 |
| 2 | 01 | 0 × 256 + 1 | 1 |
| 1 | 12 | 1 × 256 + 18 | 274 |
| 0 | 34 | 274 × 256 + 52 | 70196 |

Check using positional weights directly. One group of 65536 plus eighteen groups of 256 plus 52 gives 70196. In the usual most-significant-first hexadecimal notation the number is 0x00011234. The written numeral and the byte sequence on disk serve different purposes.

## A round trip that proves too little

The file specification requires a big-endian count. A team writes a little-endian encoder and a little-endian decoder.

1. Encoding 258 with the team’s writer produces bytes 02 01.
2. Reading those bytes back with the team’s reader returns 258.
3. The successful round trip proves compatibility with the file specification.

### Feedback

1. The value is one group of 256 and two units. A little-endian writer emits the two first.
2. A matching little-endian reader reconstructs the original number. This tests agreement within the pair.
3. **First error.** Both implementations can share the same wrong convention. Compare the emitted bytes to an independent example from the format. Big-endian 258 must appear as 01 02.

## Design a test packet that exposes three mistakes

A record is one type byte, a big-endian unsigned two-byte length and a little-endian unsigned two-byte sequence number. Use type 7, length 300 and sequence 1025. Write the five bytes in hexadecimal. Calculate the wrong numbers a reader gets if it treats both fields as little-endian, then both as big-endian. How would you also catch a decoder that starts the length one byte too early?

### Hint

Divide each number by 256 separately. Put the high or low digit first according to that field’s own rule. Keep the type in its original position.

### Solution

The length is 1 × 256 + 44, giving big-endian 01 2C. The sequence is 4 × 256 + 1, giving little-endian 01 04. The complete record is 07 01 2C 01 04.

A little-endian-only reader reports length 44 × 256 + 1 = 11265 and sequence 1025. A big-endian-only reader reports length 300 and sequence 260. Starting the big-endian length at offset zero yields 07 01, equal to 1793. Check all three decoded fields against the independently chosen values, and check the encoded bytes separately.
