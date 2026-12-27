# How many journeys does the test plan cover?

A transit engineer wants to test all journeys between six named stops. A traveler must start and finish at different places. Does that mean the engineer needs 15 tests, 30 tests or a different number? The answer depends on which journeys the system treats as equivalent.

For an ordered request there are six choices of origin. Once that is fixed, five destinations remain. The origin and destination roles are different, so the requests A to B and B to A are distinct. There are 6 × 5 = 30 requests.

If the map has two-way links and the only question is whether a connection exists, reversing any successful path gives a path in the other direction. Every unordered pair corresponds to exactly two ordered requests. Pair each request with its reverse and test one representative of each pair. The count drops to 15.

For a concrete enumeration, alphabetize the stops. From A list the five later stops. From B list four later stops. Continue until E has only F left. The last letter contributes no new pair. This gives 5 + 4 + 3 + 2 + 1 = 15 without any division.

A test of passenger information might still require both orders. A route planner could calculate reachability symmetrically but give different boarding instructions in each direction. The equivalence belongs to the property being tested.

### Predict

A seventh stop joins the map. How many new unordered pairs must be tested if the original 15 tests are kept?

### Hint

Every new pair contains the new stop. Count the existing stops that can occupy the other position.

### Answer

**6**. Each of the six earlier stops can be paired with the newcomer. The new total is 21, which also follows from 7 × 6 divided by 2.

## Count routes as well as endpoint pairs

A route may include a stop between the origin and destination. Suppose a hypothetical service joins every pair of six stops, and the dispatcher requires one intermediate stop distinct from both endpoints. This hypothesis gives an upper bound on how many routes a real map could offer.

Fix A and F. Any of the other four stops can be the middle. That gives four length-two routes between these particular endpoints. A direct link, if allowed, would give a fifth option. The middle stop identifies a route rather than a new pair of endpoints.

For the entire map, pick a start, a middle and an end in that order. The choice counts are 6, 5 and 4. Multiplication gives 120 ordered routes. Reversal identifies pairs of routes when direction is irrelevant, giving 60. The same answer comes from 15 unordered endpoint pairs times four middle choices.

Dividing by six here would be a mistake. Swapping the middle with an endpoint changes which stop the passenger visits between the terminals. The three names A, B and C give three distinct undirected routes, according to which stop is in the middle. Only reversal preserves the whole route.

On a sparse map, enumerate eligible middle stops for each endpoint pair. The result can be much smaller. Counting route options separately from reachable pairs lets the planner report where a closure would remove the only available connection.

### Predict

A fully connected map has five stops. Count the ordered routes with exactly one intermediate stop, then the number up to reversal. Use distinct stops throughout.

### Hint

Use three slots in a row. The final slot has two fewer available names than the first.

### Answer

**60, 30**. There are 5 × 4 × 3 = 60 ordered triples. Each has a distinct reverse because the endpoints differ. Reversal pairs them into 30 routes.

## Generate the exact set of test pairs

Write `pairs(stops)` for a list of distinct stop names. Return an array of two-name arrays. Each pair should occur once, with the earlier input name first. List pairs by increasing first index, then increasing second index. Preserve the original order of names supplied by the caller.

### Starter

~~~js
function pairs(stops) {
  const result = []
  for (let i = 0; i < stops.length; i++) {
    for (let j = 0; j < stops.length; j++) {
      if (i !== j) result.push([stops[i], stops[j]])
    }
  }
  return result
}
~~~

### Test cases

~~~json
[
  [[[]],[]],
  [[["A"]],[]],
  [[["B","A"]],[["B","A"]]],
  [[["A","B","C"]],[["A","B"],["A","C"],["B","C"]]],
  [[["Q","S","P","T"]],[["Q","S"],["Q","P"],["Q","T"],["S","P"],["S","T"],["P","T"]]]
]
~~~

### Hint

Allow the second index to start just after the first. Then every pair has a unique representation.

### Solution

~~~js
function pairs(stops) {
  const result = []
  for (let i = 0; i < stops.length; i++) {
    for (let j = i + 1; j < stops.length; j++) {
      result.push([stops[i], stops[j]])
    }
  }
  return result
}
~~~

For any two distinct indices, exactly one is smaller. The loops visit that ordering once. They exclude both diagonal entries and reversed duplicates. With n stops the output has n(n − 1)/2 entries. Any procedure returning the full list must spend at least that much work writing it.

Use the generator to construct the 15 rows of your project’s hand audit. Record the route or rejection reason for each pair. Reversing the input order changes the order of rows and preserves which undirected pairs are present.
