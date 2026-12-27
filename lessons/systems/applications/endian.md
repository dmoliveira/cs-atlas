# How can a plausible length hide a byte-order error?

A record starts with the bytes [2, 1]. The format specifies an unsigned two-byte length in little-endian order. Read the first byte as the number of single units and the second as the number of groups of 256. The payload length is 2 + 256 = 258 bytes.

If an implementation reverses those roles, it obtains 2 × 256 + 1 = 513. Both results are plausible lengths. The error can survive a test that checks only whether the field lies inside the allowed range.

The right test uses a small independently specified byte sequence. A header [1, 0] must describe a single byte. A header [0, 1] must describe 256 bytes. The equal-byte pattern [1, 1] would produce 257 under either order, so it cannot reveal a reversal.

Little-endian order also determines the boundary of the next record. If the current header begins at offset 40 and its bytes are [2, 1], add two header bytes and 258 payload bytes to get offset 300. The mistaken interpretation would jump to 555.

A decoder should compare the declared length with the bytes remaining before advancing. If the entire file has only 300 bytes, a calculation of 555 indicates a truncated record or a bad interpretation. The available length alone cannot distinguish these causes.

### Predict

A record begins at offset 10 with the header [4, 2]. Enter the payload length and the next record’s starting offset.

### Hint

The high byte contributes two groups of 256. Include both bytes of the header when advancing the cursor.

### Answer

**516, 528**. The length is 4 + 2 × 256 = 516. The next header would begin at 10 + 2 + 516 = 528.

## Separate the length field from the contents

A sequence of records can include a zero-length string. The corresponding header [0, 0] announces an empty payload. The next header begins two bytes later. A routine that treats zero as an end marker would silently stop reading valid later records.

A single leftover byte at the end of a file is different. It cannot supply a complete header. A header with a length greater than the remaining payload is another form of truncation. Report the offset of the incomplete record so a caller can retain all earlier results.

Consider the stream [0, 0, 1, 0, 65, 3, 0, 66]. The first record is empty. The second contains A. The third requests three bytes, but only one remains. The first incomplete record begins at index five.

The reference point for error reporting matters. If the caller wants to resume when more bytes arrive, it needs to retain the header as well as the partial payload. Returning a cursor after the header would require storing the length in another field.

### Predict

The byte stream is [1, 0, 65, 0, 0, 2, 0, 66, 67]. How many complete records does it contain, and what offset comes just after the last one?

### Hint

Advance by two plus the declared length each time. A zero-length record is still complete.

### Answer

**3, 9**. The record lengths are one, zero and two. Their sizes including headers are three, two and four, so the final cursor is nine.

## Advance one complete record at a time

Write `nextOffset(bytes, start)` for an array of unsigned bytes and a nonnegative starting offset. Read the two-byte little-endian length at that offset. Return the offset just past the record, or `null` if a header or payload is incomplete. The function checks boundaries only.

### Starter

~~~js
function nextOffset(bytes, start) {
  if (start + 2 > bytes.length) return null
  const size = bytes[start] * 256 + bytes[start + 1]
  return start + 2 + size
}
~~~

### Test cases

~~~json
[
  [[[1,0,65],0],3],
  [[[0,0,1,0,65],0],2],
  [[[0,0,1,0,65],2],5],
  [[[3,0,65],0],null],
  [[[0],0],null],
  [[[0,1,65],0],null]
]
~~~

### Hint

Read the low byte first. Check the entire record against the available size before returning a new cursor.

### Solution

~~~js
function nextOffset(bytes, start) {
  if (start + 2 > bytes.length) return null
  const size = bytes[start] + 256 * bytes[start + 1]
  const end = start + 2 + size
  return end <= bytes.length ? end : null
}
~~~

The header is inspected only after proving that two bytes are available. A successful call advances by at least two, including when the payload is empty. This ensures a scanning loop can make progress on every complete record.

For a systems implementation with fixed-width arithmetic, compare the declared length with the number of available payload bytes before adding it to a large cursor. That avoids relying on an addition that might overflow.

## Separate a zero-length record from a truncated header

A reader receives the bytes [2, 0, 65, 66, 0, 0, 1, 0, 67]. Records start with a two-byte little-endian length. The first length is two and the payload is A followed by B.

An empty payload is legal. The reader still consumes the two header bytes, advancing to the following record. This matters for a loop that repeatedly assigns the returned offset to its cursor.

The four trials start at different positions in the same byte sequence. The final one starts at the very last byte. The function checks only that a complete header and its declared payload fit. It cannot establish that a supplied offset is a genuine record boundary.

Follow the returned offsets from the beginning. Stop when the cursor reaches the end of the stream. A null result before that point would indicate an incomplete record.

### Inputs

~~~json
[
  ["First header",[[2,0,65,66,0,0,1,0,67],0]],
  ["Empty record",[[2,0,65,66,0,0,1,0,67],4]],
  ["Last record",[[2,0,65,66,0,0,1,0,67],6]],
  ["Only one byte left",[[2,0,65,66,0,0,1,0,67],8]]
]
~~~

### Predict

How many complete records can be read by following valid offsets from the beginning?

### Hint

Begin at zero and use each successful return as the next starting offset until you reach nine.

### Answer

**3**. The chain of record boundaries is 0, 4, 6 and 9. The empty record is the second of the three.

### Observations

~~~json
[
  [4,"The two-byte header and two-byte payload occupy positions zero through three."],
  [6,"The zero length still consumes a full header."],
  [9,"One payload byte follows the header. The returned offset is the end of the stream."],
  [null,"The starting point lacks a second header byte."]
]
~~~

### Transfer

If a reader accidentally starts at position three instead of four, what length does it decode? Why can a bounds check sometimes fail to detect a wrong starting position?

### Worked solution

The bytes at three and four are 66 and zero, giving a length of 66. The resulting end would be 71, beyond the buffer, so this case fails. A misplaced offset could also encounter a small apparent length and produce a plausible end. To establish valid boundaries, retain the offset from the preceding successful parse.
