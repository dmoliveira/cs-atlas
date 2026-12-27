# Find the next visit after a time stamp

A history search box asks for the first recorded visit at or after a given time. Store the visits in a binary search tree with unique time stamps. Earlier times go left and later times go right. A query for a missing time can still succeed.

Insert the times 40, 20, 70, 10, 30, 55 and 90 in that order. The first becomes the root. Each later time descends through comparisons until it finds an empty child.

~~~text
                40
           20        70
        10   30    55   90
~~~

Ask for the first visit at or after 28. The root 40 qualifies and becomes a candidate. A better result must be smaller, so look left. At 20 the value is too early. Everything in its left subtree is earlier still, so look right. At 30 the candidate improves. The left child of 30 is empty, which ends the search.

The crucial step is retaining 40 while exploring the left branch. If that branch has no qualifying key, the earlier candidate still answers the query. A direct search for equality would lose this information when the key is absent.

A correctness argument follows the search path. Each discarded subtree either contains only keys too early for the request or keys no better than a retained candidate. When the search reaches an empty child, all possibilities have been accounted for.

### Predict

For this tree, query the first visit at or after 41. Enter the chosen time and the number of keys inspected.

### Hint

Start at 40. Do not count the final empty child as an inspected key.

### Answer

**55, 3**. The keys inspected are 40, 70 and 55. The last two qualify and the smaller one is 55.

## What if visits arrive in chronological order?

The illustrated tree has three levels. Seven visits inserted in increasing time order create a different tree. Each new key follows the right child of every existing key until it reaches the end. The result has seven levels.

On the first tree a search touches at most three keys. On the second, looking for the largest time visits seven. A binary search tree saves work by excluding subtrees. It has no useful guarantee of balance just because every node has up to two children.

If all visits are known in advance, one can construct a balanced tree by taking the middle time as root and applying the same rule to the earlier and later halves. The input list is already sorted by time. Searching that array directly by index is another option. A tree becomes attractive when visits must be inserted or deleted between queries.

A search tree can index time while the navigation stacks retain the active path. These structures answer different questions. A visit that disappeared from Forward might still belong to a separate audit of all visits. Specify which records the index includes before deciding how to handle a branch.

### Predict

Seven distinct times are inserted into an empty search tree in decreasing order. How many comparisons does it take to find the smallest time?

### Hint

Every newly inserted key goes farther down the left side. Locate the last arrival.

### Answer

**7**. The smallest time is the last one inserted. Finding it requires comparing with the six earlier keys and then with the target itself.

## Find the first time that satisfies a lower bound

Represent an empty tree by `null` and each node by [time, left, right]. Write `firstVisit(node, time)` to return the smallest stored time greater than or equal to the query, or `null` if no such key exists.

### Starter

~~~js
function firstVisit(node, time) {
  while (node !== null) {
    if (node[0] === time) return time
    node = time < node[0] ? node[1] : node[2]
  }
  return null
}
~~~

### Test cases

~~~json
[
  [[null,10],null],
  [[[20,[10,null,null],[30,null,null]],11],20],
  [[[20,[10,null,null],[30,null,null]],20],20],
  [[[20,[10,null,null],[30,null,null]],25],30],
  [[[20,[10,null,null],[30,null,null]],31],null]
]
~~~

### Hint

Whenever the current key qualifies, keep it in a variable before looking for a smaller one on the left.

### Solution

~~~js
function firstVisit(node, time) {
  let candidate = null
  while (node !== null) {
    const [key, left, right] = node
    if (key >= time) {
      candidate = key
      node = left
    } else {
      node = right
    }
  }
  return candidate
}
~~~

The starter was an equality search. It could miss an answer whenever the query falls between two stored times. The revised code retains a candidate until it finds a better one. It takes work proportional to the height of the tree and uses a fixed number of local variables.

To test the history index, compare it with a direct scan of sorted visit times for every query from just before the earliest visit to just after the latest. Include the gaps between adjacent times. Those gaps distinguish lower-bound search from equality search.

## Locate the gaps between recorded visits

A browser records visits at minutes 10, 25 and 40. A search asks for the first visit at or after a selected time. The tree has root 25, left child 10 and right child 40.

Think of the result as a step function of the query. Every query up to ten gives the same answer. From just after ten through twenty-five, the next visit is twenty-five. The precise placement of each endpoint follows from the inclusive comparison.

The experiments hold the tree fixed and place queries around two of these endpoints. Follow the path through the tree and record any candidate that must be kept when a child is missing.

If a developer changes the comparison to strictly greater than, only an exact match will expose that change. Boundary queries let you test the rule without examining the implementation.

### Inputs

~~~json
[
  ["Just before root",[[25,[10,null,null],[40,null,null]],24]],
  ["At the root",[[25,[10,null,null],[40,null,null]],25]],
  ["Just after root",[[25,[10,null,null],[40,null,null]],26]],
  ["After all visits",[[25,[10,null,null],[40,null,null]],41]]
]
~~~

### Predict

How many of the four queries would return a different answer under a strictly greater-than rule?

### Hint

Only a query equal to an existing visit can distinguish these two rules.

### Answer

**1**. A query of twenty-five would advance to forty. The other three queries are absent from the tree and already require a later visit.

### Observations

~~~json
[
  [25,"The left child is too early. The remembered root remains the answer."],
  [25,"Equality qualifies. No smaller key can reach the target."],
  [40,"The root is too early. The right child is the next visit."],
  [null,"Every key falls below the query."]
]
~~~

### Transfer

Suppose a visit at minute 30 is inserted. Which integer query times now give a different answer? Explain why all other queries are unaffected.

### Worked solution

The changed queries are 26 through 30 inclusive. Those queries previously used forty and can now use thirty. Up to twenty-five there is still an earlier qualifying visit. Above thirty the inserted key is too early to qualify.
