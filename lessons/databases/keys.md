# What makes two bookings the same booking?

At a campus workshop, two students named Noor sign up for the same session. The organizer wants both to keep their places. When one student taps the registration button twice, the second tap should never consume a second seat. Which values identify a student, which identify a session and which identify the act of booking?

## Start with what a single row means

Write a sentence for each proposed table. One student row represents one registered person. A session row represents one scheduled occurrence of a workshop. A booking row records that a particular student holds a place in a particular session. The title “Soldering” could describe many different occurrences. A session identifier refers to one of them.

A **candidate key** is a set of columns that uniquely identifies a row under the rules of the application, with no unnecessary column. A student name happens to be unique in some samples. That observation gives no lasting guarantee. Choose a student identifier assigned once and kept stable even when someone corrects their preferred name.

A table can have several candidate keys. One is designated the primary key. In the booking table, a student can attend several sessions and a session can have several students. Neither identifier alone is unique. The pair is sufficient under the rule of one place per student per occurrence. Such a key with multiple columns is called a composite key.

## Put the rules into the schema

~~~sql
CREATE TABLE students (
  student_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE sessions (
  session_id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0)
);

CREATE TABLE bookings (
  student_id INTEGER NOT NULL REFERENCES students(student_id),
  session_id INTEGER NOT NULL REFERENCES sessions(session_id),
  PRIMARY KEY (student_id, session_id)
);
~~~

Each reference is a **foreign key** to a parent row. With foreign key checks enabled, the database can reject a booking for a missing student or session. The explicit required columns keep the relationship from drifting into a row with an unknown participant. The composite primary key rejects a duplicate pair.

The check on capacity ensures a positive declared size. It never counts the rows in bookings. The system still needs a coordinated operation to admit a new booking only while space remains. Separate the constraints enforced by a single stored row from constraints that depend on a collection of rows and concurrent writers.

## Test the constraints with similar-looking names

Students 7 and 8 are both named Noor. Sessions 21 and 22 both have title Soldering, each with capacity three. The booking table starts empty. Assume every attempted insertion is independent and failed inserts leave earlier rows intact.

| Attempted pair | Decision | Stored pairs | Reason |
| --- | --- | --- | --- |
| 7, 21 | Accept | 1 | Both parents exist |
| 8, 21 | Accept | 2 | Different student |
| 7, 21 | Reject | 2 | Duplicate pair |
| 7, 22 | Accept | 3 | Different occurrence |
| 9, 22 | Reject | 3 | Student 9 absent |

There are three registrations, two students and two scheduled occurrences. Grouping by name or title would collapse distinct identities. Changing the name of student 8 later requires only an update to one parent row. The existing booking still points to the same person.

## The extra identifier

A developer replaces the composite primary key with an automatically assigned booking_id. The two foreign keys remain required, but there is no uniqueness constraint on their pair.

1. Each inserted row now receives its own distinct booking identifier.
2. This guarantees that one student cannot book the same session twice.
3. A double tap will be rejected as a duplicate primary key.

### Feedback

1. A fresh unique identifier distinguishes two stored rows. It can be useful when other tables need to reference a booking.
2. **First error.** Different identifiers can label the same student-session pair. Add a unique constraint on that pair to enforce the business rule.
3. The second tap can receive another identifier and pass the primary key check. Reject duplicates using the values that actually define a repeated registration.

## Keep cancellation history without blocking rebooking

The workshop now needs to remember every booking and cancellation. A student may cancel and later book the same session again, while still holding at most one current place. Propose a design that preserves the original current-booking rule and records a complete sequence of events. Show the rows after student 7 books, cancels and rebooks session 21. Explain why the timestamp alone may be an unreliable event key.

### Hint

Separate what is true now from what happened over time. An event can refer to a student and session even after their current booking row has disappeared.

### Solution

Keep bookings with its composite key for active places. Add a booking_events table with a unique event_id, references to the student and session, a recorded time and an event kind such as book or cancel. The event references the stable parents so deleting a current place leaves its history intact.

After the three actions, bookings contains one pair (7, 21). The history contains three separate rows with event ids 1, 2 and 3 for book, cancel and book. Two actions can share a timestamp at the clock’s available precision. Give events distinct ids and define their order explicitly. Apply each state change and its event insertion in one transaction so a failure cannot leave one without the other.
