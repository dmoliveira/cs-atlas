# Read the right bytes from a fragmented file

A file stores 18 bytes in blocks of eight. Its logical block numbers are zero, one and two. The file system maps them to physical blocks 3, 9 and 5. Only the first two bytes of the last block belong to the file.

A request for six bytes starting at file offset 6 crosses a boundary. The first two bytes come from logical block zero at offsets 6 and 7. The next four come from logical block one at offsets zero through three.

~~~text
Logical range      Physical block     Physical byte range
 0 through 7              3                 24 to 31
 8 through 15             9                 72 to 79
16 through 17             5                 40 to 41
~~~

The request therefore reads physical bytes 30, 31, 72, 73, 74 and 75. The mapping determines where data lives. The file size determines which part of that storage is visible to the caller.

A contiguous read of physical bytes 30 through 35 would return unrelated storage after the first two bytes. Even if logical blocks happen to be consecutive on disk today, a correct reader should follow the mapping.

The last block contains six unused bytes. Reading beyond the logical end could expose old data from previous allocations. Always respect the file length when calculating how much to return.

### Predict

Using the same mapping, a request starts at offset 15 and asks for six bytes. Enter the number of bytes available and the number of logical blocks touched.

### Hint

Clamp the request to the file size. Locate the boundary at offset 16.

### Answer

**3, 2**. Only offsets 15, 16 and 17 exist. The first is in logical block one. The next two are in logical block two.

## Estimate the cost of many small requests

Suppose the file system loads a whole physical block for every cache miss. Reading one byte from each of the three logical blocks can require three block loads, for a total of 24 bytes transferred. A request for all 18 bytes may require the same number of loads.

Define read amplification as bytes transferred from the device divided by the bytes requested successfully. The sparse request has amplification eight. The full read has amplification 24/18, about 1.33. The number of device bytes is identical.

A cache changes the interpretation. If two requests touch the same block and it remains resident, only the first pays the device cost. The second can be served from memory. A useful measurement specifies whether the initial cache was empty and which requests share it.

For a scheduler, this affects the length of an I/O wait. A task asking for a tiny record can block for as long as a task reading the rest of the same block.

### Predict

A cold cache loads two eight-byte blocks to satisfy a four-byte read. What is the read amplification?

### Hint

Divide the total number of physical bytes transferred by the four requested bytes.

### Answer

**4**. The device transfers sixteen bytes. Four reach the caller, giving a ratio of four.

## Find the blocks touched by a file read

Implement `readBlocks(mapping, size, start, length)` for eight-byte blocks. The mapping lists physical block IDs in logical order. All requested positions and lengths are nonnegative integers. Return the physical block IDs needed to read up to length bytes starting at start. Stop at the end of the file. Return an empty list for a zero-length request or one starting at or beyond the file end.

### Starter

~~~js
function readBlocks(mapping, size, start, length) {
  const first = Math.floor(start / 8)
  const last = Math.floor((start + length) / 8)
  return mapping.slice(first, last + 1)
}
~~~

### Test cases

~~~json
[
  [[[3,9,5],18,6,6],[3,9]],
  [[[3,9,5],18,8,8],[9]],
  [[[3,9,5],18,15,6],[9,5]],
  [[[3,9,5],18,18,1],[]],
  [[[3,9,5],18,5,0],[]],
  [[[3,9,5],18,0,40],[3,9,5]]
]
~~~

### Hint

Use an exclusive end position. The last byte actually requested is one position before that end.

### Solution

~~~js
function readBlocks(mapping, size, start, length) {
  const end = Math.min(size, start + length)
  if (end <= start) return []
  const first = Math.floor(start / 8)
  const last = Math.floor((end - 1) / 8)
  return mapping.slice(first, last + 1)
}
~~~

The empty-range check comes before subtracting one from the end. The resulting indices identify every touched block exactly once. Slicing the mapping preserves logical order even when physical IDs decrease.

Test one request that ends exactly at a block boundary and a second that goes one byte farther. The second should need one additional block when those bytes exist.

## Measure how a one-byte shift changes a disk read

A file occupies nineteen bytes. The eight-byte logical blocks are stored in physical blocks twelve, two and nine in that order. A program requests two consecutive bytes near the first block boundary.

The first block contains logical positions zero through seven. The next begins at eight. Reading positions six and seven touches only the first block. Reading seven and eight crosses a boundary, even though the request length stays at two.

Shift the starting offset by one byte for each run. The program returns physical block IDs in the order required by the file. A scanner that sorts physical IDs would reconstruct the file in the wrong order.

Assume a cold cache for each independent request. Compare the number of useful bytes with the number of bytes loaded when the disk supplies complete blocks.

### Inputs

~~~json
[
  ["Start at six",[[12,2,9],19,6,2]],
  ["Start at seven",[[12,2,9],19,7,2]],
  ["Start at eight",[[12,2,9],19,8,2]],
  ["Start at nine",[[12,2,9],19,9,2]]
]
~~~

### Predict

For the request starting at seven, how many bytes does the disk read per useful byte?

### Hint

Two blocks of eight bytes supply the two requested bytes.

### Answer

**8**. Sixteen physical bytes are loaded to deliver two useful bytes. The amplification is eight.

### Observations

~~~json
[
  [[12],"Both positions fit in the first logical block."],
  [[12,2],"The two bytes lie on opposite sides of the boundary."],
  [[2],"Both bytes now lie in the second logical block."],
  [[2],"Shifting within the same block does not change the block list."]
]
~~~

### Transfer

Repeat the four requests in order with a cache that retains every block it reads. How many physical bytes are loaded in total? Count repeated requests as useful bytes again.

### Worked solution

The first request loads block twelve. The second reuses twelve and loads block two. The last two requests need only the cached block two. The total is sixteen physical bytes for eight useful bytes, giving amplification two across the sequence.
