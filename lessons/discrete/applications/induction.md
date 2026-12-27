# Why does the planner find every short route?

A dispatcher asks for proof that the planner will still work when the number of permitted changes grows. Testing a five-stop map gives evidence for that map. The claim concerns any finite map and any nonnegative bound on the number of links.

Fix a starting stop s. Let Rₖ be the set of stops that the planner reports after k rounds. Begin with R₀ containing just s. To form the next round, copy the current set and add every neighbor of every member of the current set.

The claim is that Rₖ contains exactly the stops reachable from s by a walk of at most k links. A walk may repeat vertices. Removing any unnecessary repeated section can only shorten it, so the existence of a short walk is sufficient for reachability.

In the base case, a zero-link walk ends where it began. R₀ therefore has precisely the required members. Now assume the claim holds for an arbitrary k. To prove it for k + 1, check both directions.

Every retained member already had a walk of length at most k. Each newly added member has an edge from a previously reachable stop, so appending that edge gives a walk of at most k + 1. This establishes that reported destinations are valid.

For the other direction, take any walk of at most k + 1 links. If it has length at most k, its endpoint was retained. Otherwise remove the last link. The shortened walk has length k, so its endpoint lies in Rₖ. The removed link makes the final destination a neighbor added this round.

This is an induction proof. The step uses the claim at k to justify the claim at k + 1, and the base case lets us begin at zero.

### Predict

A chain has stops 0 through 8 linked consecutively. Start at 3. How many stops, including the start, belong to R₂?

### Hint

Walk up to two links in both directions from 3. Include the zero-link walk.

### Answer

**5**. The first round reaches 2 and 4 as well as 3. The second adds 1 and 5. This gives the five consecutive stops from 1 through 5.

## Know when another round cannot help

Suppose the planner makes one complete round without adding any stops. Can a later round still discover something? Every neighbor of a current member is already present. Applying the same rule to the same set again produces the same set. By induction the result stays fixed for every subsequent round.

Call this a **fixed point** of the expansion rule. It is safe to stop early once the set stops growing. Seeing a small number of new stops is different. A single newly reached stop may lead to a large new region on the very next step.

The number of stops bounds useful expansion. On a map of n stops, start with one member. Every growing round adds at least one distinct stop, so at most n − 1 growing rounds are possible. A path with the start at one end realizes that bound.

The same bound follows from removing loops. If a walk visits the same stop twice, delete the entire segment between those visits. The remaining walk still reaches the same destination. Repeat until all vertices are distinct. With at most n vertices the reduced walk uses at most n − 1 links.

The bound assumes the map stays fixed while the planner runs. Adding a link between rounds can make a previously stable set grow. An application that receives updates must decide which snapshot a response describes.

### Predict

A map has 12 stops. The reachable set contains seven after round 3 and still seven after round 4. Under the stated expansion rule, can round 5 add a destination?

### Hint

The rule preserves every existing member. If the count stayed fixed, could any name have been replaced?

### Answer

**no**. Since the sets can only grow, equal sizes imply identical membership. The next round uses the same set and the same edges, so it produces the same seven stops.

## Implement a bounded expansion

Write `reachableCount(links, start, limit)` for undirected links and a nonnegative integer bound. Return the number of stops within that many links, including the starting stop. A zero bound must work even if the start has no link.

### Starter

~~~js
function reachableCount(links, start, limit) {
  const reached = new Set([start])
  for (let k = 0; k < limit; k++) {
    for (const [a, b] of links) {
      if (reached.has(a)) reached.add(b)
      if (reached.has(b)) reached.add(a)
    }
  }
  return reached.size
}
~~~

### Test cases

~~~json
[
  [[[["A","B"],["B","C"],["C","D"]],"A",1],2],
  [[[["C","D"],["B","C"],["A","B"]],"A",2],3],
  [[[["A","B"]],"A",0],1],
  [[[["A","B"],["C","D"]],"A",20],2],
  [[[],"X",3],1]
]
~~~

### Hint

Read membership from the old set and write discovered stops into a new one. Compare their sizes only after inspecting all links.

### Solution

~~~js
function reachableCount(links, start, limit) {
  let reached = new Set([start])
  for (let k = 0; k < limit; k++) {
    const next = new Set(reached)
    for (const [a, b] of links) {
      if (reached.has(a)) next.add(b)
      if (reached.has(b)) next.add(a)
    }
    if (next.size === reached.size) break
    reached = next
  }
  return reached.size
}
~~~

This implementation mirrors the induction step. Each iteration freezes the set of eligible origins. All the new destinations must wait for the following round before expanding their own neighbors.

On a chain listed in forward order, the starter could travel all the way to D in one pass. Reversing the list can make it pass by accident. The two versions of the chain are useful regression tests. A result that depends on file order contradicts the mathematical definition.

For a planner that answers many requests, consider saving the sets from intermediate rounds. A request for one change can reuse R₂, while a direct-only request can reuse R₁. Invalidate the stored sets whenever the map changes.
