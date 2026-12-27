# Why does a compact record grow in memory?

A decoder stores a record descriptor in memory. It contains a one-byte status, a two-byte length and a four-byte offset. The payload is kept elsewhere. On disk these seven bytes can be consecutive. In memory the processor requires each field to begin at a multiple of its width.

Begin at offset zero. Status fits at zero and the next free offset is one. Length needs an even address, so skip one byte and store it at offsets two and three. The four-byte offset begins at four and occupies positions four through seven.

~~~text
Byte number      0     1     2     3     4     5     6     7
Contents         S     gap   L     L     O     O     O     O
~~~

The descriptor occupies eight bytes. A second descriptor can begin immediately at eight because all its fields will remain aligned.

Try the order status, offset, length. The offset now needs three bytes of padding before it. The length ends just before byte ten. To keep the next descriptor’s offset field aligned, round the stride up to twelve. The same seven bytes of useful information can cost either eight or twelve bytes.

In this model, the memory layout is an implementation choice. A file format should define its own byte order and offsets independently. A compact file reader should decode the fields into memory rather than assuming that the two layouts agree.

### Predict

For 200 descriptors, how many bytes does the eight-byte arrangement save compared with the twelve-byte arrangement?

### Hint

Find the difference in stride and multiply by the number of records.

### Answer

**800**. Each descriptor saves four bytes. The arrays would occupy 1600 and 2400 bytes respectively.

## Round up without adding an unnecessary gap

To place a field aligned to a bytes, divide the current offset by a and examine the remainder. A remainder of zero means the position is already valid. Otherwise advance by a minus the remainder.

For offset 6 and alignment 4, the remainder is two. Advance two to reach eight. At offset 8 the remainder is zero and the required advance is zero. The expression `a - offset % a` alone would incorrectly add an entire block to an already aligned address.

One compact alternative is `Math.ceil(offset / a) * a`. It selects the smallest multiple of a that is at least the current position. It also works when the current position is zero.

The same operation applies after placing the last field. The record stride must be a multiple of the largest required alignment. Here the allowed alignments are powers of two, so the largest is also a multiple of all the smaller ones.

### Predict

Place fields of widths 4, 1, 2 and 1 in that order. Under these rules, enter their four starting offsets followed by the padded stride.

### Hint

The first field begins at zero. Align the two-byte field after the one-byte field and round the final size to a multiple of four.

### Answer

**0, 4, 6, 8, 12**. The fields finish at exclusive offsets 4, 5, 8 and 9. Three final padding bytes bring the stride to twelve.

## Calculate field offsets and array stride

Implement `layout(widths)` for fields of width 1, 2, 4 or 8, each aligned to its own width. Return an array of field offsets followed by the final stride. The empty record has stride zero.

### Starter

~~~js
function layout(widths) {
  const result = []
  let offset = 0
  for (const width of widths) {
    result.push(offset)
    offset += width
  }
  return [...result, offset]
}
~~~

### Test cases

~~~json
[
  [[[]],[0]],
  [[[1,2,4]],[0,2,4,8]],
  [[[1,4,2]],[0,4,8,12]],
  [[[4,1,2,1]],[0,4,6,8,12]],
  [[[8,1]],[0,8,16]]
]
~~~

### Hint

Round up before placing each field and once more at the end using the largest width.

### Solution

~~~js
function layout(widths) {
  const result = []
  let offset = 0, alignment = 1
  for (const width of widths) {
    alignment = Math.max(alignment, width)
    offset = Math.ceil(offset / width) * width
    result.push(offset)
    offset += width
  }
  return [...result, Math.ceil(offset / alignment) * alignment]
}
~~~

After each iteration the offset marks the first unused byte. The next aligned start is at or beyond that point, so fields cannot overlap. The final rounding makes the next record a legal starting point.

Verify the offsets by testing whether each is divisible by its own width. Then add one stride to every offset and repeat the test. This checks the property that matters for arrays of records.
