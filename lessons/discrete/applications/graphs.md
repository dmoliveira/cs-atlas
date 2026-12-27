# Which connections survive a stop closure?

A campus map contains stops A through F. The seven two-way links are A–B, B–C, C–D, D–E, E–F, F–A and B–E. The first six form a ring. The extra link joins opposite sides.

Draw the ring first. Mark each link with a tick at both ends. Four stops have two ticks and B and E have three, giving 14 ticks and seven links. This verifies the count against the degree sum. A missing link or a link entered twice would change the sum, though two compensating errors could still go undetected.

For a passenger leaving A, the immediate choices are B and F. In a second step, B can reach C and E, while F can reach E. Mark the new stops only once, even though E appears twice. At most two links reach B, F, C and E. Stop D needs at least three.

~~~text
Distance from A     Stops first reached
       0            A
       1            B, F
       2            C, E
       3            D
~~~

This is a shortest-path argument in an unweighted graph. If a stop had a shorter route, it would have appeared in an earlier layer when all neighbors of the preceding layer were inspected. The route to E is not unique. Both A–B–E and A–F–E have two links.

The distinction matters when evaluating resilience. Deleting B–E destroys one route to E. It leaves the other. A report that stores only one route may declare a trip impossible until it recomputes the alternative.

### Predict

On the original map, how many other stops can B reach within two links?

### Hint

First mark the three neighbors of B. Expand each of them once and remove B from the result.

### Answer

**5**. B has neighbors A, C and E. A gives F, C gives D and E gives both. All five other stops are reachable.

## Measure the cost of losing a shortcut

Compare the map with and without the B–E link. In the ring alone, every stop can reach four others in at most two steps. The opposite stop requires three. Counting these four choices from each of six starts gives 24 ordered requests. Dividing by two gives 12 unordered pairs.

With the shortcut, B and E become reachable in one step. A and D still require three, as do C and F. The two new sets of neighbors of B and E also give second routes to some destinations already reachable. For example, A can use B to reach E without using F.

One direct link has improved exactly one previously rejected pair under the two-link policy. It also changed travel options for several accepted pairs. A simple count of successful pairs cannot capture the additional redundancy.

Now close stop B itself. Remove the stop and all three of its incident edges. The remaining graph is the chain A–F–E–D–C. It is still connected, yet only adjacent stops and pairs two positions apart meet the one-change limit.

This distinction is useful for service notices. Being connected guarantees some route between each pair. It says nothing about whether a particular limit on transfers is met.

### Predict

After B closes, how many unordered pairs among the five remaining stops can travel in at most two links?

### Hint

On a line of five stops, count pairs separated by one position and pairs separated by two positions.

### Answer

**7**. There are four adjacent pairs and three pairs at distance two. The other three of the ten possible pairs need longer journeys.

## Build the set of destinations within two links

Write `nearby(links, start)` for an array of undirected pairs of distinct stop names. Return the number of distinct other stops reachable by one or two links. A stop absent from the link list has no neighbors.

### Starter

~~~js
function nearby(links, start) {
  const found = new Set()
  for (const [a, b] of links) {
    if (a === start) found.add(b)
    if (b === start) found.add(a)
  }
  return found.size
}
~~~

### Test cases

~~~json
[
  [[[],"A"],0],
  [[[["B","A"],["B","C"],["C","D"]],"A"],2],
  [[[["A","B"],["A","C"],["B","C"]],"A"],2],
  [[[["A","B"],["B","D"],["C","D"],["A","C"]],"A"],3],
  [[[["A","B"],["C","D"]],"E"],0]
]
~~~

### Hint

Keep the first layer fixed while finding the second. Growing the same set you are using to decide eligibility can admit a third link.

### Solution

~~~js
function nearby(links, start) {
  const first = new Set()
  for (const [a, b] of links) {
    if (a === start) first.add(b)
    if (b === start) first.add(a)
  }
  const reached = new Set(first)
  for (const [a, b] of links) {
    if (first.has(a)) reached.add(b)
    if (first.has(b)) reached.add(a)
  }
  reached.delete(start)
  return reached.size
}
~~~

The first scan finds exactly the neighbors of the origin. The second finds exactly the neighbors of that fixed set. Some of those are already in the first layer, and the start may also reappear. The final set operation removes the origin. Each link participates in only two scans.

Run the chain test mentally with a single growing set. Processing B–C could add C just before inspecting C–D, allowing a third step. A different order of edges could hide the fault. Reordering a map file should preserve reachability, so include a shuffled copy in your project audit.

## Distinguish a shortcut from a new destination

A student starts at the gate G. The existing route goes through Hall H and Park P to the lab L. All links run in both directions. The planner displays the number of other stops within two links of G.

A proposal adds a direct link from G to P. A second proposal instead connects H to L. The first change makes Park even closer. The second provides a new way to reach the lab.

Trace the immediate neighbors of G, then collect their neighbors. Mark a stop only once, even if two different routes reach it. Compare the two changes with the original map and with the map containing both changes.

An extra edge can affect travel time, route choice and the count of reachable destinations in different ways. This screen reports only the last quantity.

### Inputs

~~~json
[
  ["Original corridor",[[["G","H"],["H","P"],["P","L"]],"G"]],
  ["Skip Hall",[[["G","H"],["H","P"],["P","L"],["G","P"]],"G"]],
  ["Skip Park",[[["G","H"],["H","P"],["P","L"],["H","L"]],"G"]],
  ["Both shortcuts",[[["G","H"],["H","P"],["P","L"],["G","P"],["H","L"]],"G"]]
]
~~~

### Predict

How many additional stops are reachable with both shortcuts compared with the original corridor?

### Hint

Compare the first and last output. Count destinations rather than paths.

### Answer

**1**. The lab is the only new destination. Either shortcut is sufficient, so the improvement from adding both is still one.

### Observations

~~~json
[
  [2,"Hall and Park are within two links. The lab is three links away."],
  [3,"The new link reaches Park directly. The lab is now two steps away."],
  [3,"The lab becomes reachable through Hall in two links."],
  [3,"Two different routes reach the lab, but it counts once."]
]
~~~

### Transfer

The planner now measures the number of stops that remain within two links after any single link fails. For the map with both shortcuts, can the three other stops still be reached after every single failure?

### Worked solution

Yes. Hall and Park each have a direct link to G and a two-step alternative via the other stop. The lab has two paths G–H–L and G–P–L that share no links. Losing one link cannot destroy both. This resilience is visible in a failure test even though the ordinary reachability count stayed at three.
