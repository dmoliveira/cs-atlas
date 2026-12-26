# Which sessions are half full, and does an empty one count?

A workshop director wants two reports. One should show every session and its current number of bookings, including zero. The other should list only sessions that have filled at least half their capacity. A first attempt gives the empty workshop one attendee and incorrectly promotes a session with two people in five seats. How should a query express the intended arithmetic?

## Decide what one output row means

A **group** collects rows that agree on selected expressions. If the report promises one row per scheduled occurrence, group by the session identifier. A course title may be repeated across days. Grouping only by title would merge those occurrences. Include the displayed title and capacity in the grouping list when selecting them alongside a count.

Begin with sessions and left join bookings by session_id. Every session appears, including a session with no matching booking. That empty case contributes one row containing NULL values for the right-side columns. Counting every joined row would give one. Counting a required column from the matched booking counts only actual registrations.

~~~sql
SELECT s.session_id, s.title, s.capacity,
       COUNT(b.student_id) AS booked,
       s.capacity - COUNT(b.student_id) AS free
FROM sessions AS s
LEFT JOIN bookings AS b ON b.session_id = s.session_id
GROUP BY s.session_id, s.title, s.capacity
ORDER BY s.session_id;
~~~

COUNT(*) counts rows. COUNT(expression) counts rows where the expression is present. The chosen student_id is required for every real booking, which makes it a reliable signal that a match occurred. An optional note field would miss booked students who left the note blank.

## Filter at the right stage of the calculation

A WHERE condition selects individual rows before the groups are calculated. A HAVING condition decides which groups to keep using their computed values. To find sessions filled to at least half their positive capacity, compare twice the number booked with capacity. This avoids relying on how a particular database rounds integer division.

~~~sql
SELECT s.session_id, COUNT(b.student_id) AS booked
FROM sessions AS s
LEFT JOIN bookings AS b ON b.session_id = s.session_id
WHERE s.capacity > 0
GROUP BY s.session_id, s.capacity
HAVING 2 * COUNT(b.student_id) >= s.capacity
ORDER BY s.session_id;
~~~

For a capacity of five, the required count is three because two bookings fill only 40 percent. The doubled comparison includes an exact half when the capacity is even. If the report instead required strictly more than half, replace the final greater-than-or-equal comparison with strict greater-than.

The SQL here describes the logical result. A database can carry out steps in a different physical order when that preserves the answer. Predicting output rows from the logical stages makes it easier to catch a mistaken filter before interpreting any performance measurements.

## Evaluate the report before running it

Sessions 21 through 24 have capacities 4, 3, 5 and 2. Their booking counts are 2, 0, 2 and 2. Assume one current booking per student per session. Compute both counts from the left join and decide which groups survive the half-full filter.

| Session | COUNT(*) | Count student ids | Free seats | Keep? |
| --- | --- | --- | --- | --- |
| 21 | 2 | 2 | 2 | Yes, 4 ≥ 4 |
| 22 | 1 | 0 | 3 | No, 0 < 3 |
| 23 | 2 | 2 | 3 | No, 4 < 5 |
| 24 | 2 | 2 | 0 | Yes, 4 ≥ 2 |

There are seven rows in the joined input and six genuine bookings. The free-seat counts sum to eight, which equals fourteen seats minus six bookings. These independent totals would expose a fictitious booking in the empty workshop. The second report keeps only 21 and 24.

## An average with a hidden weighting choice

An organizer combines a two-seat session with two bookings and a ten-seat session with two bookings.

1. Their individual occupancy percentages are 100 and 20.
2. Their unweighted average occupancy is 60 percent.
3. Therefore 60 percent of all twelve seats are booked.

### Feedback

1. Two of two is full and two of ten is one fifth. These are correct per-session percentages.
2. Treating both sessions as equally important produces an average of (100 + 20)/2 = 60 percent.
3. **First error.** A seat-level percentage weights larger sessions more. Four of twelve seats are occupied, about 33.3 percent. Name the unit being averaged.

## Find repeat participants without double counting

The director now wants students booked in at least two different sessions, with one row per student and a count of those sessions. Students 7 and 8 have the same name. Student 7 has places in 21 and 23, student 8 only in 21 and student 9 in 23 and 24. Write the query and expected rows. If a later join adds multiple workshop materials per session, how could you protect this count from multiplication?

### Hint

Group by identity. The current booking key makes each pair unique, but multiplying a booking into several material rows can break that convenient property.

### Solution

~~~sql
SELECT student_id, COUNT(*) AS session_count
FROM bookings
GROUP BY student_id
HAVING COUNT(*) >= 2
ORDER BY student_id;
~~~

The result is (7, 2) and (9, 2). The two Noor records remain separate because the grouping column identifies the person. Every booking contributes one distinct session for that student under the composite key.

Compute the totals before adding any materials, or count distinct session_id values within each student’s group if the joined input still preserves every booking. An inner join to materials could drop sessions without materials altogether. Distinct counting cannot recover missing rows, so verify which registrations survive the join.
