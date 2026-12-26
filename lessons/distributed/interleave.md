# Can two successful reservations produce an impossible seating chart?

A rehearsal room has one seat left. Two ticket desks each receive a request from a different student. Both see a free seat, issue a confirmation and write zero into the shared stock field. The final number looks entirely reasonable. Which evidence exposes the inconsistency? To answer, we will enumerate the ways two short operations can overlap.

## Break each operation into observable steps

Use a simplified memory model. Individual reads and writes are indivisible and all workers observe a single order of those actions that respects each worker’s program order. This model is called sequential consistency. An **interleaving** is one such order. We will model the two desks as actors A and B with separate local variables.

Each actor reads the shared stock into a private variable. If the saved number is positive, it writes back the saved value minus one and records a successful reservation. Otherwise its second step records a rejection without changing stock. Treat the decision, possible write and recording of the result as one step for this small exercise.

~~~text
A1   a = stock
A2   if a > 0, store a − 1 and accept A
B1   b = stock
B2   if b > 0, store b − 1 and accept B
~~~

Each actor’s first step must precede its own second step. That leaves six orders because choosing two positions for A among four determines the rest. A schedule where A finishes before B begins cannot oversell. The interesting schedules are the ones where both saved values come from the same initial state.

## Write an invariant that covers the promises

A test that only checks stock ≥ 0 accepts the faulty result. Instead, require stock plus the number of accepted reservations to equal the initial number of seats after the operations finish. Also require that every confirmation correspond to a unique reservation. A correct implementation has to preserve both properties in every allowed order.

One repair is to give one component exclusive access from the read through the decision and the update. Another is an atomic conditional transition that changes one to zero only while the shared value is still one. A failed conditional transition must produce a rejection or a fresh decision. Returning success from a stale local comparison recreates the original bug.

Concurrent correctness often asks whether each operation appears to take effect at one instant between its invocation and response. This is the intuition behind **linearizability**. With one initial seat and no cancellation, there is no sequential order in which both reservations could return success. That contradiction is stronger evidence than a suspicious timestamp alone.

## Enumerate every legal schedule

Start with one seat and no accepted reservations. In each row the second step of an actor uses its previously saved stock. Predict both confirmations and the final invariant value.

| Order | A reads | B reads | Accepted | Stock plus accepted |
| --- | --- | --- | --- | --- |
| A1 A2 B1 B2 | 1 | 0 | A | 1 |
| A1 B1 A2 B2 | 1 | 1 | A and B | 2 |
| A1 B1 B2 A2 | 1 | 1 | A and B | 2 |
| B1 B2 A1 A2 | 0 | 1 | B | 1 |
| B1 A1 B2 A2 | 1 | 1 | A and B | 2 |
| B1 A1 A2 B2 | 1 | 1 | A and B | 2 |

The shared stock ends at zero in every row. Four rows violate the conservation rule. This enumeration proves that the bug is possible in the model. Four failures among six listed orders do not establish a failure probability of two thirds on a real scheduler. That would require a distribution over schedules.

## A test that always passes

A developer starts actor A, waits for it to finish, starts B and checks the final stock. This test runs successfully a thousand times.

1. The test repeatedly exercises one of the legal orders.
2. A thousand successful repetitions show that all six orders satisfy the reservation contract.
3. The concurrent handler is now safe to release without testing overlapping requests.

### Feedback

1. Waiting for A forces the first schedule in the table. It is a useful sequential baseline.
2. **First error.** Repeating the same fixed order cannot cover the other five. Force a pause after both reads and verify the two returned decisions.
3. The overlapping orders include impossible double confirmations. A release check should cover the contested operation and the conservation rule.

## Add a third desk

Three actors A, B and C each have one read followed by one decision based on that saved value. There is one seat. Count the legal orders of the six distinct steps and the orders in which all three actors accept. Explain what range of successful counts is possible after introducing one shared lock held across each complete operation.

### Hint

Among all permutations, each actor’s two steps must occur in one prescribed order. For three acceptances, determine how many reads must have happened before the very first successful write.

### Solution

There are 6! unrestricted permutations. For each actor, exactly half put its read first, leaving 6!/2³ = 90 legal interleavings. For all three to accept, every read must see one before any successful write changes it to zero. The first three positions can contain the three reads in 3! orders and the last three the decisions in 3! orders. This gives 36 schedules.

With one shared lock covering each complete operation, the first actor sees one and accepts. Every later actor sees zero and rejects. Assuming all three run to completion, the number accepted is always exactly one.
