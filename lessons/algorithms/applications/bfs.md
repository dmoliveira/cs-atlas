# How many shortest routes reach the same destination?

A campus map has two-way links A–B, A–C, B–D, C–D, C–E, D–F and E–F. A traveler starts at A. A breadth-first search can find a shortest journey to F. A planner also wants to know how many distinct shortest journeys exist.

Begin with distance zero and count one at A. The count represents the empty journey, which can be extended along each outgoing edge. Discover B and C at distance one. Both have count one.

At distance two, B can reach D. C can also reach D and can reach E. The first discovery of D determines its distance. The second adds another equally short way to get there. D now has count two, and E has count one.

~~~text
Stop    Distance    Shortest journeys
 A          0               1
 B          1               1
 C          1               1
 D          2               2
 E          2               1
 F          3               3
~~~

Every shortest route to F comes from D or E. Extending the two routes to D gives two routes to F. Extending the one route to E gives the third. The final edge identifies which group the journey belongs to, so the groups do not overlap.

A visited flag alone is enough to avoid duplicate queue entries. It is insufficient for counting paths. Retain the distance and update the count when another edge reaches a vertex at its already known shortest distance.

### Predict

Add the link B–E to the original map. Enter the shortest distance from A to F and the number of shortest journeys.

### Hint

Recompute the counts at D and E. Both still lie in the second layer.

### Answer

**3, 4**. B and C can each reach both D and E. Each of those stops now has two shortest ways to arrive, and each has one link to F.

## Why must the count wait for a whole layer?

Consider the original graph. If B enters the queue before C, processing B discovers D. Processing C must still happen before D is removed for expansion. This is the key property of a first-in, first-out queue.

At the moment D is enqueued, its count is one. By the time D is removed, the count has reached two. A program that expands D immediately upon discovery might send only one contribution to F. The order would resemble a depth-first traversal and the count would be wrong.

The invariant is that all vertices at distance k are removed before any vertex at distance k + 1. It holds initially at the origin. Processing a layer appends its newly discovered neighbors behind any remaining members of that layer. The same reasoning applies to every next layer.

It follows that a shortest-path count is complete when the vertex is removed from the queue. For a query asking only for distance, you can stop at first discovery. For a query asking for the number of shortest paths, wait until the destination is removed or its previous layer has finished.

This argument assumes each edge costs one unit. A longer path in hops could become cheaper in travel time if some links had different costs. In that case the order of expansion must reflect the cost model.

### Predict

In the original graph, can a planner safely report the count for F immediately when D first discovers it?

### Hint

Look at the other stop in the same layer as D. Has it contributed its routes yet?

### Answer

**no**. F initially receives the two paths through D. E still has a shortest path to contribute. Waiting until F is removed ensures that both contributions have arrived.

## Count shortest routes from an adjacency list

Write `shortestCount(graph, start, end)`. The input is a simple graph with vertices numbered from zero. Each row lists the neighbors of its vertex, without duplicates. Return [distance, count] or [−1, 0] for an unreachable destination. Assume the counts fit within exact JavaScript integers.

### Starter

~~~js
function shortestCount(graph, start, end) {
  const dist = graph.map(() => -1)
  const queue = [start]
  dist[start] = 0
  for (let i = 0; i < queue.length; i++) {
    const u = queue[i]
    for (const v of graph[u]) {
      if (dist[v] !== -1) continue
      dist[v] = dist[u] + 1
      queue.push(v)
    }
  }
  return [dist[end], dist[end] === -1 ? 0 : 1]
}
~~~

### Test cases

~~~json
[
  [[[[1,2],[0,3],[0,3],[1,2]],0,3],[2,2]],
  [[[[1],[0],[]],0,2],[-1,0]],
  [[[[]],0,0],[0,1]],
  [[[[1,2],[0,2],[0,1]],0,2],[1,1]],
  [[[[1,2],[0,3],[0,3,4],[1,2,5],[2,5],[3,4]],0,5],[3,3]]
]
~~~

### Hint

Enqueue each vertex once. Add a predecessor’s count whenever the edge advances exactly one distance layer, including on first discovery.

### Solution

~~~js
function shortestCount(graph, start, end) {
  const dist = graph.map(() => -1)
  const ways = graph.map(() => 0)
  const queue = [start]
  dist[start] = 0
  ways[start] = 1
  for (let i = 0; i < queue.length; i++) {
    const u = queue[i]
    for (const v of graph[u]) {
      if (dist[v] === -1) {
        dist[v] = dist[u] + 1
        queue.push(v)
      }
      if (dist[v] === dist[u] + 1) ways[v] += ways[u]
    }
  }
  return [dist[end], ways[end]]
}
~~~

The queue contains each reached vertex once. Each adjacency entry is inspected once when its source is expanded. Initializing the arrays and scanning the graph takes time proportional to the number of vertices plus edges.

Test a triangle. A two-edge detour exists, but there is only one shortest route along the direct edge. Counting all paths through previously discovered neighbors would incorrectly add the detour.

## Add a link that makes old shortest paths obsolete

A campus route finder uses a row of neighbors for each numbered stop. The starting stop is zero and the destination is four. Stop zero initially has two direct neighbors, one and two. Both can reach three, which connects to four.

In the original map the two shortest routes are 0–1–3–4 and 0–2–3–4. Adding a link from one to four gives a shorter route. The earlier pair of paths remains available, but it no longer belongs in the shortest-path count.

The next trial adds a second shortcut through two. Finally a direct edge from zero to four makes every longer route irrelevant to the count.

Keep distance and multiplicity together when interpreting the output. More links can give more alternatives without increasing the number of shortest routes.

### Inputs

~~~json
[
  ["Two long routes",[[[1,2],[0,3],[0,3],[1,2,4],[3]],0,4]],
  ["Shortcut through one",[[[1,2],[0,3,4],[0,3],[1,2,4],[1,3]],0,4]],
  ["Two shortcuts",[[[1,2],[0,3,4],[0,3,4],[1,2,4],[1,2,3]],0,4]],
  ["Direct edge",[[[1,2,4],[0,3,4],[0,3,4],[1,2,4],[0,1,2,3]],0,4]]
]
~~~

### Predict

How many times does the shortest distance decrease across consecutive trials?

### Hint

Compare the first output component in each row with the preceding row.

### Answer

**2**. The distance changes from three to two, stays two, then falls to one. The third trial changes only the multiplicity.

### Observations

~~~json
[
  [[3,2],"Both three-link routes pass through stop three."],
  [[2,1],"The new route through one alone attains the smaller distance."],
  [[2,2],"Both neighbors of zero now reach the destination in one more link."],
  [[1,1],"The single direct link beats every route through a neighbor."]
]
~~~

### Transfer

In the original map remove the link from three to four. What should the output be? Then add links from one and two to four. Explain which counts the algorithm should retain.

### Worked solution

Removing the only entrance to four makes it unreachable, giving [−1, 0]. Adding the two new links gives two paths of length two. Stop three still has two ways to reach it from zero, but neither contributes to the new destination count. The answer is [2, 2].
