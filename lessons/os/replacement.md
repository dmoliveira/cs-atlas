# Why did a page used a moment ago disappear from memory?

A photo editor can keep only three image pages resident in a small memory pool. It reads A, B and C, revisits A and then asks for D. A teammate proposes discarding A because it arrived first. Another proposes discarding B because it has been untouched longest. How do those decisions affect the very next request?

## Separate arrival history from access history

Assume that every requested page is valid, all pages start outside the pool and every miss loads the page into a frame. If there is a free frame, use it. Otherwise choose a **victim** to evict. We will count a miss when the requested page is absent, including the first time it is used.

First-in, first-out replacement, or FIFO, remembers the order in which pages entered the pool. A hit leaves that order unchanged. **Least recently used** replacement, or LRU, orders the pages by the time of their latest access. A hit moves its page to the newest end. An incoming page also becomes the newest.

After A, B and C the two orders match. Revisiting A leaves FIFO at A B C and changes LRU to B C A, oldest first. D displaces A under FIFO and B under LRU. A subsequent request for A therefore hits only under LRU. A request for B instead would favor FIFO. Both policies are predictions about the future based on different summaries of the past.

## Keep a trace that can be checked

For a hand simulation, store one entry per resident page in order from oldest to newest. To update LRU, remove the referenced page if present. On a miss with a full pool, remove the oldest entry first. Put the referenced page at the newest end in either case.

~~~js
function lru(requests, capacity) {
  const order = []
  let misses = 0
  for (const page of requests) {
    const i = order.indexOf(page)
    if (i >= 0) order.splice(i, 1)
    else {
      misses++
      if (order.length === capacity) order.shift()
    }
    order.push(page)
  }
  return { misses, order }
}
~~~

~~~try
// Increase capacity from two to three. Which requests turn from misses into hits? Try the same trace backwards.
const pages = ['A', 'B', 'A', 'C', 'B', 'A']
console.log(lru(pages, 2))
console.log(lru(pages, 3))
~~~

This teaching implementation assumes a positive integer capacity. It searches and shifts a small list to make the policy easy to see. Maintaining exact recency for a large pool can itself consume time and space. Real systems may approximate recency or consider the extra cost of writing modified data back. A miss count alone treats all replacements as equally expensive.

## Replay the same requests under two rules

Use three frames and requests A, B, C, A, D, A, B. Read each list from the next eviction candidate toward the newest entry. At every hit decide whether the order changes under that policy.

| Request | FIFO order | FIFO result | LRU order | LRU result |
| --- | --- | --- | --- | --- |
| A | A | Miss | A | Miss |
| B | A B | Miss | A B | Miss |
| C | A B C | Miss | A B C | Miss |
| A | A B C | Hit | B C A | Hit |
| D | B C D | Miss | C A D | Miss |
| A | C D A | Miss | C D A | Hit |
| B | D A B | Miss | D A B | Miss |

FIFO incurs six misses and LRU incurs five. Their final orders are identical. A snapshot at the end would hide the extra load. To compare policies, keep the access trace and count what happened along the way. Also check that every row contains at most three distinct pages.

## A recency list with the correct members

The pool uses LRU and has room for two pages. A proposed trace starts with X, Y, X, Z.

1. The first two requests leave X then Y, oldest first.
2. The next X is a hit, so the order remains X then Y.
3. Z therefore removes X.

### Feedback

1. Each of the first two requests loads a different page. X was accessed earlier.
2. **First error.** An LRU hit updates history even when membership stays the same. The order must become Y then X.
3. Y is now the least recently used page. Evicting X here would follow arrival order.

## Predict a long trace without writing every row

A loop scans four pages A, B, C, D in that order ten times. Compare LRU with capacities three and four, starting empty. Give exact hit and miss counts and justify the pattern after the first pass. Then propose a different order with the same number of uses of every page that improves the three-frame result, assuming the application permits reordering.

### Hint

Between two references to A, count the distinct other pages. Repeat that reasoning from the viewpoint of each page.

### Solution

With three frames, every page is followed by three distinct other pages before it returns. Those three are all more recent, so the needed page has been displaced. All forty accesses miss, including the first four. With four frames the first four miss and all remaining thirty-six hit.

If the work is independent, process ten A references together, then ten B, ten C and ten D. Each group misses once and hits nine times. Three frames now give four misses and thirty-six hits. A dependency requiring each entire scan to finish before the next begins would rule out this transformation.
