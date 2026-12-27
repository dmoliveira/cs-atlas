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
