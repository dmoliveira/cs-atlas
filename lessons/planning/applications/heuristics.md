# Guide a robot toward a pickup before the destination

A delivery robot begins at (0, 0), must collect a parcel at (4, 0) and must finish at (0, 2). Each move travels one grid unit horizontally or vertically. The parcel is collected on arrival.

The direct Manhattan distance from start to destination is two. This lower bound ignores the required detour. A search using it may spend time exploring locations near the destination even when the robot has no parcel.

Before pickup, use the distance from the current location to the pickup plus the distance from pickup to destination. For the starting position this is 4 + 6 = 10. After pickup, use only the distance to the destination.

Every successful route has a prefix reaching the pickup and a suffix reaching the destination. Removing all walls can shorten either part. Summing the two unobstructed distances gives a lower bound on the whole remaining route.

At (3, 0) without the parcel, the estimate is seven. The next move to (4, 0) collects it and changes the estimate to six. The estimate drops by exactly one, matching the cost of the move.

This property also holds for other moves because a single grid step can reduce Manhattan distance by at most one. The heuristic is consistent across the pickup transition.

### Predict

At (1, 1) without the parcel, what is the required-pickup lower bound in moves?

### Hint

The first segment needs three horizontal steps and one vertical step. Add the six steps from pickup to destination.

### Answer

**10**. The two unobstructed distances are four and six.

## Use a wall to strengthen the estimate

Place a wall along x = 2 from y = −2 through y = 2 inclusive. The grid extends beyond the wall at both ends. A route from the start to the pickup must cross x = 2 at y = 3 or higher, or at y = −3 or lower.

The shortest approach to the pickup needs four horizontal steps and six vertical steps, for ten. From pickup to destination the shortest return crosses at y = 3, requiring four horizontal and four vertical steps, for eight.

The exact distance is therefore eighteen. The estimate of ten remains valid but leaves eight extra moves unexplained. A stronger heuristic can precompute actual distances from the pickup and the destination by running breadth-first searches on the static grid.

The precomputation costs time and memory. If many assignments reuse the same map, that cost may be shared. If walls change between searches, stored distances may become invalid and need to be recomputed.

### Predict

With the wall in place, how many more moves does the shortest route require than the unobstructed estimate from the start?

### Hint

Compare the total of the two wall-aware segments with the original sum.

### Answer

**8**. The shortest route has length eighteen, eight more than the lower bound of ten.

## Estimate the remaining travel for up to two pickups

Implement `estimate(position, pickups, goal)` for integer [x, y] locations and zero, one or two remaining pickups. The robot may visit them in any order. Return the shortest unobstructed four-direction route length through all remaining pickups to goal. A pickup at the current position costs no extra move.

### Starter

~~~js
function estimate(position, pickups, goal) {
  return Math.abs(position[0] - goal[0]) + Math.abs(position[1] - goal[1])
}
~~~

### Test cases

~~~json
[
  [[[0,0],[[4,0]],[0,2]],10],
  [[[1,1],[[4,0]],[0,2]],10],
  [[[0,0],[[3,0],[1,0]],[4,0]],4],
  [[[0,0],[[1,0],[0,2]],[2,2]],6],
  [[[1,1],[],[4,0]],4],
  [[[0,0],[[0,0],[2,2]],[0,0]],8]
]
~~~

### Hint

Compute the route length for each possible order. With two pickups the middle segment has the same length in both orders.

### Solution

~~~js
function estimate(position, pickups, goal) {
  function distance(a, b) {
    return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])
  }
  if (pickups.length === 0) return distance(position, goal)
  const [a, b] = pickups
  if (pickups.length === 1) return distance(position, a) + distance(a, goal)
  const firstA = distance(position, a) + distance(a, b) + distance(b, goal)
  const firstB = distance(position, b) + distance(b, a) + distance(a, goal)
  return Math.min(firstA, firstB)
}
~~~

The two possible orders cover every successful route with two pickups. Taking the minimum keeps the estimate valid even when the nearer pickup would be a poor first choice. The bound can only be too small when walls force extra travel.

Compare A* using this estimate with breadth-first search on the same map. Check that the optimal costs agree before comparing the number of states expanded.
