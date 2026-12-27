# How much history does a browser have to move?

A student visits Home, Lab, Notes and Quiz. The browser keeps an array of page visits and a cursor pointing to the current page. At the end the cursor is 3, the index of Quiz. Pressing Back once moves it to 2. Pressing Back again moves it to 1. The array stays intact.

~~~text
Index         0        1       2       3
Visit       Home      Lab    Notes    Quiz
Cursor                ↑
~~~

One useful invariant is that the cursor lies between zero and the length minus one. Another is that entries below the cursor can be reached with Back, while entries above it can be reached with Forward. The page at the cursor is the current page.

There is no need to move a single entry when navigating. With a valid index, a direct array lookup can find the current page in constant time. A history with a million entries uses the same lookup as one with four.

Now visit Video while on Lab. The expected navigation path is Home, Lab, Video. The old forward entries must disappear from the logical history. If the browser merely appends Video, a subsequent Back would visit Quiz, a page the user had just backed away from.

The simplest solution copies the prefix through the current page and then appends the new one. A mutable implementation can shorten the original array first. Both approaches make the same navigation decisions. The cost and ownership of the array differ.

### Predict

An array holds [Home, A, B, C, D] with the cursor at index 2. Enter the number of available Back moves, then the number of available Forward moves.

### Hint

Count entries strictly before the cursor and strictly after it.

### Answer

**2, 2**. Home and A are behind B. C and D lie ahead. The current page itself permits neither an extra Back nor an extra Forward.

## Keep a fixed-size recent history

A lightweight reader retains only the three most recent visits on the active path. Visiting a fourth page discards the oldest. With the sequence Home, A, B, C, the stored history becomes [A, B, C]. The cursor points at index 2.

If the reader backs up to B and visits D, first discard the old forward page C. The new list [A, B, D] still fits. A program that evicts A before removing C would retain only [B, D]. It would lose a valid Back destination unnecessarily.

Order of operations matters here. Truncate the obsolete suffix, add the new visit, then remove any excess prefix. The resulting list is the most recent portion of the new path. It contains the current page, even when the capacity is one.

If the list is stored in a flat array, deleting its first entry can require moving every later element one place. For a fixed capacity of three that cost is small. For a much larger history, a circular array can reuse the space at the front without moving the other entries.

A second design issue is identity. Two visits to the same URL can carry different scroll positions or form contents. Preserve both visits in the history even when the page labels match.

### Predict

A capacity-three reader stores [A, B, C] and shows B. The user visits E and then F. How many Back moves remain, and how many Forward moves remain?

### Hint

Remove the forward suffix before the first visit. Apply the size limit after each visit.

### Answer

**2, 0**. The first visit produces [A, B, E]. The second produces [B, E, F] after dropping A. From F there are two earlier entries and no later ones.

## Build the active path after a visit

Implement `visit(history, cursor, page, capacity)`. The history is a nonempty array, the cursor is a valid zero-based index and the capacity is positive. Return the retained array after the visit, preserving duplicated visits. Leave the supplied history unchanged.

### Starter

~~~js
function visit(history, cursor, page, capacity) {
  return [...history, page].slice(-capacity)
}
~~~

### Test cases

~~~json
[
  [[["Home","A","B"],1,"C",5],["Home","A","C"]],
  [[["A","B","C"],2,"D",3],["B","C","D"]],
  [[["A","B","C"],0,"D",2],["A","D"]],
  [[["A"],0,"A",2],["A","A"]],
  [[["X","Y"],1,"Z",1],["Z"]]
]
~~~

### Hint

The end argument of `slice` is exclusive. Include the cursor position in the active prefix.

### Solution

~~~js
function visit(history, cursor, page, capacity) {
  const active = history.slice(0, cursor + 1)
  active.push(page)
  return active.slice(-capacity)
}
~~~

The first slice makes a fresh prefix including the current page. Appending creates the new path. A negative start in the final slice keeps at most the last capacity entries. The two copies can take time proportional to the active path length.

Check the duplicate visit test before replacing the history with a set. Sets record membership. A history also records repeated events and order. When the project changes to two stacks, this array version can serve as an independent reference.

## Follow a new visit after stepping backward

A browser keeps a list of visited pages and a cursor pointing to the current page. It can remember only four entries. A user visits a new page X after navigating backward.

The original history is [Home, News, Map, Help]. When the cursor is at News, the forward entries are Map and Help. Opening X removes that forward branch, then adds X after News. The browser can still return to Home.

For each trial, change only the cursor. The function first trims the forward branch, then appends the new visit. If the result exceeds capacity, it discards the oldest entries.

The order of those operations matters. A browser that discards the oldest page whenever it sees a full array would sometimes lose a page it could have kept.

### Inputs

~~~json
[
  ["At Home",[["Home","News","Map","Help"],0,"X",4]],
  ["At News",[["Home","News","Map","Help"],1,"X",4]],
  ["At Map",[["Home","News","Map","Help"],2,"X",4]],
  ["At Help",[["Home","News","Map","Help"],3,"X",4]]
]
~~~

### Predict

How many trials still allow the browser to return to Home after opening X?

### Hint

Check which resulting arrays retain Home before the new visit.

### Answer

**3**. The first three visits discard enough forward history to fit X. Only the last case evicts Home.

### Observations

~~~json
[
  [["Home","X"],"Three forward visits disappear. The new branch needs only two slots."],
  [["Home","News","X"],"The retained prefix has two visits. Adding X leaves one spare slot."],
  [["Home","News","Map","X"],"Dropping Help creates exactly one free slot."],
  [["News","Map","Help","X"],"The entire prefix survives until X is appended. Capacity then evicts Home."]
]
~~~

### Transfer

A capacity of two replaces the capacity of four. With the cursor at Map, which two visits remain after opening X? What is the new cursor index?

### Worked solution

The active prefix is [Home, News, Map]. The append gives [Home, News, Map, X]. Keeping the two latest entries yields [Map, X]. The cursor now points to X at index one. Keeping the old index of two would point beyond the stored history.
