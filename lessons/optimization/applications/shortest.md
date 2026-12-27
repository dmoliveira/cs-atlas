# Count the cheapest routes between two talks

A conference spans several buildings. Treat each walkway as a directed edge with a positive travel time. A student wants to know whether a delay on one walkway will affect every cheapest route to the next talk.

~~~text
Walkway    Minutes
S to A        2
S to B        1
B to A        1
A to T        3
B to T        4
S to T        8
~~~

Start at S with distance zero and one way to reach it. The first relaxation gives A distance two, B distance one and T distance eight. Each has one known route.

Process B next. Its edge to A produces another route of cost two, matching the best distance. A now has two cheapest routes. The edge to T produces cost five, replacing eight. T’s new count is one.

Process A. Its edge to T also produces five. Both cheapest ways to A can use this edge, so T’s count increases by two to three. The routes are S–B–T, S–A–T and S–B–A–T.

When a relaxation improves a distance, replace the old count. When it ties, add the predecessor’s count. Positive travel times ensure that every predecessor on a cheapest route has strictly smaller distance, so it is processed before the destination.

### Predict

If the direct edge from S to T takes five minutes, enter the cheapest travel time and the number of cheapest routes.

### Hint

The direct edge joins the three routes already costing five.

### Answer

**5, 4**. The new route ties the previous minimum, so its count adds one.

## Check whether a walkway is essential

Return to the original graph. The edge from A to T belongs to two of the three cheapest routes. Removing it leaves the route via B at the same cost, so the minimum travel time stays five.

Now suppose B to T is also closed. The direct edge is the only route left, costing eight. Looking at one chosen predecessor tree would never show the full set of alternatives.

For a larger graph, count cheapest routes from S to each vertex and from each vertex to T using the reversed graph. An edge u → v of cost w belongs to a cheapest route exactly when the distance to u plus w plus the distance from v to T equals the total minimum.

When this equality holds, multiply the two counts. Every cheapest prefix and suffix can be joined at that edge. With strictly positive costs, a repeated vertex would allow a cycle to be removed to make the walk cheaper, contradicting minimality.

### Predict

In the original graph, how many of the three cheapest routes use the edge S to B?

### Hint

From B you can either go straight to T or pass through A at the same total cost.

### Answer

**2**. Both S–B–T and S–B–A–T begin with that edge.

## Find the distance and multiplicity of a shortest route

Implement `routes(n, edges)` for a small directed graph with vertices numbered from zero through n − 1. Each edge is [from, to, positive integer cost]. Start at zero and finish at n − 1. Return [minimum distance, number of minimum routes], or [null, 0] when unreachable. Distinct edges count separately.

### Starter

~~~js
function routes(n, edges) {
  if (n === 1) return [0, 1]
  const direct = edges.find(([u, v]) => u === 0 && v === n - 1)
  return direct ? [direct[2], 1] : [null, 0]
}
~~~

### Test cases

~~~json
[
  [[4,[[0,1,2],[0,2,1],[2,1,1],[1,3,3],[2,3,4],[0,3,8]]],[5,3]],
  [[3,[[0,2,10],[0,1,1],[1,2,2]]],[3,1]],
  [[3,[[0,1,2],[1,0,2]]],[null,0]],
  [[1,[]],[0,1]],
  [[2,[[0,1,3],[0,1,3],[0,1,5]]],[3,2]],
  [[4,[[0,1,1],[0,2,1],[1,3,2],[2,3,2]]],[3,2]]
]
~~~

### Hint

Repeatedly select the unsettled vertex with the smallest finite distance. On a shorter path replace the count. On an equal path add the count.

### Solution

~~~js
function routes(n, edges) {
  const distance = Array(n).fill(Infinity)
  const count = Array(n).fill(0)
  const done = Array(n).fill(false)
  distance[0] = 0
  count[0] = 1
  for (let step = 0; step < n; step++) {
    let u = -1
    for (let v = 0; v < n; v++) {
      if (!done[v] && (u === -1 || distance[v] < distance[u])) u = v
    }
    if (distance[u] === Infinity) break
    done[u] = true
    for (const [from, v, cost] of edges) {
      if (from !== u) continue
      const candidate = distance[u] + cost
      if (candidate < distance[v]) {
        distance[v] = candidate
        count[v] = count[u]
      } else if (candidate === distance[v]) {
        count[v] += count[u]
      }
    }
  }
  return [Number.isFinite(distance[n - 1]) ? distance[n - 1] : null, count[n - 1]]
}
~~~

With positive edge costs, a minimum route to a vertex can use only predecessors settled earlier. Equal-distance vertices may be processed in either order. This property is essential for the counting rule.

The direct implementation scans every edge for each settled vertex. Grouping edges by origin lets the loop inspect just the outgoing edges. Check the result on the conference example with one walkway removed at a time.

## Find when a shortcut replaces several equally good routes

A campus map has five junctions numbered zero through four. Two paths lead from zero to junction three. One goes through junction one and the other through junction two. Each of those paths costs four.

A corridor from three to the destination costs three. There is also a direct route from one to four costing five. Before adding a new shortcut, three routes tie at total cost seven.

A planner proposes a direct edge from zero to four and varies its cost. The first route discovered by the algorithm may use this edge because it starts at zero. Later relaxations can replace the tentative distance and its count.

Watch the count at the destination. An equal-cost arrival adds the number of ways to reach its predecessor. A strictly shorter arrival discards every previously counted route to that destination.

### Inputs

~~~json
[
  ["No shortcut",[5,[[0,1,2],[0,2,2],[1,3,2],[2,3,2],[3,4,3],[1,4,5]]]],
  ["Shortcut costs eight",[5,[[0,1,2],[0,2,2],[1,3,2],[2,3,2],[3,4,3],[1,4,5],[0,4,8]]]],
  ["Shortcut costs seven",[5,[[0,1,2],[0,2,2],[1,3,2],[2,3,2],[3,4,3],[1,4,5],[0,4,7]]]],
  ["Shortcut costs six",[5,[[0,1,2],[0,2,2],[1,3,2],[2,3,2],[3,4,3],[1,4,5],[0,4,6]]]]
]
~~~

### Predict

In the seven-cost shortcut trial, how many of the shortest routes pass through junction one?

### Hint

From junction one, consider the corridor through three and the bypass to four separately.

### Answer

**2**. The paths 0 → 1 → 3 → 4 and 0 → 1 → 4 both cost seven. The remaining two routes avoid junction one.

### Observations

~~~json
[
  [[7,3],"Two routes pass through three and one goes directly from one to four."],
  [[7,3],"The first tentative distance of eight is replaced by seven. The expensive edge contributes no shortest route."],
  [[7,4],"The shortcut ties the previous minimum and adds one more route."],
  [[6,1],"Every indirect path costs at least seven. The direct edge is now the only minimum."]
]
~~~

### Transfer

Return to the graph without the shortcut. Add a second distinct corridor from three to four with the same cost of three. What minimum and route count should the program return? Why does adding one edge create more than one route?

### Worked solution

The minimum remains seven. There are two ways to reach three at cost four and two distinct corridors to finish, giving four routes through three. The bypass through one contributes one more, for a count of five. The new edge extends each shortest prefix to three separately.
