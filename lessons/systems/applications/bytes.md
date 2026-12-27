# Where does the next text record begin?

A file stores a length followed by text. The length occupies two bytes and counts the UTF-8 payload bytes. The next record begins immediately after the payload. There is no trailing zero or newline.

Consider the text Aé. The letter A uses the single byte 65. The precomposed é uses two bytes, 195 and 169. The payload occupies three bytes, even though the string contains two Unicode code points. With little-endian length, the full record is [3, 0, 65, 195, 169].

A decoder that treats length as a count of visible characters might read three characters and consume part of the next record. A decoder that writes the count of characters in the header would instead cut the payload short. In this example a header of two would retain 65 and 195. The final byte of the encoded é would be missing.

A useful table separates these units.

~~~text
Text       Code points     UTF-8 bytes   Record bytes
A                 1              1             3
Aé                2              3             5
e + accent        2              3             5
🌱                1              4             6
~~~

The combining accent in the third row is U+0301, which occupies two bytes after an ASCII e. It can look like a precomposed é on screen. The two spellings have different byte sequences, so equality of rendered text does not guarantee equality of encoded records.

### Predict

The file contains Aé followed immediately by a record containing the single code point 🌱. Enter the starting offset of the second header and the total number of bytes, assuming the first header starts at zero.

### Hint

Count the two-byte header once for each record. The two payload lengths are three and four.

### Answer

**5, 11**. The first record takes five bytes. The second begins at offset five and occupies six more bytes, ending just before offset eleven.

## Derive a UTF-8 length from a code point

The Unicode code point determines the number of UTF-8 bytes. A code point up to U+007F fits in one byte. Values through U+07FF need at most two, values through U+FFFF need at most three, and higher scalar values need four.

The boundary comes from how many payload bits remain after identifying each byte’s role. An ASCII byte reserves its top bit and carries seven bits. A two-byte sequence has five payload bits in the first byte and six in its continuation, giving eleven bits. The largest eleven-bit value is 2047, or hexadecimal 07FF.

The larger formats carry sixteen and twenty-one payload bits. Unicode stops at U+10FFFF and excludes the surrogate range U+D800 through U+DFFF from its scalar values. A valid text encoder uses the shortest applicable sequence and rejects or replaces malformed input according to its policy.

In JavaScript a string’s length counts UTF-16 code units. A supplementary code point may occupy two such units. Iterating with `for...of` gives full code points for well-formed strings. This makes it possible to count the bytes without first building a byte array.

### Predict

A string contains the code points U+007F, U+0080, U+0800 and U+10000. How many UTF-8 bytes are required for the payload?

### Hint

Each value is at the end of one range or the beginning of the next. Add the four encoding lengths.

### Answer

**10**. The code points use one, two, three and four bytes. Their total is ten bytes before the header.

## Calculate a record’s UTF-8 payload length

Implement `utf8Size(text)` for a well-formed string. Return the number of UTF-8 payload bytes, excluding the header. Use code points so the calculation works inside the isolated JavaScript runner.

### Starter

~~~js
function utf8Size(text) {
  return text.length
}
~~~

### Test cases

~~~json
[
  [[""],0],
  [["Aé"],3],
  [["é"],3],
  [["水"],3],
  [["🌱"],4],
  [["Aé水🌱"],10]
]
~~~

### Hint

Iterate over the string with `for...of`. Use `symbol.codePointAt(0)` for each symbol and compare with the three upper boundaries.

### Solution

~~~js
function utf8Size(text) {
  let bytes = 0
  for (const symbol of text) {
    const code = symbol.codePointAt(0)
    if (code <= 0x7f) bytes++
    else if (code <= 0x7ff) bytes += 2
    else if (code <= 0xffff) bytes += 3
    else bytes += 4
  }
  return bytes
}
~~~

The four branches partition valid scalar values by their encoded lengths. The loop needs constant extra space and visits each code point once. For a real writer, encode the string once and use the length of the resulting byte array as the header value. An independent count like this one helps test the writer.

Check the length against the largest representable two-byte value before writing it. A payload of 65,536 bytes cannot be represented by an unsigned two-byte length.
