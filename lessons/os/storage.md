# Why do a thousand tiny files occupy several megabytes?

A class collects a thousand sensor snapshots of 100 bytes each. The combined payload is 100000 bytes, yet the allocated data space in a simple file-system model exceeds four million bytes. Putting the snapshots into one archive changes that number dramatically. Where did the extra space come from, and what does the archive give up?

## Draw the allocation unit around the payload

Assume every nonempty file owns one or more complete data blocks. Each block holds B bytes, no block is shared between files, and every position up to the file length is backed by storage. Ignore metadata for the moment. If a file contains L bytes, count how many blocks are needed to cover all of them.

~~~text
blocks          = ceil(L / B)
allocated bytes = blocks × B
unused bytes    = allocated bytes − L
~~~

The ceiling rounds a partial final block upward. A file of exactly B bytes needs one block. A file one byte longer needs a second block. In this model an empty file uses zero data blocks even though the directory still needs to know it exists.

With B = 4096, a 100-byte snapshot uses one block and leaves 3996 bytes unused. This waste inside an allocated unit is called **internal fragmentation**. The unused portion belongs to that file’s allocation. Another independent file cannot use it under our rules. Multiplying the payload by a thousand and rounding once answers the question for a combined archive, which is a different arrangement.

## Separate file offsets from disk positions

A file’s logical byte positions run from zero through L − 1. Divide a position by the block size to find its logical block number and take the remainder for the offset inside that block. A file system then uses metadata to find which physical block stores that part. Consecutive logical blocks can occupy distant physical locations.

For example, with 4096-byte blocks, logical position 9000 is in logical block 2 at offset 808. If the file maps its first three logical blocks to physical blocks 20, 91 and 7, that byte is in physical block 7. You could calculate its position in a simplified disk image as 7 × 4096 + 808 = 29480.

Directories, allocation records and other metadata take additional space. Sparse files can leave some logical ranges without data blocks, and some formats store very small payloads inside metadata. Report the assumptions when comparing the model with what a real system reports for logical length and allocated space.

## Pack a collection two ways

Take the thousand 100-byte snapshots from the opening. Use 4096-byte blocks. The first archive stores the records consecutively with no header. The second adds an eight-byte index entry per snapshot inside the same archive. Assume nothing else contributes to length.

| Layout | Logical bytes | Blocks | Allocated bytes | Unused bytes |
| --- | --- | --- | --- | --- |
| One separate file | 100 | 1 | 4096 | 3996 |
| Thousand separate files | 100000 | 1000 | 4096000 | 3996000 |
| One plain archive | 100000 | 25 | 102400 | 2400 |
| Archive with index | 108000 | 27 | 110592 | 2592 |

The plain archive saves 975 blocks. The indexed archive still saves 973 compared with separate files. An archive can complicate replacing individual records, granting different access rights and recovering from damage. Decide which operations matter before concluding that the smallest layout is the best storage design.

## An extra block on exact multiples

A student writes a shortcut for a nonnegative file length and positive block size.

1. Divide length by block size and round down, then always add one block.
2. A file of 8192 bytes with 4096-byte blocks therefore needs three blocks.
3. The last block is entirely unused.

### Feedback

1. **First error.** Add a block only when there is a nonzero remainder. A ceiling division handles exact multiples as well as partial blocks.
2. The quotient is exactly two and the remainder is zero. Two blocks already fit every payload byte.
3. An entirely empty final block would contradict minimal allocation for this model. Internal slack is always less than one block per file.

## Read a range that crosses two boundaries

A file of 13000 bytes uses 4096-byte blocks. A program asks for 5000 bytes beginning at logical offset 4000. Determine every logical block touched and the number of requested bytes from each. Repeat for a request of 5000 bytes beginning at offset 12000, assuming reads stop at the end of the file. Give an expression for the final included offset of any nonempty read.

### Hint

Use a half-open interval with the end equal to the smaller of the requested end and the file length. Exact block boundaries divide that interval into pieces.

### Solution

The first interval is [4000, 9000). It uses 96 bytes from block 0 up to 4096, all 4096 bytes of block 1, and 808 bytes from block 2. The amounts sum to 5000. The second interval is [12000, 13000), so only 1000 bytes are available. It uses 288 bytes of block 2 before 12288 and 712 bytes of block 3.

For an actual read of positive length r beginning at s, the last included offset is s + r − 1. A read returning zero bytes has no final included offset. Treat that case separately before computing a last block.
