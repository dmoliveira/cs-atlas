# Why can reading two nearby arrays be slower than reading one twice?

Two programmers process the same eight readings from two arrays. One finishes the first array before moving to the second. The other alternates between the two. Their arithmetic and number of data accesses match, but a small cache shows very different miss counts. To explain the difference you need the addresses, the cache placement rule and the order of the reads.

## Transform a byte address into three questions

A **cache line** holds a block of adjacent bytes copied from a slower level of memory. In our model each block is four bytes, aligned at a multiple of four. The cache has four lines and begins empty. A block can occupy exactly one of these lines, a placement policy called direct mapping.

For an address a, first find which block contains it. Divide by the block size and round down. The remainder is the offset within the block. Next find which line can hold that block by taking the remainder of the block number divided by the number of lines. Finally identify which of the competing blocks occupies that line using a **tag**.

~~~text
block  = floor(a / 4)
offset = a mod 4
index  = block mod 4
tag    = floor(block / 4)
~~~

Address 22 belongs to block 5, offset 2, line 1, tag 1. Address 6 belongs to block 1, offset 2, line 1, tag 0. Knowing the line and the offset alone cannot distinguish them. A read hits only if the line holds valid data and its stored tag matches. On a miss, load the requested block and replace the old tag.

## Explain the two kinds of reuse

Reading byte 4 followed by byte 5 takes advantage of **spatial locality**. The first miss fetches the entire block, including the second byte. Reading byte 4 again soon takes advantage of **temporal locality**, reuse of something previously referenced. Both benefits depend on the block still being resident.

Let array A occupy bytes 0 through 3 and B occupy bytes 16 through 19. These are blocks 0 and 4. Both compete for line 0. Processing A completely and then B causes two misses and six hits. Alternating A0, B0, A1, B1 and so on causes eight misses. Each read evicts the block needed next. The other three cache lines sit idle.

This is a conflict caused by placement. An arrangement allowing both blocks to reside together could avoid it. Real measurements also depend on other data, line sizes, prefetching and the work that overlaps a miss. A hand trace explains a mechanism under stated assumptions and suggests which layout changes to test.

## Replay a cold-cache trace

Use the four-line model. Read addresses 6, 7, 22, 4, 8 and 5 in sequence. Maintain one tag per occupied line. The offset identifies the selected byte after the block is present.

| Address | Block | Line and tag | Outcome | Explanation |
| --- | --- | --- | --- | --- |
| 6 | 1 | 1, 0 | Miss | Line empty |
| 7 | 1 | 1, 0 | Hit | Neighbor available |
| 22 | 5 | 1, 1 | Miss | Replace block 1 |
| 4 | 1 | 1, 0 | Miss | Replace block 5 |
| 8 | 2 | 2, 0 | Miss | Different line |
| 5 | 1 | 1, 0 | Hit | Line 1 survived |

There are four misses in six accesses. Check the last hit by finding the most recent earlier access to line 1. It was address 4, which loaded precisely the block containing byte 5. The immediately preceding access to byte 8 is irrelevant because it used another line.

## A capacity argument that fails

A designer sees two frequently used blocks in a cache with room for four and predicts the behavior of an alternating trace.

1. Two blocks require eight data bytes in this model.
2. The four lines have sixteen data bytes in total.
3. Consequently the two blocks must both stay resident after the first access to each.

### Feedback

1. Both blocks have four data bytes. Counting payload omits tag metadata, which is fine for this capacity comparison.
2. Four times four is sixteen. Total capacity is sufficient if the blocks can use different lines.
3. **First error.** A direct-mapped cache restricts each block to one line. Blocks 0 and 4 collide even though twelve data bytes elsewhere are unused.

## Move an array and estimate the effect

Move B from address 16 to address 20. Keep A at zero and alternate the same eight one-byte reads from a cold cache. Count hits and misses. Assume a cache lookup costs one cycle on every access and a miss adds 20 more cycles, with no overlap. Compute total cycles and average cycles per access before and after the move. What assumption about the surrounding program would you test next?

### Hint

Work out B’s new block number and line. Count the lookup cost once for each access, including misses.

### Solution

B now occupies block 5 in line 1 while A uses line 0. The first access to each misses and the remaining six hit. The original alternation took 8 + 8 × 20 = 168 cycles, averaging 21. The relocated version takes 8 + 2 × 20 = 48 cycles, averaging 6. Under this model the time ratio is 168/48 = 3.5.

Inspect the addresses touched by neighboring instructions. A third stream competing for line 1 could evict B again. Repeat the experiment with the full access order and the actual cache configuration before predicting the benefit to a complete application.
