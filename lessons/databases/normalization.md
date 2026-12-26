# Which email address belongs on an old receipt?

A workshop organizer stores the student’s name, email, session title and room beside every booking. Noor changes email addresses. Three rows are updated and one is missed. An assistant proposes replacing the email everywhere, including on a receipt sent last month. Should every occurrence change together? Decide which facts describe the current student and which describe a historical event.

## Find the smallest set of facts that determines each value

Start with a single enrollment sheet containing student_id, session_id, student_name, current_email, title, room and booked_at. Assume each student may book each session once, each scheduled session has a single room and booked_at records the time of that student’s booking.

A **functional dependency** X → Y says that two legal rows agreeing on X must also agree on Y. It is a rule about every valid state of the data. A spreadsheet sample can disprove a proposed dependency with a counterexample. Agreement in one small sample alone cannot establish that the rule will always hold.

~~~text
student_id               → student_name, current_email
session_id               → title, room
student_id, session_id   → booked_at
~~~

The two identifiers together determine the entire sheet row. Several attributes depend on just one part of that composite key. Repeating them for every pair creates an update anomaly. It also creates an insertion problem if you need to announce a new session before there are any bookings, and a deletion problem if removing the last booking erases the only record of the room.

## Split the sheet and preserve the answers

Store one student row per student_id, with student_name and current_email. Store one scheduled occurrence per session_id with title and room. Keep the pair of identifiers and booked_at in bookings. Enforce the parent keys and the references from bookings. This is a normalization step that removes dependencies on only part of the booking key.

A **lossless** decomposition lets you reconstruct the original facts by joining the parts. Each booking must match exactly one student because its required reference points to a unique student key. The same argument gives exactly one session. Joining these rows supplies the original booking with its current descriptive details without introducing extra combinations.

A receipt’s delivery address has a different determinant. If several receipts can be sent for one booking, store a receipt_id, the booking reference or event identity, the send time and the address actually used. Two receipts for the same student can legitimately carry different addresses. Updating the current student row should leave those deliveries unchanged. Define a retention policy for historical contact details appropriate to the application.

## Trace a correction and a cancellation

Student 7 has bookings in sessions 21 and 22. Student 8 has one in 21. There is one historical receipt for student 7 at an earlier email, called Old. The student’s current email initially also reads Old. Follow the normalized records.

| Event | Student 7 current | Receipt destination | Bookings | Sessions |
| --- | --- | --- | --- | --- |
| Start | Old | Old | 3 | 2 |
| Change contact | New | Old | 3 | 2 |
| Move session 22 | New | Old | 3 | 2 |
| Cancel 7 in 22 | New | Old | 2 | 2 |
| Add session 23 | New | Old | 2 | 3 |

Moving session 22 changes a single session row. Its later cancellation removes the last registration for it but preserves the schedule itself. A roster built from a join now shows New for student 7 in session 21. A receipt audit still shows where the earlier message actually went.

## A split that invents registrations

A coordinator replaces bookings with the set of registered student ids and the set of booked session ids, keeping no table of pairs. The original pairs were (7, 21) and (8, 22).

1. Both sets contain enough information to tell which students and sessions occur somewhere.
2. Joining every student to every session will recover exactly the original bookings.
3. The pair (7, 22) is therefore a genuine registration.

### Feedback

1. The projections preserve the separate sets {7, 8} and {21, 22}. The pairing information is absent from both.
2. **First error.** Without a connecting key, combining all choices gives four pairs. Two were never registered. Keep the relationship table to preserve which identifiers occurred together.
3. Student 7 originally registered only for 21. A query cannot reconstruct a discarded relationship from the two membership sets alone.

## Normalize a room assignment with a new rule

A session has one instructor and one room. Every room has a fixed seating limit shared by all sessions there. A session may impose a smaller enrollment cap of its own. Propose tables and dependencies for room_id, room_limit, session_id, instructor_id and session_cap. Which condition requires looking at both a room and a session? What should happen if the room is changed to one with fewer seats than existing registrations?

### Hint

Imagine moving a session without changing its planned cap, then changing the limit of a room used by several sessions. Ask which rows must change in each scenario.

### Solution

Store rooms keyed by room_id with room_limit. Store sessions keyed by session_id with a required room_id reference, instructor_id and session_cap. The dependencies are room_id → room_limit and session_id → room_id, instructor_id, session_cap. Keeping room_limit inside sessions would repeat a room fact across all occurrences.

The rule session_cap ≤ room_limit compares two related rows. The number of active registrations must also stay within the cap. A move that violates either rule should be rejected or handled through a deliberate reassignment process that preserves confirmed places. Check these conditions alongside the update under a consistent transaction, including changes made from the room side.
