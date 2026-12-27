# Visit two pickups in either order

A courier starts at S, collects one parcel at A and another at B, and returns to S. The three locations are joined by two bidirectional corridors, S–A and S–B. Moving along a corridor costs one. A parcel is collected automatically on arrival at its location.

The shortest trip is S, A, S, B, S or the reverse order. Marking S visited on the first step would prevent either solution. Marking S visited once more after collecting any parcel would also lose the distinction between which pickup remains.

Give each parcel one bit. Zero means neither is collected, one means A, two means B and three means both. Combine the current location with this mask.

~~~text
Step    Location    Mask    Meaning
 0         S          0      neither
 1         A          1      A only
 2         S          1      A only
 3         B          3      both
 4         S          3      both, at destination
~~~

At the second visit to S the route through B can finish the assignment. The state reached by visiting B first would instead need A. After both pickups, the order no longer matters. The goal and legal moves agree for either history.

The state model allows the search to merge equivalent histories without discarding a useful change in the set of completed tasks.

### Predict

The robot visits B first and returns to S. Enter the mask at that return and the minimum number of moves still needed.

### Hint

B alone sets the second bit. The remaining trip goes to A and back.

### Answer

**2, 2**. The robot has only B and needs two more corridor moves to collect A and return.

## Estimate the number of states before searching

With twelve locations and two parcels, each location can occur with four masks. That gives an upper bound of 48 states. Some combinations are impossible. For instance, arriving at A automatically collects its parcel, so A with mask zero or two cannot be reached.

If a third parcel is added, the number of masks doubles to eight. With six parcels it becomes 64. The growth comes from the number of subsets of tasks that might be complete.

Now require a fixed pickup order. The completed set must be an initial segment of that order. For six ordered parcels, only seven possibilities remain, from none through all six. The state can record how many have been collected.

These bounds guide the choice of search method and memory allocation. A more compact representation is safe when it preserves every distinction that affects future actions or the goal.

### Predict

For twelve locations and six parcels in a fixed order, what is the upper bound on the number of states?

### Hint

There are seven possible progress counts for the six ordered tasks.

### Answer

**84**. Multiply the twelve locations by seven progress values.

## Find a shortest delivery route with two pickups

Write `delivery(graph, start, a, b, goal)` for a directed adjacency list indexed from zero. Each move costs one. Collect parcels automatically on visiting a and b, including the starting position. Return the minimum number of moves to reach goal with both parcels, or null if impossible. The pickup locations are distinct.

### Starter

~~~js
function delivery(graph, start, a, b, goal) {
  return start === goal ? 0 : null
}
~~~

### Test cases

~~~json
[
  [[[[1,2],[0],[0]],0,1,2,0],4],
  [[[[1],[2],[3],[]],0,1,2,3],3],
  [[[[1],[2],[]],0,0,1,2],2],
  [[[[1],[0],[]],0,1,2,0],null],
  [[[[1,2],[3],[1],[2]],0,1,2,3],3],
  [[[[1],[0]],0,0,1,1],1]
]
~~~

### Hint

Use breadth-first search on pairs of location and mask. Update the mask before checking whether a successor has already been visited.

### Solution

~~~js
function delivery(graph, start, a, b, goal) {
  function collect(place, mask) {
    if (place === a) return mask | 1
    if (place === b) return mask | 2
    return mask
  }
  const initial = collect(start, 0)
  const queue = [[start, initial, 0]]
  const seen = new Set([4 * start + initial])
  for (let i = 0; i < queue.length; i++) {
    const [place, mask, moves] = queue[i]
    if (place === goal && mask === 3) return moves
    for (const next of graph[place]) {
      const updated = collect(next, mask)
      const key = 4 * next + updated
      if (seen.has(key)) continue
      seen.add(key)
      queue.push([next, updated, moves + 1])
    }
  }
  return null
}
~~~

Multiplying the location index by four leaves space for the four possible masks. The queue processes states in nondecreasing move count. The first goal state reached therefore gives a shortest route.

For the project, compare the number of visited states with four times the number of locations. Revisit the same square with different masks and confirm that a permanently blocked corridor can make a goal unreachable.

## Test whether a one-way shortcut makes delivery possible

A courier starts at junction zero. Two corridors lead to pickup locations one and two. Each pickup has an exit to junction three, and junction three leads to the destination at four.

The first map offers a route from the start to either pickup and then to the destination. It gives the courier no way to reach the other pickup afterward. A shortest-path search that checks each parcel separately could miss this problem.

Add a single directed corridor in three different places. A return to the start allows the courier to visit the other branch. A return directly to a pickup can save a move. A link between the two pickup locations can save another.

For each map, trace the courier’s parcel mask on every visit to junction three. The first visit may carry just one parcel. The second can carry both, so the search must admit that later state.

### Inputs

~~~json
[
  ["Separate branches",[[[1,2],[3],[3],[4],[]],0,1,2,4]],
  ["Return to the start",[[[1,2],[3],[3],[4,0],[]],0,1,2,4]],
  ["Return to pickup one",[[[1,2],[3],[3],[4,1],[]],0,1,2,4]],
  ["Link the pickups",[[[1,2],[3,2],[3],[4],[]],0,1,2,4]]
]
~~~

### Predict

In the third trial, how many moves remain when the courier first reaches junction three carrying parcel two alone?

### Hint

The courier still needs to visit pickup one, return to junction three and then reach the destination.

### Answer

**3**. The remaining route is 3 → 1 → 3 → 4. The two visits to junction three have different masks.

### Observations

~~~json
[
  [null,"Each pickup can reach the destination, but neither can reach the other. No complete delivery exists."],
  [6,"The route 0 → 1 → 3 → 0 → 2 → 3 → 4 revisits zero with one parcel and three with both."],
  [5,"Collecting parcel two first lets the courier use 3 → 1 to reach the other pickup in one move."],
  [4,"The new edge 1 → 2 gives a four-move route without revisiting a junction."]
]
~~~

### Transfer

In the first map, add an edge from the destination at four back to pickup two. Find the shortest delivery route. What can go wrong if the search stops at the first visit to the destination?

### Worked solution

Use 0 → 1 → 3 → 4 → 2 → 3 → 4, for six moves. The first visit to four carries only parcel one. Its only outgoing edge leads to two, where the second parcel is collected. Starting at pickup two would leave the courier unable to reach one. The search must test both location and mask before declaring success.
