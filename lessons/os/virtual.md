# How can two programs both put a variable at address 600?

Two simulations run side by side. The debugger reports that both store a counter at virtual address 600. One counter holds 7 and the other holds 92. If a memory address identifies a byte, how can both readings be correct? The missing piece is the mapping in effect for each program.

## Split a virtual address into a page and an offset

Divide the virtual address space into equal-sized **pages**. Divide physical memory into **frames** of the same size. A page table describes which physical frame, if any, currently backs a virtual page. The processor translates each access in the context of the running address space.

Use pages of 256 bytes and number everything from zero. Virtual addresses 0 through 255 occupy page zero, 256 through 511 occupy page one, and 512 through 767 occupy page two. The quotient after division by 256 gives the page number. The remainder tells you how far into that page to travel.

~~~text
virtual page    = floor(virtual address / page size)
offset          = virtual address mod page size
physical address = frame × page size + offset
~~~

For address 600, the page is 2 and the offset is 88. Program A maps page 2 to frame 5, giving 1368. Program B maps its own page 2 to frame 9, giving 2392. The two copies of the number 600 are interpreted with different tables. If the operating system deliberately maps both virtual pages to the same frame, the programs can instead share those bytes.

## Check the entry before constructing the result

A page table entry can describe access permissions and whether the page is present. In this model a read of a present readable page succeeds. A write to a read-only page requires handling by the operating system. An absent page also needs attention. A missing translation might refer to data that can be brought into memory or to an invalid address. The page number alone cannot decide which.

Page sizes are often powers of two. With 256 = 2⁸ bytes, the low eight bits give the offset. Mapping changes the page portion and preserves these low bits. That provides a quick check for a proposed translation. If the two addresses have different remainders modulo 256, something went wrong.

A processor can cache recently used translations in a translation lookaside buffer, or TLB. A missing cached translation can be resolved by consulting the page table. This event is distinct from finding that a page itself is absent. Keeping the two lookup questions separate helps explain why many translation-cache misses do not require any file access.

## Read across a page boundary

Use 16-byte pages for a compact trace. Virtual page 1 maps to frame 7, page 2 to frame 3 and page 3 is absent. All present pages are readable. A request reads five bytes beginning at virtual address 30. Translate each byte separately.

| Virtual byte | Page | Offset | Frame | Physical byte |
| --- | --- | --- | --- | --- |
| 30 | 1 | 14 | 7 | 126 |
| 31 | 1 | 15 | 7 | 127 |
| 32 | 2 | 0 | 3 | 48 |
| 33 | 2 | 1 | 3 | 49 |
| 34 | 2 | 2 | 3 | 50 |

The first pair of physical bytes is followed by a jump back to 48. The program still sees five consecutive virtual bytes. Extending the request to virtual byte 48 would require a new check of page 3. A successful translation of the first byte cannot certify every page a longer access might touch.

## A convenient but invalid shortcut

A student wants to translate virtual 32 in the trace using the result for virtual 31.

1. Since virtual 31 maps to physical 127, virtual 32 must map to physical 128.
2. Dividing 128 by 16 gives frame 8.
3. Therefore virtual page 2 uses frame 8.

### Feedback

1. **First error.** Adding one directly is safe within the same mapped page. Here the access crosses a page boundary, so a new frame lookup is essential.
2. The division is correct for the guessed address. It describes the physical neighbor of frame 7, which need not be the next virtual page.
3. The table explicitly maps virtual page 2 to frame 3. Its first byte is 3 × 16 = 48.

## Translate a small image shared by two processes

Use 64-byte pages. Program P maps pages 4 and 5 to frames 12 and 2. Program Q maps pages 0 and 1 to frames 2 and 12. All mappings are readable and writable. P changes virtual bytes 319 and 320. Find which virtual addresses in Q observe the changes. Would reading those two Q addresses in ascending order produce the same order of changes as in P?

### Hint

Translate P’s addresses into physical frame-offset pairs first. Then invert just the two mappings listed for Q, keeping each offset fixed.

### Solution

Virtual 319 is page 4, offset 63, so P writes frame 12 at offset 63, physical address 831. Q reaches the same frame through page 1. Its virtual address is 64 + 63 = 127.

Virtual 320 is page 5, offset zero, so P writes frame 2 at offset zero, physical address 128. Q reaches that location through page zero at virtual address zero. Assuming both writes are complete and visible, reading Q’s addresses in ascending order gives P’s second byte before its first. Sharing frames preserves the contents at each offset while allowing a different virtual order.
