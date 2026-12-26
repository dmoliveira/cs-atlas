# Why can adding an index make one screen faster and another slower?

A workshop site needs two views. A student opens “My sessions” by student number. An instructor opens a roster by session number. The bookings table has a primary key ordered by student_id then session_id. Both screens use those same columns, yet the instructor’s view scans far more entries. Which order would help it, and what would that change cost on the registration form?

## Imagine the keys on sorted pages

An ordered index stores search keys with enough information to find the associated records. In a simplified tree index, upper pages contain separator keys that direct a lookup toward a child page. Leaf pages hold ordered entries. A comparison in one upper page can select among many child pages because the page contains many separators. The maximum number of children is the **fan-out**.

Suppose a root directs a lookup to one of fifty child pages, each holding up to one hundred keys. At full occupancy, two page visits can identify one of five thousand entries. Searching within a page still requires comparisons. A page visit may already be served from memory. Count comparisons, page visits and physical reads separately.

For a composite key, compare the first field, then use the second to settle ties. The sorted pairs (7, 21), (7, 24), (8, 21), (9, 23) place the bookings of student 7 together. The two bookings of session 21 have another session between them. The order of columns determines which groups form a continuous range.

## Design for an actual query

~~~sql
CREATE INDEX roster_order
ON bookings(session_id, student_id);

SELECT student_id
FROM bookings
WHERE session_id = 21
ORDER BY student_id;
~~~

With this index, the entries for session 21 form a consecutive run ordered by student. A search can find the start, then advance until the session id changes. The two requested columns are both in the index. Depending on the storage engine and visibility checks, this may reduce visits to the underlying table. Fetching student names still requires access to students.

Every additional index takes space and must be maintained when relevant rows change. A new booking may now update two ordered structures. A query returning nearly every row might be cheaper to satisfy with a sequential scan. The presence of an index gives a planner a possible access path. It does not force every query to use it.

Before changing the production layout, record representative query sizes, inspect the chosen plans and compare both read and insertion work. A classroom sample with four rows is useful for correctness. It reveals little about performance at a million rows.

## Estimate the page visits for a range

Assume a packed teaching index with 12000 entries, 100 per leaf and at most 20 children per internal page. The root is in memory. All other pages start cold and adjacent leaves are linked. A requested range contains 230 entries starting at zero-based position 80 of a leaf.

| Question | Calculation | Result |
| --- | --- | --- |
| Leaf pages in index | 12000 / 100 | 120 |
| Parent pages above leaves | 120 / 20 | 6 |
| Root pages | Ceiling of 6 / 20 | 1 |
| Entries in first leaf | 100 − 80 | 20 |
| Leaves for remaining entries | Ceiling of 210 / 100 | 3 |
| Cold reads | 1 parent + 4 leaves | 5 |

The first descent visits the cached root, one internal page and one leaf. Following leaf links finds the remaining entries without repeating that descent. This estimate covers index pages only and assumes the requested range length is known. Looking up additional columns from widely scattered records could dominate the cost.

## The reversed pair

A reviewer studies the original index ordered by student_id, then session_id.

1. Every entry contains the session number somewhere in its key.
2. All bookings for a particular session therefore occupy one continuous region of the index.
3. Finding the first occurrence is enough to read all its bookings by scanning until the next different session.

### Feedback

1. The field is present, so an index entry can reveal its session. Position in the ordering is a different issue.
2. **First error.** Student id is compared first. Session 21 for student 7 can be followed by session 24 for the same student before session 21 for student 8.
3. Stopping after that first change would omit later students. Put session first for a contiguous roster range or use a plan that checks all relevant regions.

## Compare two proposed page sizes

Keep 12000 entries and a cached root. Design A is the index in the trace. Design B holds 200 entries per leaf and up to 40 children per internal page. For B calculate the number of pages at each level. Compare cold reads for a single key and for a range of 230 entries starting at position 80 in a leaf of either design. Why does this calculation alone fail to establish which design has lower elapsed time?

### Hint

Count tree levels separately from the number of leaves consumed by a range. In the larger design the starting leaf has more free positions after index 80.

### Solution

Design B requires 60 leaves, two internal parents and one root. Both designs have three levels, so a single key takes two cold reads after the cached root. The larger leaf has 120 positions remaining from index 80. The other 110 entries fit in one additional leaf. B therefore needs one parent and two leaves, three cold reads compared with five for A.

A larger page can take longer to move and occupy more cache space. Actual occupancy, compression, buffering and later table access can change the result. Compare workloads using time and bytes transferred alongside page counts.
