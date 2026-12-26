# Why did the attendance report lose an entire workshop?

The coordinator asks for every scheduled session and the names of students booked into it. A query returns one row per registration. It looks convincing until the coordinator notices the empty robotics session has vanished. How can the database include a session for which no booking row exists? What should the name column contain in that case?

## Follow a pair of matching rows

Use three tables. Students have student_id and name. Sessions have session_id and title. Bookings store pairs of student_id and session_id. Each pair occurs at most once and references existing parents. For this exercise there are three sessions, including one with no bookings.

An **inner join** returns a result for every pair of rows satisfying its condition. Take one session and find all booking rows with that session_id. Two matches produce two result rows with the same session title. Zero matches produce no result row. This is expected behavior when the requested unit is a registration.

A **left join** first produces those same matches, then supplies a row for any left-side row with no match. The columns from the missing right side are filled with NULL. Start from sessions to preserve all scheduled occurrences. Starting from bookings could never recover a session missing from that table.

~~~sql
SELECT s.session_id, s.title, b.student_id, p.name
FROM sessions AS s
LEFT JOIN bookings AS b
  ON b.session_id = s.session_id
LEFT JOIN students AS p
  ON p.student_id = b.student_id
ORDER BY s.session_id, b.student_id;
~~~

The second join also preserves unmatched rows. Replacing it with an inner join would discard the empty session again because its missing booking supplies no student identifier to match.

## Decide whether a condition restricts matches or final rows

Suppose the coordinator asks to show only the registrations of student 7 while still listing every session. Add `AND b.student_id = 7` to the first join’s ON condition. A session with bookings only from other students now has no qualifying match, and the left join provides an empty registration row for it.

Putting the same condition in a final WHERE clause changes the meaning. That filter acts on the result after the join. A row containing NULL in the student_id position does not satisfy equality with 7. Sessions with no eligible row disappear. The SQL may run successfully in both versions, so a test must include empty sessions and sessions containing only other students.

When predicting output size, write the number of qualifying matches beside every preserved row. For an inner join add those counts. For a left join replace each zero by one before adding. This accounts for the placeholders without treating them as actual bookings.

## Build the roster one session at a time

The students are 7 Noor, 8 Noor and 9 Leo. Sessions 21, 22 and 23 are Soldering, Robotics and Design. Bookings are (7, 21), (8, 21) and (9, 23). Trace the query in output order.

| Session | Title | Student id | Name | Origin |
| --- | --- | --- | --- | --- |
| 21 | Soldering | 7 | Noor | First booking |
| 21 | Soldering | 8 | Noor | Second booking |
| 22 | Robotics | NULL | NULL | Preserved session |
| 23 | Design | 9 | Leo | Third booking |

There are four output rows but only three bookings. If a report selects only title and name, the first two rows look identical even though they refer to different students. Removing duplicates at that stage would incorrectly reduce the reported attendance. Keep the identifiers that explain the result’s grain, the meaning of a single row.

## A repair that silently drops people

A reviewer sees the two Noor rows in the report for session 21.

1. Equal displayed names prove that the join matched the same student twice.
2. Select only the session title and name, then request distinct rows.
3. The resulting one-row roster for Soldering is the correct attendance list.

### Feedback

1. **First error.** The two identifiers are 7 and 8. Equal names are valid for different people. Compare the keys before diagnosing duplication.
2. Distinct title-name pairs answer a question about visible spellings. They lose the distinction between the two booked students.
3. Two bookings remain in the source. Return the student identifiers or another suitable disambiguating field alongside the names.

## Explain a multiplication of rows

Session 21 has two bookings and three separate equipment reservations. Both tables reference session_id and have no link to each other. A report joins sessions to bookings and to equipment on session_id, then counts the resulting rows for session 21. Predict the row count and propose a query strategy that returns exactly one row with the two correct counts. Preserve sessions that have zero of either.

### Hint

For one booked student, count the equipment records that can match that same session. Decide at which point each collection should become a single row per session.

### Solution

Every student matches all three equipment records, producing 2 × 3 = 6 rows. A count of the joined rows describes combinations. Aggregate each child table separately by session_id and then join the two small results to sessions.

~~~sql
SELECT s.session_id,
       COALESCE(b.n, 0) AS attendees,
       COALESCE(e.n, 0) AS reserved
FROM sessions AS s
LEFT JOIN (
  SELECT session_id, COUNT(*) AS n
  FROM bookings GROUP BY session_id
) AS b ON b.session_id = s.session_id
LEFT JOIN (
  SELECT session_id, COUNT(*) AS n
  FROM equipment GROUP BY session_id
) AS e ON e.session_id = s.session_id
ORDER BY s.session_id;
~~~

Each derived table contributes at most one match per session. The left joins retain every session and COALESCE replaces a missing subtotal with zero. Session 21 now reports two attendees and three reservations.
