# Which train route uses the fewest stops?

A visitor wants to reach the museum from the airport with the fewest station-to-station rides. Different routes can join and split again. Some stations form a loop. Trying every possible walk could keep the visitor on that loop forever. How can you know the length of the best route before exploring every alternative?

## Expand the map in layers

Treat each station as a vertex and each direct ride as an edge. Assign the airport distance zero. Every station directly connected to it is one ride away. Any station reached from that first group and still unseen is two rides away. Continue one layer at a time. A **breadth-first search** uses a first-in, first-out queue to preserve this order without keeping a separate list for every layer.

Give a station a distance when it first enters the queue. Also record the station you came from as its parent. A station may have several neighbors offering a route. Marking it immediately prevents the later offers from adding repeated work or replacing the chosen parent.

~~~js
function routes(graph, start) {
  const queue = [start]
  const distance = new Map([[start, 0]])
  const parent = new Map()
  for (let head = 0; head < queue.length; head++) {
    const here = queue[head]
    for (const next of graph.get(here) ?? []) {
      if (distance.has(next)) continue
      distance.set(next, distance.get(here) + 1)
      parent.set(next, here)
      queue.push(next)
    }
  }
  return { distance, parent }
}
~~~

~~~try
// Reverse the neighbor order at A. Which parent changes? Does the shortest distance change with it?
const graph = new Map([
  ['A', ['B','C']], ['B', ['D']], ['C', ['D']]
])
const paths = routes(graph, 'A')
console.log([...paths.distance], [...paths.parent])
~~~

Advancing an index leaves processed entries in the array but avoids shifting the entire queue. Each reachable station enters once. An unreachable station never gets a distance. Use a presence check because zero is already a meaningful answer for the start.

## Explain why the first discovery is final

Every distance label comes from a real route. The parent link leads to a station whose label is exactly one smaller. Following those links must eventually reach the start. This shows a route of the recorded length exists. It leaves a second question. Could there be a shorter one?

When you process a station at distance d, newly discovered neighbors get distance d + 1 and join the back. All waiting stations at distance d are processed before any at d + 1. A shorter route to a new station would have a penultimate station in an earlier layer. That earlier station would already have discovered it, contradicting its unseen status.

With adjacency lists, processing each reachable vertex once and inspecting each reachable edge a bounded number of times costs O(V + E) for V vertices and E edges. The guarantee concerns the number of edges. If a slow direct ride takes longer than two short rides, the route with fewer rides can arrive later.

## Reconstruct a route through a diamond

The two-way rides are A–B, A–C, B–D, C–D, C–E, D–F and E–F. Start at A and inspect neighbors alphabetically. Predict which parent F will receive. The left end of the queue is served first.

| Process | Newly seen | Queue after | Parent records added |
| --- | --- | --- | --- |
| A | B, C | B C | B←A, C←A |
| B | D | C D | D←B |
| C | E | D E | E←C |
| D | F | E F | F←D |
| E | None | F | None |
| F | None | Empty | None |

Follow F to D, then B, then A. Reverse that sequence for the visitor, A → B → D → F. The three rides agree with F’s distance. A → C → E → F is equally short. Changing neighbor order may change the parent chain while preserving the minimum distance.

## The shortcut that explores too deeply

A student replaces the queue with a stack, still marking each station at discovery. The graph has rides S–X, S–A, A–B, B–T and X–T. The student pushes X first and A second.

1. Even with the stack, all one-ride stations will be processed before any two-ride station.
2. B is processed before X and discovers T at distance three.
3. The first discovery of T therefore gives the minimum ride count.

### Feedback

1. **First error.** The stack pops A first and puts its neighbor B above X. B is two rides away, but X is only one ride away. Reversing the removal rule loses the layer order.
2. That is exactly the stack’s trace. It provides a counterexample to the earlier claim about layer order.
3. A path through X reaches T in two rides. Marking at discovery is safe for this shortest-path claim only when the frontier ensures the required ordering.

## Find the nearest help desk for every station

Return to the diamond graph. Both B and E have help desks. Find each station’s minimum distance to either desk using a single search. Give the initial queue and labels, compute the layers, and explain why the result agrees with taking the minimum of two separate searches. What should the map show for an isolated station G?

### Hint

Start with both desks in layer zero. Imagine every route beginning at whichever desk is closer to its destination.

### Solution

Initialize the queue to [B, E] with both distances zero and both marked. B discovers A and D at one. E discovers C and F at one. Layer one now contains every remaining station in the connected component, so no further distance is assigned. G stays unmarked and should be displayed as unreachable.

The first-discovery argument still works because the initial queue contains an entire layer of equal distance. Each parent chain leads to one of the desks, and a shorter route from either desk would have passed through an earlier processed layer. The result is the smaller of the two possible distances. For a one-way map, reverse the arrows first if travelers need routes toward the desks.
