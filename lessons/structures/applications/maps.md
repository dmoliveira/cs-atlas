# Which visits should a history index remember?

The browser wants to answer two questions quickly. How many times has a particular page been visited? Which visit to that page was most recent? Scanning the whole history for every query would repeat work. Build a map from page name to a pair of facts.

Take the visits [Lab, Notes, Lab, Quiz, Lab]. At the first Lab entry, store a count of 1 and index 0. Notes creates a separate record at index 1. The second Lab visit reads the earlier count, increments it and replaces its last index with 2. The final Lab visit brings the count to three and the index to four.

~~~text
Page       Count       Last index
Lab          3              4
Notes        1              1
Quiz         1              3
~~~

A map entry answers both questions for one key. A key without a visit is absent. The numeric value zero is a valid index, so a truthiness check on the last index cannot distinguish the first visit from an absent key.

One way to check the index is to add all the stored counts. Their sum must equal the number of visits. That catches missing updates. It cannot detect a count accidentally moved from one key to another. For that, compare the per-page results with a direct scan on a small fixture.

### Predict

The visited pages are [A, B, A, A, C, B]. Enter the count and final zero-based index for page B.

### Hint

Find every appearance of B and number the visits beginning at zero.

### Answer

**2, 5**. B is the second and sixth entry. Those positions have indices 1 and 5, so the last index is 5.

## Repair the index when the forward path is discarded

A user visits A, B, A and C. Then two Back actions return to B. Visiting D discards the later A and C. The active path becomes A, B, D. A map of active visits should now report a count of one for A and its last index as zero.

Subtracting one from the earlier count is enough to repair the count. The latest index needs more information. It used to be two. That position now contains D. To recover the previous A, either scan backward or retain an ordered collection of the positions of each page.

A stack of positions for each page makes suffix removal convenient. Remove the old forward entries from the end. Each removed index must be the top of its page’s stack because no later active position remains. After the removals, the new top gives the previous occurrence.

If the map is intended as a cumulative audit instead, removing a forward route should leave those visits in the record. The same user interaction leads to different correct updates for the two indexes.

### Predict

The active path is [A, B, A, C, A]. It is shortened to its first three entries. Enter the active count and last index for A.

### Hint

The suffix loses one occurrence of A. Which occurrence was immediately before the discarded one?

### Answer

**2, 2**. The active appearances are now at positions zero and two. The count falls from three to two, and the latest position moves from four to two.

## Look up visit facts without rescanning the path

Write `historyFacts(visits, queries)` for two arrays of page names. For every query return [count, last index]. Use [0, −1] for an unseen page. Preserve query order, including repeated requests.

### Starter

~~~js
function historyFacts(visits, queries) {
  const index = new Map()
  visits.forEach((page, i) => index.set(page, [1, i]))
  return queries.map(page => index.get(page) ?? [0, -1])
}
~~~

### Test cases

~~~json
[
  [[["A","B","A"],["B","A","Z"]],[[1,1],[2,2],[0,-1]]],
  [[[],["A"]],[[0,-1]]],
  [[["A"],["A","A"]],[[1,0],[1,0]]],
  [[["a","A","a"],["a","A"]],[[2,2],[1,1]]],
  [[["X"],[]],[]]
]
~~~

### Hint

Read the record before replacing it. Increase the earlier count and store the current index.

### Solution

~~~js
function historyFacts(visits, queries) {
  const index = new Map()
  for (let i = 0; i < visits.length; i++) {
    const page = visits[i]
    const previous = index.get(page)
    const count = previous ? previous[0] : 0
    index.set(page, [count + 1, i])
  }
  return queries.map(page => index.get(page) ?? [0, -1])
}
~~~

Each visit changes one entry and each query looks up one entry. With ordinary hash-map performance the expected work grows with the combined lengths of both arrays. The index stores one pair per distinct page.

In the project, rebuild this index from the active path after each action. Compare it with an incrementally maintained version. The simplest independent model is often a good way to test a faster one.

## Distinguish an unseen page from an early visit

A browser’s history index returns a pair for every query. The first component is the number of visits. The second is the latest zero-based position. An unseen page gets [0, −1].

Start with a single visit to Home. Each new run appends one more visit. Ask for Home and Map in that order. The requested page names never change.

A learner uses the last index alone to decide whether a page has been seen. In JavaScript the number zero behaves as false and the number −1 behaves as true in a Boolean test. This would classify the earliest possible visit as absent and a missing page as present.

Compare the pairs and find a field that expresses presence directly. Then check that the other field still supplies useful information for locating the most recent visit.

### Inputs

~~~json
[
  ["Home alone",[["Home"],["Home","Map"]]],
  ["Open Map",[["Home","Map"],["Home","Map"]]],
  ["Visit Map again",[["Home","Map","Map"],["Home","Map"]]],
  ["Return to Home",[["Home","Map","Map","Home"],["Home","Map"]]]
]
~~~

### Predict

In how many runs do the two pages have equal positive visit counts?

### Hint

Compare the first component of each returned pair. Both counts must be greater than zero.

### Answer

**2**. In the second trial each page has one visit. In the fourth each has two. The other trials give unequal counts.

### Observations

~~~json
[
  [[[1,0],[0,-1]],"Home occupies position zero. Map has no recorded visit."],
  [[[1,0],[1,1]],"Map first appears at index one. Home stays at zero."],
  [[[1,0],[2,2]],"The count for Map grows to two and its last index advances."],
  [[[2,3],[2,2]],"Both counts are two, but their last positions differ."]
]
~~~

### Transfer

The query list now contains [Map, Home, Map] and the visits are [Home, Map, Map, Home]. Write the result and explain why dropping duplicate queries could break a caller.

### Worked solution

The result is [[2, 2], [2, 3], [2, 2]]. Both requests for Map must have their own answer at the matching position. A caller that aligns responses by index would attach a later answer to the wrong request if a duplicate were removed.
