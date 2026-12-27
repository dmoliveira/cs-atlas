# What should never change when an event moves?

A planner allows a user to move one event to a new time. A unit test checks the new start and end. The test passes even when the implementation quietly deletes another event. The expected result described only part of the operation.

Write properties that apply to every legal move. The set of event IDs should be preserved. Each untargeted event should keep its endpoints. The moved event should acquire its requested endpoints. All intervals should remain positive and disjoint.

For a rejected move, the stronger property is that every record stays exactly as it was. A test of just the record count would miss a replacement that removed one event and inserted another with the same count.

Take [A, 1, 3] and [B, 5, 7]. Move B to [3, 5). The result [A, 1, 3], [B, 3, 5] satisfies each property. The result [A, 0, 2], [B, 3, 5] has legal intervals and the correct moved record but changes A. It violates preservation.

A **snapshot** is needed for comparison. If the function mutates the input array and the test keeps another reference to that same array, the original evidence disappears. Save an independent copy of the records before calling the function.

### Predict

A failed move leaves the same number of events, with the same IDs. Can the schedule still violate the failure contract?

### Hint

Consider changing the start time of a retained event while preserving its ID.

### Answer

**yes**. A failed move could change an endpoint or swap the time slots of two records. Equality of counts and IDs alone would not reveal either change.

## Generate examples that exercise both success and failure

Choose a small set of times from zero through four. Enumerate every pair with a strictly earlier start. The ten intervals include short, long, touching and nested possibilities. Use those intervals for candidate moves against a fixed schedule.

For each candidate, predict the expected decision using the occupied-slot reference from the boundary-testing lesson. Then inspect the whole returned schedule. Successful moves must meet the preservation and placement properties. Failed moves must leave the snapshot intact.

A generator that produces only nonoverlapping moves never tests failure. Count how many cases reach each branch and save the smallest failing input. If a failure appears only with a long schedule, try removing unrelated events while preserving the symptom.

Another useful property is reversibility. For a successful move, moving the same event back to its old interval should restore the original schedule if no other event changed and the operation preserves order. This check can expose information lost during a move.

### Predict

A schedule has A at [0, 1) and B at [2, 4). How many of the ten candidate intervals with endpoints from zero through four can replace A without overlapping B?

### Hint

A’s old slot is available. Every valid candidate must end at or before the start of B.

### Answer

**3**. The feasible intervals are [0, 1), [0, 2) and [1, 2). The remaining seven overlap B.

## Audit a move without relying on array order

Write `preserved(before, after, moved)` for two arrays of [ID, start, end] rows. The original has unique IDs. Check that the resulting schedule has the same IDs exactly once and that every event except the named one retains both endpoints. The order may change. This check covers preservation only.

### Starter

~~~js
function preserved(before, after, moved) {
  return before.length === after.length
}
~~~

### Test cases

~~~json
[
  [[[["A",1,3],["B",5,7]],[["B",3,5],["A",1,3]],"B"],true],
  [[[["A",1,3],["B",5,7]],[["A",0,2],["B",3,5]],"B"],false],
  [[[["A",1,3],["B",5,7]],[["A",1,3],["A",1,3]],"B"],false],
  [[[["A",1,3]],[],"A"],false],
  [[[["A",1,3]],[["B",1,3]],"A"],false]
]
~~~

### Hint

Map each ID to its original record. Consume the match when checking the new row so a repeated ID cannot pass.

### Solution

~~~js
function preserved(before, after, moved) {
  const originals = new Map(before.map(row => [row[0], row]))
  for (const [id, start, end] of after) {
    const old = originals.get(id)
    if (!old) return false
    if (id !== moved && (start !== old[1] || end !== old[2])) return false
    originals.delete(id)
  }
  return originals.size === 0
}
~~~

Each matched original is removed from the map, so a duplicate result fails on its second occurrence. The final size check catches omitted records. The moved record must exist, but its new times are intentionally left to a separate check.

Combine this checker with a test of the requested new interval and a test of schedule legality. A preservation check alone cannot catch a moved record placed at the wrong time.
