# What does a successful move promise?

A study room has two reservations. A occupies [2, 5) and B occupies [6, 9). The left endpoint is included and the right endpoint is excluded. A student asks to move A to [3, 6). That interval touches B without sharing a time slot.

A useful interface contract describes the caller’s inputs, the success result and the state after failure. In this model IDs are unique, times are whole numbers, and every reservation must have positive duration. A move changes the start and end of one existing reservation. It preserves every other record.

To decide whether two proposed intervals overlap, find the later start and the earlier end. If the later start is strictly below the earlier end, their intersection has positive length.

~~~text
Candidate    Existing    Later start    Earlier end    Overlap
[3,6)        [6,9)           6                6          no
[4,7)        [6,9)           6                7          yes
[9,12)       [6,9)           9                9          no
~~~

The old interval for A should be ignored when testing a move of A. The candidate replaces that reservation. Checking against the old position would reject many valid moves that retain part of the original time.

A failed move should leave the schedule exactly as it was. Returning false after removing the original reservation would violate the promise even if the user interface correctly displayed an error.

### Predict

With A at [2, 5) and B at [6, 9), is moving A to [4, 6) legal under this contract?

### Hint

Ignore A’s old interval and compare the proposed end with B’s start.

### Answer

**yes**. The candidate ends at six, exactly where B begins. Because the end is excluded, no slot is shared.

## Keep the failure path observable

A planner first removes the old event and then searches for a conflict. With a candidate of [4, 7), the check fails. If the implementation returns immediately, the caller loses its original reservation.

Instead, check the candidate against the current schedule before committing a change. A valid attempt produces a new record for A. An invalid attempt returns the original schedule without modifying any entries.

A useful integer-time check compares the duration before and after. If the operation is a move that must preserve duration, [3, 6) is valid and [4, 6) would be a resize. If the interface accepts a new pair of endpoints, both may be valid. Naming the method is insufficient to settle the distinction.

In this exercise the caller supplies both endpoints and resizing is allowed. A production scheduling module also has to decide how simultaneous updates are handled. Checking a snapshot and later publishing it is safe only if another writer has not changed the relevant state.

### Predict

A caller requests [7, 7) in an otherwise empty room. How many time units would this interval reserve?

### Hint

Subtract start from end. Compare the result with the positive-duration requirement.

### Answer

**0**. The endpoints are equal, so the proposed reservation is empty. The contract rejects it without changing the schedule.

## Validate a replacement interval

Write `canMove(events, id, start, end)` for a valid nonoverlapping schedule of [ID, start, end] triples. Return true only if the ID exists, the proposed interval has positive length and it does not overlap any other event.

### Starter

~~~js
function canMove(events, id, start, end) {
  if (start >= end) return false
  return events.every(([, a, b]) => end <= a || start >= b)
}
~~~

### Test cases

~~~json
[
  [[[["A",2,5],["B",6,9]],"A",4,6],true],
  [[[["A",2,5],["B",6,9]],"A",4,7],false],
  [[[["A",2,5]],"A",2,5],true],
  [[[["A",2,5]],"B",6,7],false],
  [[[["A",2,5]],"A",7,7],false]
]
~~~

### Hint

Check that the target exists. For every other interval, the candidate must lie wholly before it or wholly after it.

### Solution

~~~js
function canMove(events, id, start, end) {
  if (start >= end || !events.some(row => row[0] === id)) return false
  return events.every(([key, a, b]) => key === id || end <= a || start >= b)
}
~~~

The first condition rejects an unknown target or an empty interval. The second states a complete disjointness test for each other event. It also treats a move to the old position as valid.

Use this pure validation function before producing a new schedule. Keep the original records available for a failure-path test.

## Find every legal start for a two-hour booking

A timetable contains A from hour one to three and B from hour six to eight. A user wants to move A to a two-hour interval near B.

The move replaces A’s existing booking. Its old interval must be ignored during the conflict check. Otherwise even moving A a single hour later could appear to clash with itself.

Try four starts from four through seven. The proposed end is always two hours after the start. Because intervals are half-open, a proposed end equal to B’s start is allowed.

For each trial write the actual intersection with B. An intersection of positive length means the proposal must be rejected. Then compare your decisions with the validator’s Boolean result.

### Inputs

~~~json
[
  ["Ends at six",[[["A",1,3],["B",6,8]],"A",4,6]],
  ["Starts at five",[[["A",1,3],["B",6,8]],"A",5,7]],
  ["Starts at six",[[["A",1,3],["B",6,8]],"A",6,8]],
  ["Starts at seven",[[["A",1,3],["B",6,8]],"A",7,9]]
]
~~~

### Predict

Among integer starts from four through seven, how many proposals are legal?

### Hint

Look for a proposed end no later than six or a start no earlier than eight.

### Answer

**1**. The first proposal ends exactly when B begins. Every other proposal overlaps B by at least one hour.

### Observations

~~~json
[
  [true,"The intervals touch at six without sharing any occupied time."],
  [false,"The interval from six to seven overlaps B."],
  [false,"The proposed booking occupies the same interval as B."],
  [false,"The interval from seven to eight is already reserved."]
]
~~~

### Transfer

The room closes at ten. Allow any integer starting hour from zero onward. List all feasible two-hour starts for A, ignoring its old booking and keeping B in place.

### Worked solution

A can start at zero, one, two, three or four and finish by six. It can also start at eight and finish exactly at closing. Starts five through seven overlap B, while a start of nine would end after closing. The room’s closing rule is an extra constraint the caller must check.
