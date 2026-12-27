# Verify a route independently of the search algorithm

A campus team has written a fastest-path planner. A reviewer needs a small acceptance test that can detect a broken itinerary even if the planner reports the expected total.

Use this directed map, with minutes as the edge costs.

~~~text
Gate → Quad       4     open
Quad → Library    3     open
Gate → Library    9     open
Library → Lab     2     closed
Gate → Lab        8     open
~~~

A query from Gate to Library has two feasible choices. The route via Quad takes seven minutes. The direct route takes nine. Enumerating both paths gives an independent expected minimum of seven.

The planner returns [Gate, Quad, Library] and reports seven. Check the endpoints first. Then look up each consecutive pair in the open map and sum its times. Finally compare that sum with both the reported duration and the independently established minimum.

A route from Gate to Lab via Quad and Library would take nine minutes if the closed link were usable. It should fail the link check before the reviewer evaluates its numerical score. The direct eight-minute route is the valid alternative.

That sequence of checks gives a useful failure report. It can distinguish an illegal path from a correct path whose displayed sum is wrong or whose search missed a shorter route.

### Predict

Close Quad → Library and leave every other edge unchanged. What is the minimum travel time from Gate to Library in minutes?

### Hint

The route through Quad no longer reaches the library. Check the direct connection.

### Answer

**9**. Gate → Library is the only remaining feasible route.

## Specify what counts as a correct answer

Keep Quad → Library closed. Add an open edge from Lab to Library costing one minute. The new path via Lab takes nine minutes. It now ties the direct route.

A test that demands the literal sequence [Gate, Library] would reject a valid fastest answer. A better contract for this requirement accepts any legal itinerary with total time nine. If the product promises fewer transfers among ties, add an explicit secondary rule to the test.

Now consider a query from Library to Gate. Directed links cannot be traversed backward. The correct result is an explicit unreachable outcome. An empty path returned as an ordinary successful itinerary would hide the difference between no route and a journey requiring zero moves.

For a request from Gate to Gate, a one-stop path and duration zero are correct. Include both boundary cases in the hand-solved test map.

### Predict

With Quad → Library closed and Lab → Library open, how many distinct fastest routes from Gate to Library satisfy the time-only contract?

### Hint

Compare the direct route and the one through Lab.

### Answer

**2**. Both routes cost nine minutes and their individual links are open.

## Audit a candidate itinerary against a reference answer

Implement `audit(edges, origin, destination, path, reported, optimal)`. Each edge is [from, to, minutes] with no duplicate directed pair. Only open edges are supplied. A path is an array of stop names or null. The independently verified minimum optimal is a number or null for unreachable. Return true only if the reported result satisfies the time-only contract. An unreachable result requires both path and reported to be null.

### Starter

~~~js
function audit(edges, origin, destination, path, reported, optimal) {
  return reported === optimal
}
~~~

### Test cases

~~~json
[
  [[[["G","Q",4],["Q","L",3],["G","L",9]],"G","L",["G","Q","L"],7,7],true],
  [[[["G","Q",4],["G","L",9]],"G","L",["G","Q","L"],7,9],false],
  [[[["G","L",9],["G","B",8],["B","L",1]],"G","L",["G","B","L"],9,9],true],
  [[[["G","L",9]],"G","L",["L","G"],9,9],false],
  [[[],"G","G",["G"],0,0],true],
  [[[],"G","L",null,null,null],true],
  [[[],"G","L",[],null,null],false],
  [[[["G","L",9]],"G","L",["G","L"],7,7],false]
]
~~~

### Hint

Handle unreachable queries first. For a path, check both endpoints and look up each directed link. Compare the accumulated time with both numbers.

### Solution

~~~js
function audit(edges, origin, destination, path, reported, optimal) {
  if (optimal === null) return path === null && reported === null
  if (!path || path[0] !== origin || path.at(-1) !== destination) return false
  let total = 0
  for (let i = 1; i < path.length; i++) {
    const edge = edges.find(([a, b]) => a === path[i - 1] && b === path[i])
    if (!edge) return false
    total += edge[2]
  }
  return total === reported && total === optimal
}
~~~

The verifier never calls the route planner. It uses a small map and a separately established optimum, which reduces the chance of reproducing the planner’s mistake inside the test.

For the capstone, add a versioned fixture for each closed link, tie and unreachable query. If the map changes, recompute the reference values before comparing release candidates.

## Diagnose a stale itinerary after a map update

A campus planner caches a route from Gate to Lab through Quad. It reports six minutes. The reviewer has a small map with only two possible paths, so the minimum can be checked by hand after each update.

Initially the two paths tie. A change to the direct connection makes it faster. The cached path still consists of open edges and its displayed duration is still accurate, but it no longer achieves the minimum.

The third trial restores the direct route’s original time and closes the link from Quad to Lab. The cached itinerary is now infeasible. The fourth trial updates the path but leaves the old duration on the screen.

The audit returns a Boolean. To diagnose a rejection, check the endpoints, the existence of every directed link, the sum of the link times and the independently established optimum in that order.

### Inputs

~~~json
[
  ["Two optimal paths",[[["Gate","Quad",2],["Quad","Lab",4],["Gate","Lab",6]],"Gate","Lab",["Gate","Quad","Lab"],6,6]],
  ["Direct route becomes faster",[[["Gate","Quad",2],["Quad","Lab",4],["Gate","Lab",5]],"Gate","Lab",["Gate","Quad","Lab"],6,5]],
  ["Quad exit closes",[[["Gate","Quad",2],["Gate","Lab",6]],"Gate","Lab",["Gate","Quad","Lab"],6,6]],
  ["Old number on a new path",[[["Gate","Quad",2],["Quad","Lab",4],["Gate","Lab",5]],"Gate","Lab",["Gate","Lab"],6,5]]
]
~~~

### Predict

How many of the four trials report the independently verified minimum duration, regardless of whether the path passes the audit?

### Hint

Compare the last two arguments of each trial. The path itself can fail a separate check.

### Answer

**2**. The first and third trials report six against an optimum of six. The third still fails because its path uses a closed link.

### Observations

~~~json
[
  [true,"Both paths take six minutes. The contract accepts either one."],
  [false,"The path is open and the total is correct. It loses to the five-minute direct route."],
  [false,"The expected and displayed totals agree, but the link from Quad to Lab is absent."],
  [false,"The direct path is optimal. Its displayed duration should be five instead of six."]
]
~~~

### Transfer

A reviewer tests the second map with an incorrect reference minimum of six. The cached route now reports six and passes the audit. Why is this a false acceptance? Write a small independent check that would have caught it.

### Worked solution

The audit trusts the supplied optimum. Both cached edges exist and their times sum to six, so a stale reference makes every comparison succeed. Enumerate the two paths on this map before running the audit. The direct link costs five and the route through Quad costs 2 + 4 = 6. Their minimum is five. Recompute this reference whenever the fixture changes.
