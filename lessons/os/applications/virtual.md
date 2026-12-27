# Translate a range that crosses a page boundary

A process asks to read ten bytes beginning at virtual address 60. Page size is 64 bytes. Virtual page 0 maps to physical frame 5 and page 1 maps to frame 2. A single starting physical address cannot describe this whole read.

Address 60 lies in page zero at offset 60. Frame five begins at 320, so the first physical address is 380. Only four bytes remain inside the frame. The first part of the read covers addresses 380 through 383.

The next virtual address is 64. It lies at offset zero in page one, which maps to frame two. Its physical address is 128. The remaining six bytes occupy 128 through 133.

~~~text
Virtual addresses    Frame    Physical addresses
60 through 63          5      380 through 383
64 through 69          2      128 through 133
~~~

The virtual sequence is contiguous. Its physical pieces are not. Adding one to 383 would cross into frame six, which may belong to another process. Translation must consult the page table again when the virtual page changes.

For a single address, the quotient gives the virtual page and the remainder gives its position within that page. The page-table entry supplies the frame. Only the offset survives unchanged across the translation.

### Predict

Using the same mapping, what physical addresses correspond to virtual addresses 63 and 64? Enter them in that order.

### Hint

The last byte of page zero has offset 63. The first byte of page one has offset zero.

### Answer

**383, 128**. Frame five contributes 320 plus 63. Frame two contributes 128 plus zero.

## Check access rights before using a translation

A valid frame number does not guarantee permission for every operation. Suppose the first page is writable and the second is read-only. The ten-byte range can be read. A write across the same boundary must take the permission failure into account.

A batch operation that promises all-or-nothing behavior should inspect both translations before modifying the first byte. Otherwise it might change the four bytes in frame five and then fail on the second page. A routine that explicitly allows partial writes can report how many bytes it completed instead.

The difference belongs in the interface specification. A simulator can model a simple all-or-nothing operation by checking every required page, then performing the copies only if all checks passed. A real system must also handle mappings that can change between checking and use.

A zero-length request touches no bytes. It needs no data translation under this convention, even if its starting address is just beyond the last mapped page. This makes a useful boundary case for a range checker.

### Predict

A write begins at address 62 and has length three. With the first page writable and the next page read-only, can an all-or-nothing writer modify the first two bytes and then report failure?

### Hint

The third byte is on a different page. Consider what the all-or-nothing promise requires on failure.

### Answer

**no**. The operation must fail without modifying any bytes. Its validation needs to include the read-only page before the first write.

## Split a virtual range into physical spans

Write `spans(table, start, length)` for 64-byte pages. The table lists frame numbers by virtual page, using `null` for an unmapped page. Return a list of [physical start, byte count] for each page touched, or `null` if any needed page is absent. A zero-length range returns an empty list.

### Starter

~~~js
function spans(table, start, length) {
  if (length === 0) return []
  const page = Math.floor(start / 64)
  if (table[page] == null) return null
  return [[table[page] * 64 + start % 64, length]]
}
~~~

### Test cases

~~~json
[
  [[[5,2],60,10],[[380,4],[128,6]]],
  [[[0],0,64],[[0,64]]],
  [[[4,2,7],63,66],[[319,1],[128,64],[448,1]]],
  [[[5,null],63,2],null],
  [[[],0,0],[]]
]
~~~

### Hint

At each address, take the smaller of the remaining length and the bytes left in the current page.

### Solution

~~~js
function spans(table, start, length) {
  const result = []
  while (length > 0) {
    const page = Math.floor(start / 64)
    const frame = table[page]
    if (frame == null) return null
    const offset = start % 64
    const size = Math.min(length, 64 - offset)
    result.push([frame * 64 + offset, size])
    start += size
    length -= size
  }
  return result
}
~~~

The loop advances by at least one byte and stops at each needed boundary. A frame of zero is valid, so checking for an absent entry is important. The complexity grows with the number of pages touched.

In the simulator, check that the span lengths sum to the requested length and every physical span lies inside one frame. These properties catch a missed page boundary.

## Read across the edge of an unmapped page

A process has virtual pages zero and one mapped to frames three and zero. Virtual page two is absent. A developer tries to copy data beginning near the end of page one.

A page has 64 bytes. The range starting at virtual address 120 has eight bytes available before the next page begins at 128. Frame zero is a valid frame whose physical addresses start at zero.

Each trial asks for a different number of bytes from the same starting point. The function reports physical spans in virtual traversal order. If any required page is missing, it rejects the whole request.

Notice the difference between a zero-length range and an invalid range. A zero-length read requires no mapped bytes. A positive read extending into the missing page cannot be satisfied as a whole.

### Inputs

~~~json
[
  ["Zero bytes",[[3,0,null],120,0]],
  ["Seven bytes",[[3,0,null],120,7]],
  ["Exactly to the boundary",[[3,0,null],120,8]],
  ["One byte too far",[[3,0,null],120,9]]
]
~~~

### Predict

What is the largest length in bytes that can be read from address 120 without touching the missing page?

### Hint

Subtract the start address from the exclusive end of page one.

### Answer

**8**. The legal range [120, 128) contains eight bytes. A ninth byte would require page two.

### Observations

~~~json
[
  [[],"The empty request has no physical spans."],
  [[[56,7]],"The offset within page one is 56. Frame zero begins at address zero."],
  [[[56,8]],"The final byte is virtual address 127, still in page one."],
  [null,"Virtual address 128 requires the missing page."]
]
~~~

### Transfer

Map page two to frame seven and request ten bytes from address 120. What physical spans should the reader receive? Why should it avoid treating the physical addresses as one continuous range?

### Worked solution

The first span is [56, 8] in frame zero. The remaining two bytes start at frame seven’s base address, 7 × 64 = 448, so the second span is [448, 2]. Reading ten bytes starting at 56 would incorrectly enter frame one.
