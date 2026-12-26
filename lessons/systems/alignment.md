# How can nine bytes of data take sixteen bytes of space?

A team stores a million instrument records. Each has a one-byte category, a four-byte timestamp and a four-byte measurement. The team budgets nine megabytes, then notices that even a simple in-memory arrangement can take more. Another proposed layout places one byte between two larger fields. How do you predict the footprint before committing to a design?

## Place every field at an allowed offset

An **alignment** of a bytes means a field’s starting address must be a multiple of a under our chosen layout rules. If a field needs alignment four, addresses 0, 4, 8 and 12 are suitable. A field ending just before address 5 leaves the next aligned four-byte field three bytes away. The unused space is called padding.

Assume one-byte fields need alignment one, two-byte fields need two, four-byte fields need four and eight-byte fields need eight. A record begins at a multiple of its largest required alignment. Keep the declared field order. The next field begins at the first valid offset after the previous field. These are explicit teaching rules. Actual language and platform layouts can differ.

~~~js
function alignUp(offset, alignment) {
  return Math.ceil(offset / alignment) * alignment
}
~~~

~~~try
// Compare offsets just before and just after a multiple of eight. Which field needs the most padding?
for (const x of [7, 8, 9, 13]) {
  console.log(x, alignUp(x, 8), alignUp(x, 8) - x)
}
~~~

Use nonnegative byte offsets and positive integer alignments within safe arithmetic range. If the current offset is already aligned, the function returns it unchanged. For offset 5 and alignment 4, the quotient 1.25 rounds up to 2 and the result is 8.

## Leave the next record a legal starting point

After placing the final field, round the total size up to the record alignment. Otherwise, putting records consecutively in an array could give the second record an invalid starting address. This final gap is often called tail padding.

The instrument with category, timestamp and measurement in that order occupies offsets 0, 4 through 7 and 8 through 11. Its size is twelve. Reordering to timestamp, category, measurement places the fields at 0, 4 and 8 and still gives twelve. Three bytes of padding are unavoidable when nine data bytes must fill a multiple of four.

How could nine bytes occupy sixteen? Change the field types to an eight-byte time and a one-byte category. The record now needs alignment eight. Placing time first leaves seven tail bytes after the category. Placing category first leaves seven bytes before time. The same payload size can imply a different stride when the widest field changes.

The layout in memory should be kept separate from a file format. A file can prescribe exact byte positions and byte order. Writing a whole memory record verbatim would make padding and platform layout part of the file by accident.

## Try a field order with avoidable gaps

Place a one-byte mode, four-byte count, one-byte kind and two-byte id in that order. Use the stated rules and track the offset of the next free byte after each placement.

| Field | Free before | Padding added | Field occupies | Next free |
| --- | --- | --- | --- | --- |
| Mode | 0 | 0 | 0 | 1 |
| Count | 1 | 3 | 4 to 7 | 8 |
| Kind | 8 | 0 | 8 | 9 |
| Id | 9 | 1 | 10 to 11 | 12 |
| End | 12 | 0 | Already aligned | 12 |

There are eight payload bytes and four padding bytes. Reordering to count, id, mode, kind places the fields at 0, 4, 6 and 7. The new size is eight. A million records save four million bytes, provided the application is free to change the in-memory order and no other constraint requires the original layout.

## The missing space at the end

A proposed record has a four-byte count followed by a one-byte flag. The record begins at address zero.

1. Count occupies offsets 0 through 3 and flag occupies offset 4.
2. Five occupied bytes mean the array stride is five.
3. The count in the next record starts at address 5.

### Feedback

1. Both fields begin on legal boundaries in the first record. The next free byte is indeed offset five.
2. **First error.** Round the size to a multiple of four so that every record begins on a valid boundary. Three bytes of tail padding give stride eight.
3. Address five violates count’s required alignment. With the correct stride the next count begins at eight.

## Reduce the footprint of a sample buffer

A record has fields of sizes 1, 8, 2, 4 and 1 bytes in that order. Their alignments equal their sizes. Compute the original offsets and stride. Reorder the fields to minimize the stride, prove no arrangement can be smaller, and calculate the savings for 4096 records. Then give one reason you might retain the original order in an external format.

### Hint

Calculate the sum of all payload widths. It is a lower bound. Try descending alignment order and check both internal gaps and the final rounding.

### Solution

The fields start at offsets 0, 8, 16, 20 and 24. The next free offset is 25. Rounding to eight gives a stride of 32. There are seven early padding bytes, two before the four-byte field and seven at the end.

An order of 8, 4, 2, 1, 1 yields offsets 0, 8, 12, 14 and 15 with stride 16. The payload itself sums to sixteen, proving optimality under these rules. The saving is 16 × 4096 = 65536 bytes. An already published file layout may require the old field order so existing readers can continue to decode it.
