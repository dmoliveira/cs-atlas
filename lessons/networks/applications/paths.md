# Which route is fastest for this message size?

A five-router network offers two routes from A to E. A–B–E crosses two low-delay links. A–C–D–E takes an extra hop but uses higher transmission rates. A network designer wants the smallest delivery time for a single packet.

In the first route, each link adds one millisecond of propagation and two milliseconds of transmission per kilobyte. In the second, each adds two milliseconds of propagation and half a millisecond of transmission per kilobyte. Use kilobytes as the unit of the stated rates.

For a size x, the first route costs 2 + 4x. The second costs 6 + 1.5x. At x = 1 the costs are six and 7.5 milliseconds. At x = 4 the costs are eighteen and twelve. The extra hop is worthwhile for the larger packet.

The two routes have different fixed costs and different per-byte costs. A shortest-path computation with a single fixed delay for every packet size can choose the wrong route. The graph’s edges need weights that reflect the current request.

For a fixed packet size, each link has one nonnegative weight. Summing those weights gives the store-and-forward delay without queueing. If traffic changes the delay, a static calculation describes a snapshot of network conditions.

### Predict

For x = 3, enter the two route costs in milliseconds, first A–B–E and then A–C–D–E.

### Hint

Each of the two links on the first route adds 1 + 2x. Each of the three on the second adds 2 + 0.5x.

### Answer

**14, 10.5**. The first route costs 2 + 12. The second costs 6 + 4.5. The longer route saves 3.5 milliseconds.

## Locate the crossover and interpret a tie

At equal cost, 2 + 4x = 6 + 1.5x. The two-and-a-half milliseconds saved per kilobyte on the faster links must cover four extra milliseconds of propagation. The crossover is x = 1.6.

For sizes smaller than 1.6, the first route wins. Above it, the second wins. A deterministic tie rule can choose the first route at the boundary. Enumeration of the two paths gives a small benchmark for checking a more general routing algorithm.

A plot of the two lines shows why looking only at the lowest intercept is misleading. The route with the lower intercept can have the steeper slope. A third route with a larger intercept and a larger slope than an existing route can never improve the answer for nonnegative sizes. It is dominated in this model.

A large message may be split into multiple packets. Using the whole message size as x would then overestimate the transmission cost of any individual packet. For a packet train, the bottleneck link also determines the spacing between arrivals.

### Predict

At a packet size of 1.6 kilobytes, what is the common cost in milliseconds?

### Hint

Substitute the size into either of the two formulas. Use the other as a check.

### Answer

**8.4**. The first cost is 2 + 6.4. The second is 6 + 2.4. Both give 8.4 milliseconds.

## Select the lowest-cost path for one packet

Write `chooseRoute(routes, size)`. Each route is an array of links. Each link stores [fixed milliseconds, milliseconds per kilobyte]. The size is nonnegative. Return the zero-based index of the least expensive route, choosing the earliest in a tie. Return −1 for no candidates.

### Starter

~~~js
function chooseRoute(routes, size) {
  let best = -1, cost = Infinity
  for (let i = 0; i < routes.length; i++) {
    const total = routes[i].reduce((sum, link) => sum + link[0], 0)
    if (total < cost) { best = i; cost = total }
  }
  return best
}
~~~

### Test cases

~~~json
[
  [[[[[1,2],[1,2]],[[2,0.5],[2,0.5],[2,0.5]]],1],0],
  [[[[[1,2],[1,2]],[[2,0.5],[2,0.5],[2,0.5]]],4],1],
  [[[[[2,2]],[[4,1]]],2],0],
  [[[],2],-1],
  [[[[[8,0]],[[2,1]],[[2,0.5]]],3],2]
]
~~~

### Hint

Price each link at the current size before comparing route totals. Update the winner only on a strict improvement.

### Solution

~~~js
function chooseRoute(routes, size) {
  let best = -1, cost = Infinity
  for (let i = 0; i < routes.length; i++) {
    let total = 0
    for (const [fixed, rate] of routes[i]) total += fixed + rate * size
    if (total < cost) { best = i; cost = total }
  }
  return best
}
~~~

The loop examines all supplied links once. A strict comparison keeps the earlier index when two totals match. The empty collection never changes the initial answer of −1.

In the project, use enumerated routes on a small graph to check the routing algorithm. Enumeration can be expensive for a large graph, but it gives a useful independent result on a small one.

## Find a route that can never win

Three paths connect the same two machines. The first path has cost 2 + 3x milliseconds, where x is the packet size in kilobytes. The second costs 6 + x. A proposed third route costs 7 + 2x.

The third route has both a higher fixed delay and a larger per-kilobyte cost than the second. For every nonnegative packet size, it is at least one millisecond slower. We can rule it out before comparing the first two.

The remaining routes tie when 2 + 3x equals 6 + x, which gives x = 2. The order of the candidate list matters at that exact boundary because the function chooses the earliest minimum.

Run four sizes and record the selected index. Then compute the travel time separately. An unchanged index does not imply an unchanged cost.

### Inputs

~~~json
[
  ["Tiny message",[[[[2,3]],[[6,1]],[[7,2]]],0.5]],
  ["At the crossover",[[[[2,3]],[[6,1]],[[7,2]]],2]],
  ["Just above",[[[[2,3]],[[6,1]],[[7,2]]],2.5]],
  ["Large message",[[[[2,3]],[[6,1]],[[7,2]]],8]]
]
~~~

### Predict

At a size of eight kilobytes, how many milliseconds does the selected route save compared with the first route?

### Hint

Compare 2 + 3 × 8 with 6 + 8.

### Answer

**12**. The first path costs 26 milliseconds and the selected path costs fourteen.

### Observations

~~~json
[
  [0,"The costs are 3.5, 6.5 and 8 milliseconds."],
  [0,"The first two each cost eight. The first index wins the tie."],
  [1,"The second path costs 8.5, below the first path’s 9.5."],
  [1,"The second path costs fourteen. Its smaller slope now matters most."]
]
~~~

### Transfer

Replace the third route by 4 + 2x. Can it ever be strictly cheaper than both other paths? Explain using the two ranges of packet sizes.

### Worked solution

Below two kilobytes, the first path is cheaper because 2 + 3x is below 4 + 2x. Above two, the second path is cheaper because 6 + x is below 4 + 2x. At two all three cost eight. The replacement is never strictly best, even though neither other route beats it for every size.
