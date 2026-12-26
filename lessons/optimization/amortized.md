# How can a single append copy thousands of items and still cost constant time on average?

A small editor stores its drawing commands in a growing array. Most clicks append a command with one write. Every so often a click triggers a large copy. A teammate describes append as constant time and a user points to a visible pause. Both have observed something real. Which mathematical guarantee can the editor claim, and what does that guarantee leave out?

## Charge the whole sequence for each expansion

Assume an array begins empty with capacity one. When it fills, allocate twice the capacity, copy every stored item and then write the new item. Count one unit per element copied or newly written. Ignore allocation overhead for this model. The first append costs one. The second costs two because the original item moves first. The third costs three. The fourth costs only one.

A sequence of n appends always pays n units for the new elements. Copy costs occur only at capacities 1, 2, 4, 8 and so on below n. If the largest resize copies m elements, the total copied is 1 + 2 + … + m = 2m − 1. This is a geometric sum over powers of two. Since m < n, fewer than 2n elements are copied.

The total cost is below 3n for every positive n. The one-item case also satisfies the bound without a resize. Dividing by n gives an **amortized** cost of fewer than three writes per append. No random distribution over inputs or growth events was assumed. One individual operation can still require work proportional to the current length.

## Save a credit for the next resize

An accounting argument explains where the bound comes from. Charge each append three credits, spend one on the new write and save the other two. After a resize from capacity m to 2m, moving from length m to length 2m takes m new appends including the one that triggered growth. Their saved credits total 2m, enough to pay for the next copy of 2m items.

The first append leaves two credits, enough to pay the initial copy of one. The argument then repeats at every scale. Spare capacity is the resource that creates time to accumulate the credits. A larger growth factor can reduce copy frequency while leaving more unused memory immediately after an expansion.

The analysis says little about the longest pause a single user sees. A UI that must meet a strict per-frame deadline might reserve space earlier, use fixed-size chunks or spread migration across several calls. Such a design needs new rules for locating records while migration is incomplete. Amortized throughput and maximum operation latency answer different engineering questions.

## Audit the first nine appends

Track capacity after the append, existing elements copied during that operation and cumulative writes including the new items. Each row covers the indicated append or range of appends.

| Append numbers | Capacity after | Copies in row | New writes | Total so far |
| --- | --- | --- | --- | --- |
| 1 | 1 | 0 | 1 | 1 |
| 2 | 2 | 1 | 1 | 3 |
| 3 | 4 | 2 | 1 | 6 |
| 4 | 4 | 0 | 1 | 7 |
| 5 | 8 | 4 | 1 | 12 |
| 6 to 8 | 8 | 0 | 3 | 15 |
| 9 | 16 | 8 | 1 | 24 |

After eight appends the mean is 15/8 writes. Immediately after nine it rises to 24/9, still below three. Stopping an experiment just before a resize can make a short benchmark look unusually favorable. Verify a proposed bound for every prefix, especially the ones ending immediately after expansion.

## An average that uses the wrong denominator

A reviewer sees the expansion costs 1, 2, 4 and 8 in the nine-append trace.

1. The total copy cost is fifteen.
2. The average number of copies per expansion is 15/4.
3. That average is also the copy cost per append for the sequence.

### Feedback

1. Summing the four resize costs gives fifteen copies, in addition to nine new writes.
2. Four expansions occurred, so 15/4 correctly describes work per expansion.
3. **First error.** The sequence contains nine appends. The mean copy cost per append is 15/9. Counting only expansions discards the cheap operations that amortize them.

## Expose a shrinking policy that thrashes

An array doubles when full and shrinks to half its capacity as soon as a deletion leaves it half full. Start with capacity 16 and length 8. Append one element and delete it, then repeat. Assume a resize copies all live elements. Show the cost after the first pair and during subsequent pairs. Propose a lower shrinking threshold and explain how it creates a gap between opposite resizes.

### Hint

Track the capacity immediately after the first deletion. What must the next append do when the length equals the new capacity?

### Solution

The first append fits at length nine. Deleting back to eight triggers a shrink to capacity eight and copies eight entries. The next append has to grow back to sixteen, copying eight. Its matching deletion shrinks again and copies another eight. Every subsequent pair pays sixteen copies while making no lasting change in length.

With a general starting length m and capacity 2m the pair would cost 2m copies. Shrinking at one quarter full instead leaves the resized array half full, so many appends can occur before growth. After a growth the array is also well above the new shrink threshold. The gap prevents this alternating pattern of expensive changes.
