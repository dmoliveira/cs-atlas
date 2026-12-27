# How does a sixteen-cell machine reuse memory reads?

The course processor has sixteen data cells. Give it a cache with two lines, each holding four consecutive cells. The cache begins empty. A read of cell 6 loads cells 4 through 7 together. Repeating the read or asking for cell 5 next can now use that same line.

Number the blocks from zero. The block number of cell a is the whole quotient of a divided by four. Place each block at the line given by its remainder modulo two. Blocks 0 and 2 share one line, while blocks 1 and 3 share the other.

Trace the reads 0, 1, 8, 9, 0, 1. The first request loads block 0. The second hits it. Cell 8 brings in block 2 and evicts block 0. Cell 9 hits the new block. Returning to cell 0 requires another load, then cell 1 hits again.

~~~text
Cell      0     1     8     9     0     1
Block     0     0     2     2     0     0
Line      0     0     0     0     0     0
Result    M     H     M     H     M     H
~~~

There are three misses even though two blocks would fit in total capacity. Placement forces both to use the same line. Line 1 stays empty throughout the trace.

One way to diagnose the conflict is to repeat the experiment with the second group moved from cells 8 and 9 to cells 4 and 5. The two groups now occupy separate lines and the second visit to cell zero hits.

### Predict

In the original two-line cache, read cells 3, 4, 7, 8, 3 and 4 from an empty state. Enter the numbers of misses and hits, in that order.

### Hint

Keep one current block number per line. Reading block 2 evicts block 0 but leaves block 1 alone.

### Answer

**4, 2**. The block sequence is 0, 1, 1, 2, 0, 1. The third and final requests hit. All others miss.

## Estimate the cost of one additional miss

Assume every read costs one cycle for the lookup. A miss costs ten additional cycles to fetch a block, with no overlap. Six reads with three misses take 6 + 3 × 10 = 36 cycles. Six reads with two misses take 26 cycles.

This calculation separates access count from miss count. A program that saves one read but introduces a conflict miss might run more slowly. For an example, compare eight reads with two misses against seven reads with three misses. Their costs are 28 and 37 cycles.

A more flexible cache could hold either block in either line. For a trace using just two blocks, both would remain resident once loaded. In a trace using three, it would still have to choose an eviction. A replacement rule and a placement rule control different decisions.

The simplified model ignores stores. A store may update both the cache and memory immediately or delay the memory write. When extending the processor, specify that policy before adding write costs to the trace.

### Predict

A trace contains twelve reads and four misses. With one lookup cycle per read and ten additional cycles per miss, how many cycles does the trace take?

### Hint

The cost of a miss includes the lookup already counted among the twelve reads.

### Answer

**52**. The lookups cost 12 cycles. The four fills add 40 more, giving 52.

## Measure a direct-mapped cache trace

Write `cacheCost(addresses)` for the two-line, four-cell cache above. All addresses are legal. Return [misses, total cycles] from a cold start under the stated cost model.

### Starter

~~~js
function cacheCost(addresses) {
  const seen = new Set()
  for (const address of addresses) seen.add(Math.floor(address / 4))
  return [seen.size, addresses.length + 10 * seen.size]
}
~~~

### Test cases

~~~json
[
  [[[]],[0,0]],
  [[[0,1,8,9,0,1]],[3,36]],
  [[[0,4,0,4]],[2,24]],
  [[[0,8,0,8]],[4,44]],
  [[[3,4,7,8,3,4]],[4,46]]
]
~~~

### Hint

A block that was seen earlier might have been evicted. Track the current occupant of each line.

### Solution

~~~js
function cacheCost(addresses) {
  const lines = [null, null]
  let misses = 0
  for (const address of addresses) {
    const block = Math.floor(address / 4)
    const line = block % 2
    if (lines[line] !== block) {
      misses++
      lines[line] = block
    }
  }
  return [misses, addresses.length + 10 * misses]
}
~~~

The full block number identifies the occupant unambiguously. A real direct-mapped cache needs only the tag because the index is already known. Using `null` for an empty line avoids confusing an initial miss with a hit on block zero.

Feed the addresses from a processor trace into this model. Try two different layouts for the same three input values and compare the cost while preserving the arithmetic result.

## Measure the effect of moving a second array

A tiny processor alternates between reading the first two cells of array A and the first two cells of array B. Array A begins at address zero. The cache holds two lines of four cells each. A block numbered b occupies line b modulo two.

Place B at four different addresses and use the same reading order. Each run starts with an empty cache. The address sequence always alternates between the arrays.

When both arrays use different lines, a single miss for each block can supply all later reads. If both map to one line, every switch between the arrays can evict the block needed next.

The function returns misses and total cycles. Each lookup costs one cycle and each miss adds ten. Compare the results to see which layouts let both blocks remain resident.

### Inputs

~~~json
[
  ["B starts at four",[[0,4,1,5,0,4,1,5]]],
  ["B starts at eight",[[0,8,1,9,0,8,1,9]]],
  ["B starts at twelve",[[0,12,1,13,0,12,1,13]]],
  ["B starts at seven",[[0,7,1,8,0,7,1,8]]]
]
~~~

### Predict

How many additional cycles does the layout starting B at eight cost compared with the layout starting B at four?

### Hint

The two traces have the same number of lookups. Count the additional misses and multiply by ten.

### Answer

**60**. Six more misses cost sixty extra cycles. The starting address changes cache placement even though the sequence of logical requests stays the same.

### Observations

~~~json
[
  [[2,28],"Blocks zero and one occupy separate lines. The next six reads hit."],
  [[8,88],"Blocks zero and two compete for line zero. Every read evicts the previous block after the first fill."],
  [[2,28],"Block three uses line one, leaving the first array resident."],
  [[5,58],"B crosses a block boundary. The reads of eight displace block zero."]
]
~~~

### Transfer

Keep B at eight and change the access order to 0, 1, 0, 1, 8, 9, 8, 9. Predict the number of misses and cycles. What changed about locality?

### Worked solution

Only the first read of each block misses. The first four reads reuse block zero, then the next four reuse block two. This gives two misses and 28 cycles. The two blocks still compete for one line, but the program finishes using the first block before the second evicts it.
