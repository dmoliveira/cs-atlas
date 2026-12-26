# How does an image editor find one pixel among millions?

A grayscale image is 800 columns wide. You click the pixel at column 7 in row 12, numbering both from zero. The editor can darken that pixel immediately. It never scans the rows above to find their ends. What layout makes this possible? Why would inserting a new column near the left edge be a much bigger job?

## Give every item the same stride

Imagine an array of fixed-width elements in consecutive memory. The **base address** is the byte address of the first element. The **stride** is the number of bytes from one element’s start to the next. To reach element i, skip i earlier elements, each consuming one stride.

~~~text
address(i) = base + i × stride
valid indices satisfy 0 ≤ i < length
~~~

An array of six two-byte readings beginning at address 500 uses bytes 500 through 511. Reading number 4 starts at 508 and ends at 509. The calculation for index 6 produces 512, a valid arithmetic result outside the array. Bounds are part of the access rule. The address formula alone cannot decide which bytes belong to you.

For the image, store each complete row immediately after the last. There are 12 × 800 earlier pixels in complete rows and 7 more in the selected row. The index is 9607. If each pixel takes one byte, that is also its byte offset. For a packed four-byte color pixel multiply the whole index by four. The number of arithmetic operations stays fixed as the image grows.

## Separate looking up a position from making room

Suppose a short list contains A, B, C, D and there is a free slot after D. To insert X at index 1 while preserving order, move D one step right, then C, then B. Starting at the far end protects each value until you have copied it. Moving B first would overwrite C.

~~~js
function insert(buffer, length, index, value) {
  if (index < 0 || index > length || length >= buffer.length) {
    throw new RangeError('No slot available')
  }
  for (let j = length; j > index; j--) buffer[j] = buffer[j - 1]
  buffer[index] = value
  return length + 1
}
~~~

~~~try
// Insert at the front, then at the old length instead. Which case shifts every existing value?
const seats = ['A', 'B', 'C', null]
console.log(insert(seats, 3, 1, 'X'), seats)
~~~

Assume integer lengths and indices and a preallocated buffer. Inserting at the end moves no old elements. Inserting at zero moves all of them. If no spare slot exists, a growing array may first allocate more space and copy its contents. These are costs of maintaining the layout. The JavaScript example models the moves explicitly without assuming any particular internal storage for ordinary JavaScript arrays.

## Straighten a small grid

A thermal camera gives three rows of four measurements. Each occupies two consecutive bytes, starting at address 200. There is no padding between rows. Trace row 2, column 1 and predict the address of the next pixel as a check.

| Question | Calculation | Result |
| --- | --- | --- |
| Whole rows before it | 2 × 4 | 8 items |
| Earlier in this row | 8 + 1 | Index 9 |
| Offset in bytes | 9 × 2 | 18 bytes |
| Address of first byte | 200 + 18 | 218 |
| Address of next item | 218 + 2 | 220 |

The last item in the grid starts at 222 and uses byte 223. The allocation covers 3 × 4 × 2 = 24 bytes, which agrees with the interval starting at 200. A common unit check is to underline every quantity measured in items and circle every one measured in bytes.

## The column that crosses a boundary

For that same grid, someone tests coordinates row 1, column 4. The editor expects a valid pair of coordinates.

1. Flattening the pair gives 1 × 4 + 4 = 8.
2. Since 8 is below 12, these coordinates are valid.
3. The pixel returned from address 216 is the requested one.

### Feedback

1. The arithmetic produces eight. The result says how far the formula moves, without checking either coordinate.
2. **First error.** A four-column row accepts columns 0 through 3. Check both coordinates before flattening. The invalid pair collides with the legal pair (2, 0).
3. Address 216 is inside the buffer, but it holds the first element of the next row. A total length check would silently edit the wrong pixel.

## Account for padding at the end of a row

A second camera records five pixels per row, three bytes per pixel. Every row occupies 16 bytes including trailing padding. The base address is 1024. Find all three addresses for row 3, column 4, then the start of row 4. What error would a formula assuming tightly packed rows make at row 3? Give a test case where that formula accidentally succeeds.

### Hint

Give the row stride and the pixel stride separate names. Count how many padding bytes you pass on the way to the target row.

### Solution

Three complete rows take 3 × 16 = 48 bytes. Four earlier pixels in the selected row take 4 × 3 = 12. Adding both offsets to 1024 gives 1084. The pixel occupies 1084, 1085 and 1086. Byte 1087 is padding and row 4 starts at 1088.

The packed formula would add 3 × 15 + 12, reaching 1081, three bytes too early. It skipped the padding in each earlier row. Every pixel in row zero would pass a test because no earlier rows exist. Include a later row and its final column in the test set.
