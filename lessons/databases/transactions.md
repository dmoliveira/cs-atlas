# How can the last workshop seat be sold twice?

A session has one seat left. Two students submit their forms almost simultaneously. Each request reads “one available”, inserts a different booking and writes “zero available”. Both receive confirmation. The database has two distinct primary keys and the counter is never negative. Which rule was missed, and how can the enrollment operation enforce it?

## Write the invariant before the transaction

Let a session have a fixed capacity and one current booking per student. If the system stores a remaining counter, the intended invariant is that remaining plus the number of active bookings equals capacity. A counter between zero and capacity is necessary, but insufficient. It must also agree with the rows representing allocated places.

A **transaction** groups changes that belong to one logical operation. Atomicity lets the operation commit together or roll back together. If subtracting one seat succeeds and the booking insert fails because the student is already registered, the subtraction must be undone. Otherwise the system loses a place without giving it to anyone.

Isolation concerns how overlapping operations interact. Two individually atomic operations can still make decisions using the same earlier observation if their access pattern and isolation rules allow it. In the opening story both writers calculate a constant zero from an old value of one. The second write cannot reveal whether another booking has intervened. Start by asking what would happen if the operations were run one at a time. With a single seat only one new booking could succeed.

## Make the decision part of the update

In this exercise extend the workshop schema with a per-session inventory table. Initialize its values consistently with existing bookings.

~~~sql
CREATE TABLE inventory (
  session_id INTEGER PRIMARY KEY REFERENCES sessions(session_id),
  remaining INTEGER NOT NULL CHECK (remaining >= 0)
);
~~~

The application begins a transaction and issues a conditional update for the chosen session. Here the student and session numbers are fixed for the example. Application input would use bound parameters.

~~~sql
BEGIN;
UPDATE inventory
SET remaining = remaining - 1
WHERE session_id = 21 AND remaining > 0;
~~~

Inspect the affected-row count immediately. If it is zero, roll back and report that this request did not reserve a place. If exactly one row changed, attempt the booking. Roll back the whole transaction on any error, including a duplicate key.

~~~sql
INSERT INTO bookings(student_id, session_id) VALUES (8, 21);
COMMIT;
~~~

Use a database configuration that protects conflicting updates, and handle a concurrency abort by restarting the entire operation from a fresh transaction if appropriate. Under a serialized execution of these conditional changes, the second request cannot subtract the last place twice. Every path that changes active bookings, including cancellations, must maintain the same invariant.

## Follow a duplicate request through rollback

Capacity is three. Student 7 holds one booking, leaving two seats. Student 7 tries to enroll again and then student 8 submits a fresh request. The table shows the transaction’s own view while active and the durable result after the transaction ends.

| Event | Remaining | Bookings | Sum |
| --- | --- | --- | --- |
| Initial state | 2 | 1 | 3 |
| First update succeeds | 1 | 1 | 2 |
| Duplicate insert rejected, roll back | 2 | 1 | 3 |
| Second update succeeds | 1 | 1 | 2 |
| Insert student 8 | 1 | 2 | 3 |
| Commit | 1 | 2 | 3 |

A temporary discrepancy inside the operation is expected. The application checks agreement at the completed boundary and keeps the intermediate state private in this model. A failed statement does not universally imply that earlier successful statements have been rolled back for you. Make the failure path explicit.

## A transaction with a misleading success message

A developer writes a handler for a session with zero remaining seats.

1. Begin a transaction and execute the conditional decrement.
2. The statement returned without an error, so one seat was definitely reserved.
3. Insert the booking and commit.

### Feedback

1. Beginning the transaction and trying the guarded update is a valid first step. The condition can match zero rows.
2. **First error.** Successful execution and a changed row are different outcomes. With remaining equal to zero the condition fails and no row is updated.
3. Inserting despite a zero count could oversubscribe the session. End the transaction without a booking and return a clear unavailable result.

## Make cancellation safe to repeat

Student 7 has one booking for session 21, capacity three, and student 8 also has a place. Remaining is one. A cancellation request for student 7 is delivered twice. Design a transaction that restores exactly one seat over both calls. Include the behavior when the inventory row is unexpectedly absent. Show the committed counter and booking count after each request.

### Hint

Choose a first change whose affected-row count proves whether a booking actually existed. Use the composite key so the first change can affect at most one row.

### Solution

Begin a transaction and delete the booking whose student_id is 7 and session_id is 21. If zero rows were deleted, finish without changing inventory. If one row was deleted, increment the inventory for session 21 and require exactly one affected row. If the inventory row is missing or any statement fails, roll back the deletion as well and report the inconsistency.

The first successful cancellation leaves one booking and two seats. The second finds no matching booking, so the state remains one booking and two seats. In both committed states the sum is three. The same result assumes no new booking by student 7 occurred between retries. Distinguishing a later rebooking would require a separate booking identity or request identifier.
