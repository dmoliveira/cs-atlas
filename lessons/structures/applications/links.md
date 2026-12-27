# Which references change when a visit is removed?

In a browser history, the user is viewing B between A and C. Each visit stores a link to the previous visit and another to the next. A dialog asks to remove B from the history while preserving the order of the other visits.

A linked list stores identity and order separately. A visit can own a title, a time and a scroll position. The links connect those records without requiring them to occupy consecutive memory. Two records may have the same title.

~~~text
Before     A.next → B        B.prev → A
           B.next → C        C.prev → B

After      A.next → C        C.prev → A
~~~

Save both neighbors before detaching B. The two assignments create the forward and backward links across the gap. Clear the removed node’s links if it will be reused. If B is current, choose where the cursor moves. In this model it moves to C when possible, otherwise to A.

Consider a faulty removal that updates only A.next. Forward navigation appears to work. Back from C still reaches B, and the two directions disagree. The invariant for neighboring records is that following next and then previous returns to the original node. The same property must hold in reverse.

### Predict

A deletion removes the middle of a five-node list. If only the forward link is repaired, can a traversal from the first node still visit exactly the four expected surviving nodes?

### Hint

Consider which direction that traversal uses. Which stale link would it never inspect?

### Answer

**yes**. A forward traversal can skip the removed node using the repaired link. The stale backward link is exposed only by traversing in reverse or checking the neighbor invariant.

## Treat the ends of the list explicitly

Removing the first visit has no previous neighbor to update. The second visit becomes the head, and its previous link must be set to empty. The mirror rule applies at the tail. With a single visit, both endpoints refer to that same record. Removing it makes both endpoints empty.

One way to reduce special cases is to introduce a permanent sentinel node. Its next link refers to the first real item and its previous link to the last. On an empty list both links refer to the sentinel. It is a boundary marker, never a visit.

Every real node now has two neighbors, even at the ends. The two splice assignments also work for the only real node. Both neighbors are the sentinel, so the sentinel ends up pointing to itself in both directions.

The sentinel simplifies updates but changes traversal. A walk from the head must stop when it reaches the sentinel again. A loop that expects an empty pointer would run forever. The representation and its stopping rule must be documented together.

### Predict

In a list with a permanent sentinel and three real nodes, how many next links must you follow from the sentinel to return to it for the first time?

### Hint

Count the step that reaches the first visit and the step that returns from the last visit.

### Answer

**4**. The walk goes through all three visit nodes and then returns to the sentinel. Four links connect the four nodes in the circle.

## Repair both directions of a history splice

Use indices as stable node identities. The input arrays `prev` and `next` encode a valid linear list, with −1 for an absent neighbor. The index `node` identifies a real visit to remove. Return [previous links, next links] after detaching it. Leave its two entries at −1 and preserve all other indices.

### Starter

~~~js
function detach(prev, next, node) {
  const left = prev[node], right = next[node]
  if (left !== -1) next[left] = right
  prev[node] = -1
  next[node] = -1
  return [prev, next]
}
~~~

### Test cases

~~~json
[
  [[[-1,0,1],[1,2,-1],1],[[-1,-1,0],[2,-1,-1]]],
  [[[-1,0,1],[1,2,-1],0],[[-1,-1,1],[-1,2,-1]]],
  [[[-1,0,1],[1,2,-1],2],[[-1,0,-1],[1,-1,-1]]],
  [[[-1],[-1],0],[[-1],[-1]]],
  [[[2,-1,1],[-1,2,0],2],[[1,-1,-1],[-1,0,-1]]]
]
~~~

### Hint

Save both neighbors. For each existing neighbor, redirect its link toward the other side of the gap.

### Solution

~~~js
function detach(prev, next, node) {
  const left = prev[node], right = next[node]
  if (left !== -1) next[left] = right
  if (right !== -1) prev[right] = left
  prev[node] = -1
  next[node] = -1
  return [prev, next]
}
~~~

The code mutates the arrays it receives. With the node index already available, the splice touches a constant number of fields. Finding the record by title alone could require a scan. The last test stores the path in the order 1, 2, 0, so arithmetic on the node index cannot replace reading the links.

In a complete history model, update the head, tail and current-visit references as well. The arrays alone do not identify which isolated record remains active after the operation.

## Repair a list whose storage order differs from visit order

A history list has four nodes numbered zero through three. Their visit order is 2, 0, 3, 1. The previous and next arrays use these numbers as addresses, so neighboring visits need not have neighboring indices.

Start from the head at node two. Check that next[2] is zero and prev[0] is two. Follow each pointer and check the reverse relationship. At each end the missing pointer is represented by −1.

Each trial removes one node from a fresh copy of the original list. Identify the neighbors by reading the input arrays. Then predict which entries must change to join the two surviving sides.

A mistaken repair that assumes visit order matches array order can pass tests for sequential lists. This example forces the code to follow the stored links.

### Inputs

~~~json
[
  ["Remove the head",[[2,3,-1,0],[3,-1,0,1],2]],
  ["Remove node zero",[[2,3,-1,0],[3,-1,0,1],0]],
  ["Remove node three",[[2,3,-1,0],[3,-1,0,1],3]],
  ["Remove the tail",[[2,3,-1,0],[3,-1,0,1],1]]
]
~~~

### Predict

When node zero is removed, enter the previous and next indices of its new neighbors as they appear in forward traversal order.

### Hint

Read the sequence 2, 0, 3, 1 and remove zero. Which two nodes now touch at the splice?

### Answer

**2, 3**. The predecessor of the removed node is two and its successor is three. The repair sets next[2] to three and prev[3] to two.

### Observations

~~~json
[
  [[[-1,3,-1,0],[3,-1,-1,1]],"Node zero becomes the head. Its previous link is cleared."],
  [[[-1,3,-1,2],[-1,-1,3,1]],"The new neighbor pair is two and three."],
  [[[2,0,-1,-1],[1,-1,0,-1]],"Zero now points forward to one. One points back to zero."],
  [[[2,-1,-1,0],[3,-1,0,-1]],"Node three becomes the tail. Its next link is cleared."]
]
~~~

### Transfer

A test checks that the removed node has two links of −1. Give a case where this test passes even though the surviving list is broken. What additional check would detect the problem?

### Worked solution

Remove node zero by clearing only its own entries. Node two still points to zero, and node three still points back to zero. A walk from the head stops early. Check that forward traversal reaches every surviving node exactly once, and that each forward edge is mirrored by the corresponding previous link.
