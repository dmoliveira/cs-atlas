# What can callers rely on after a reservation fails?

A studio has three cameras to lend. An application offers a reserve operation and a release operation. One developer assumes a repeated reservation is harmless. Another subtracts a camera every time the function is called. The screen shows a negative number after a few retries. Before fixing either implementation, write down what each caller is entitled to expect.

## Specify the observable behavior first

A **precondition** states what a caller must supply. For this exercise every member id is a nonempty string identifying a known member. A **postcondition** describes the result and the change to visible state when an operation finishes. An **invariant** describes a property that must hold at every stable boundary of the service.

Choose a policy of at most one active camera per member. A new reservation succeeds if a camera is available and that member has no current loan. A repeated reservation returns a distinct “already reserved” result. An attempted new reservation with no cameras left reports “full”. Releasing a missing reservation reports “absent”. Every unsuccessful operation leaves all existing reservations intact.

What happens when an existing member retries while the studio is full? Two failure conditions hold at once. Define their priority. We will report the existing reservation first. A caller can then display a useful confirmation even if someone else has taken the last remaining camera. A small boundary decision can affect both the implementation order and what a user sees.

## Represent the invariant with less mutable state

Let H be the set of members holding a camera and K the fixed stock. The invariant is 0 ≤ size(H) ≤ K, with exactly one loan per member in H. Available stock can be calculated as K − size(H). Calculating it avoids having to keep a separate mutable counter synchronized with the set.

~~~js
function cameraDesk(capacity) {
  const holders = new Set()
  return {
    reserve(id) {
      if (holders.has(id)) return 'already reserved'
      if (holders.size === capacity) return 'full'
      holders.add(id)
      return 'reserved'
    },
    release(id) {
      return holders.delete(id) ? 'released' : 'absent'
    },
    available() {
      return capacity - holders.size
    },
  }
}
~~~

~~~try
// Repeat the first reservation after the desk is full. Which rule takes priority? Try releasing the same camera twice.
const desk = cameraDesk(1)
console.log(desk.reserve('A'), desk.reserve('A'))
console.log(desk.reserve('B'), desk.available())
console.log(desk.release('A'), desk.release('A'))
~~~

Assume a nonnegative integer capacity and one operation at a time. The set stays private. A caller given direct access could add members without going through the stock check. Successful insertion starts strictly below capacity and adds one, so it preserves the upper bound. Deletion either removes one existing member or changes nothing. This argument uses the preconditions and covers every return path.

## Replay two retries against one camera

Create a desk of capacity one. Member A clicks twice, B requests the same resource, and one release is repeated. Predict both the returned message and the visible count. A result can be wrong even when the count happens to be right.

| Operation | Message | Holders | Available |
| --- | --- | --- | --- |
| Reserve A | reserved | A | 0 |
| Reserve A | already reserved | A | 0 |
| Reserve B | full | A | 0 |
| Release A | released | Empty | 1 |
| Release A | absent | Empty | 1 |
| Reserve B | reserved | B | 0 |

The two repeated calls leave the same state as a single successful call. Their messages differ from the original successes. This distinction matters when describing idempotence, the property that repeating an operation has the same intended effect on state as performing it once. Specify separately what observers receive on a retry.

## A counter that passes the simplest check

An alternative implementation decrements available on every call to reserve. If the result is negative, it resets available to zero, removes the oldest reservation and installs the newcomer.

1. The public stock number stays between zero and capacity.
2. That bound proves the reservation contract is respected.
3. Replacing A with B on a full desk is acceptable because no extra camera is issued.

### Feedback

1. Clamping the visible number can preserve that numeric bound. Inspect the actual set of borrowers next.
2. **First error.** A single invariant cannot establish every postcondition. A failed reservation must preserve earlier borrowers and return the defined failure result.
3. B’s failed request must leave A’s loan intact. Test that A can still release successfully after the failed attempt.

## Reserve an entire project team

Add a reserveTeam operation that either reserves one camera for each distinct requested member or leaves the desk entirely unchanged. Reject the whole request if any member already holds a loan, then check capacity. Repeated ids inside the same request should count once. With capacity three and A already holding one, predict the outcomes for [B, B, C], then [A, D], then [D].

### Hint

Build a proposed set separately. Complete every check that could fail before changing the live set.

### Solution

~~~js
function reserveTeam(holders, capacity, ids) {
  const requested = new Set(ids)
  for (const id of requested) {
    if (holders.has(id)) return 'already reserved'
  }
  if (holders.size + requested.size > capacity) return 'full'
  for (const id of requested) holders.add(id)
  return 'reserved'
}
~~~

~~~try
// Request too many cameras, then shrink the team by one member. Does a failed request change the set of holders?
const holders = new Set(['A'])
console.log(reserveTeam(holders, 3, ['B','C','D']))
console.log([...holders])
console.log(reserveTeam(holders, 3, ['B','C','C']))
console.log([...holders])
~~~

Use this as an internal helper under the same sequential assumptions. B and C fill the two remaining places. The second request fails because A is present, and the last fails for lack of space. The final holders are A, B and C. A distributed service would also need to keep another request from changing stock between the checks and the updates.
