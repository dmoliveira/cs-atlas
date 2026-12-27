# Who can change buses at the same stop?

A campus shuttle serves six stops. A student leaves the library and needs to reach the gym with at most one change. The library shuttle reaches Hall, Park and Lab. The gym shuttle reaches Lab, Park and East. Assume the links are two-way and neither endpoint has a direct link to the other.

Write two sets of stop identifiers. Denote the stops one link from the library by L and those one link from the gym by G. The traveler needs a stop that belongs to both. The set of possible changes is the **intersection** L ∩ G.

~~~text
Stop       In L   In G   Can change here
Hall        yes    no     no
East        no     yes    no
Lab         yes    yes    yes
Park        yes    yes    yes
~~~

A timetable might include three departures to Lab and one to Park. There are still just two possible places to change. Set membership answers a question about which places exist. If you wanted to count departure combinations instead, the times and repeated services would matter.

The intersection describes both a construction and a proof. For each member, take the library link to that stop and reverse the gym link to finish. Conversely, every two-link journey has a middle stop adjacent to both endpoints. There can be no other possible changes under the stated rules.

Try using the **union** instead. The union includes Hall and East even though both lack one required link. The union answers a different question about all stops reachable directly from at least one endpoint.

### Predict

Line A serves the transfer stops [1, 2, 2, 4, 5]. Line B serves [2, 3, 4, 4, 6]. How many distinct stops can serve as a change between lines?

### Hint

Cross out duplicate appearances within each list, then circle labels that occur in both lists.

### Answer

**2**. Stops 2 and 4 belong to both sets. Their repeated appearances do not create additional locations. The other labels belong to exactly one set.

## Count what disappears when a line closes

A route planner estimates how many distinct stops will lose direct service from either terminal if the library line closes. Start with L = {Hall, Park, Lab} and G = {Lab, Park, East}. The union contains four names. Removing the library line leaves three names. Only Hall loses service from both terminals considered together.

This is the **set difference** L ∖ G. It contains members of L that are absent from G. Reversing the order gives G ∖ L, which contains East. The direction matters because the two closures affect different places.

A useful way to verify any count is to divide the union into three disjoint regions. In this example they contain one, two and one stop. Their sizes add to four. The formula for the number of stops served by exactly one terminal follows from the same partition.

~~~text
only L        = size(L) − size(L ∩ G)
only G        = size(G) − size(L ∩ G)
exactly one   = size(L) + size(G) − 2 × size(L ∩ G)
~~~

When the two lines serve exactly the same stops, every location survives either single closure. When the sets are disjoint, each closure takes away the entire coverage of the closed line. These extreme cases are good checks on the formula.

The calculation assumes that stop identifiers are stable. Two platforms may share a name yet require a long walk between them. A planner that treats the name as the identifier can create a fictitious transfer. Use one ID per agreed transfer location and model any walking links explicitly.

### Predict

The library line now serves eight distinct stops and the gym line serves seven. Three stops belong to both sets. Enter the number served by exactly one line, followed by the size of the union.

### Hint

Draw the shared region once. Find the two exclusive counts before computing the total.

### Answer

**9, 12**. The exclusive regions have 8 − 3 = 5 and 7 − 3 = 4 stops. These make nine. Add the shared three once to obtain twelve distinct stops.

## Find the common transfer points

Implement `transfers(left, right)`. Each input is a list of stop names and may include repeated names. Return the distinct shared names, in the order of their first appearance in the left list. Compare names exactly, including case.

The starter checks one membership condition. Trace its output on the second example to identify what it forgets.

### Starter

~~~js
function transfers(left, right) {
  const served = new Set(right)
  return left.filter(stop => served.has(stop))
}
~~~

### Test cases

~~~json
[
  [[["Hall","Park","Lab"],["Lab","Park","East"]],["Park","Lab"]],
  [[["B","A","B"],["A","B","B"]],["B","A"]],
  [[[],["A"]],[]],
  [[["A","B"],[]],[]],
  [[["a","A"],["A"]],["A"]]
]
~~~

### Hint

Convert the left list into a set as well. Iterating over a JavaScript Set follows first insertion order.

### Solution

~~~js
function transfers(left, right) {
  const served = new Set(right)
  return [...new Set(left)].filter(stop => served.has(stop))
}
~~~

The first set removes repeated entries in the lookup list. The second removes repeated candidates before the membership check. The filter preserves order, so adding an extra occurrence after a name’s first appearance cannot change the output.

With ordinary hash-based lookup the expected work grows with the sum of the list lengths. An alternative that scans the whole right list for each name can take their product. Test the planner with a stop appearing on just one line and with two distinct stops that differ only in capitalization. Your project needs a clear rule for deciding when two labels represent one location.

## Which order should a transfer list preserve?

Two shuttle lines share several stops. The timetable for the outbound line lists Hall, Lab, Park and Lake. The airport line lists Park, Hall and Pier. A traveler wants the transfer options in the order they occur on the line they are taking.

The mathematical intersection contains Hall and Park. It has no preferred ordering. The application adds an ordering promise by preserving the first occurrence of each shared stop on the traveler’s starting line.

The first three trials reorder one or both lists. The last repeats some names, as a circular route might. Write down the shared set for each trial before tracing the output sequence.

If a test checks only the number of shared stops, it will miss an ordering error. A second test should ask whether swapping the two inputs preserves the same sequence.

### Inputs

~~~json
[
  ["Outbound first",[["Hall","Lab","Park","Lake"],["Park","Hall","Pier"]]],
  ["Airport first",[["Park","Hall","Pier"],["Hall","Lab","Park","Lake"]]],
  ["Reverse the second line",[["Hall","Lab","Park","Lake"],["Pier","Hall","Park"]]],
  ["Circle back",[["Hall","Park","Hall","Lake","Park"],["Park","Pier","Hall"]]]
]
~~~

### Predict

How many runs produce the exact same ordered output as the first run, including the first run itself?

### Hint

Compare the first occurrence of Hall and Park in the left list for each run.

### Answer

**3**. Runs one, three and four all put Hall before Park. Swapping the inputs in run two reverses that order while preserving the intersection.

### Observations

~~~json
[
  [["Hall","Park"],"Hall appears before Park on the starting line."],
  [["Park","Hall"],"The same two stops occur in the other order."],
  [["Hall","Park"],"The right list determines membership. Its order has no effect."],
  [["Hall","Park"],"The first visit to each common stop determines its position."]
]
~~~

### Transfer

The university wants a list ordered by a shared timetable index instead. Suppose Park is stop number 2 and Hall is stop number 8. Explain how you could make the output independent of the order of the two arguments.

### Worked solution

Find the shared names once, then sort them by the timetable index. Both input orders will give [Park, Hall]. If two different stops can share an index, a secondary rule such as a unique stop ID is needed to keep the sequence independent of the original order.
