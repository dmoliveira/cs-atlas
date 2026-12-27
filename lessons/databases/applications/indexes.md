# Which index answers the librarian’s daily question?

A librarian requests all open loans due before a selected day, in due-date order. The Loans table contains returns as well as outstanding items. A full scan can evaluate the predicate, but it may inspect thousands of irrelevant records.

Use the query below. In this model due_day is a nonnegative integer day number and loan_id uniquely identifies a loan. The second ordering field gives a deterministic tie rule.

~~~sql
SELECT due_day, loan_id
FROM Loans
WHERE returned_at IS NULL AND due_day < 20
ORDER BY due_day, loan_id
~~~

A partial index can contain only the open rows, ordered by due day and ID.

~~~sql
CREATE INDEX open_deadlines
ON Loans(due_day, loan_id)
WHERE returned_at IS NULL
~~~

The order lets the database start at the earliest open deadline and stop as soon as the deadline reaches 20. In a model where the index contains everything needed for the projection, no additional record reads are necessary.

Imagine the open index holds keys (10, 8), (12, 9), (12, 15), (20, 3) and (25, 6). Exactly three rows qualify. A returned loan with a due day of eight cannot appear because it does not satisfy the index predicate.

### Predict

For the illustrated index, how many rows qualify if the cutoff changes from 20 to 12 and the comparison is still strict?

### Hint

All entries with due day equal to the cutoff are excluded.

### Answer

**1**. Only (10, 8) is strictly earlier than 12. Both entries with day 12 are beyond the requested range.

## Estimate page work for a range query

Suppose a sorted index contains 120 open entries packed into pages of ten entries. Its root is already cached. A range starts at entry 18 and ends just before entry 43, using zero-based positions.

The first key lies in leaf page one. The last qualifying key is at index 42 in leaf page four. The scan needs pages one, two, three and four, even though the range contains only 25 entries.

Dividing 25 by ten and rounding up predicts three pages. That calculation assumes the range begins at a page boundary. A partly used first page can increase the number.

Now request an additional field that the index does not contain. The database may need to look up each of the 25 associated rows. These reads can be inexpensive if the records share cached pages. They can be costly if they are spread over many storage locations.

An index can also increase work for a return. Updating returned_at removes the row from the open index. The database must maintain that structure as well as the table. A useful comparison includes both lookup workload and update frequency.

### Predict

An index has eight entries per page. A query selects entries 7 through 16 inclusive. How many leaf pages does the range touch?

### Hint

Find the page containing entry seven and the page containing entry sixteen. Include both ends.

### Answer

**3**. The range touches pages zero, one and two. It includes one entry from page zero, eight from page one and one from page two.

## Count the pages for a half-open index range

Implement `leafPages(start, end, perPage)` for nonnegative integer positions with start at most end and a positive page capacity. Return the number of index pages containing a key at a position in [start, end). The index is packed from position zero.

### Starter

~~~js
function leafPages(start, end, perPage) {
  return Math.ceil((end - start) / perPage)
}
~~~

### Test cases

~~~json
[
  [[18,43,10],4],
  [[0,20,10],2],
  [[7,17,8],3],
  [[12,12,8],0],
  [[8,9,8],1]
]
~~~

### Hint

The last qualifying index is end minus one. Handle the empty interval before you compute a last page.

### Solution

~~~js
function leafPages(start, end, perPage) {
  if (start === end) return 0
  const first = Math.floor(start / perPage)
  const last = Math.floor((end - 1) / perPage)
  return last - first + 1
}
~~~

The requested entries cover a contiguous run of leaf pages. The count includes both the first and last pages. An exact boundary at the exclusive end does not require the following page for the requested entries.

This model counts qualifying data pages. A real range scan may inspect an additional entry to detect the stopping boundary. Distinguish the estimate from the observed query plan in your project.

## Shift a range without changing its length

A sorted leaf index holds eight entries per page. The application needs exactly eight consecutive entries. A developer estimates that each query will touch one leaf page because the range and page are the same size.

For the range [8, 16), the estimate is correct. Both endpoints fall on page boundaries. Move the start one position to the right. The last entry now falls on the following page.

The program receives the start, exclusive end and page capacity. Keep the range length constant and shift its position. Count the sets of page numbers rather than the entries alone.

Each query has the same number of qualifying rows. If every leaf page requires a separate read, the number of reads can still change with alignment.

### Inputs

~~~json
[
  ["Aligned at eight",[8,16,8]],
  ["One position later",[9,17,8]],
  ["Half a page later",[12,20,8]],
  ["Aligned at sixteen",[16,24,8]]
]
~~~

### Predict

How many distinct leaf pages would be read if all four queries shared a cache that never evicts a page?

### Hint

Take the union of the pages touched by the four ranges.

### Answer

**2**. Only pages one and two are needed. Their shared use lets a cache satisfy the repeated requests.

### Observations

~~~json
[
  [1,"All eight entries occupy page one."],
  [2,"Seven entries use page one and the last uses page two."],
  [2,"There are four qualifying entries on each of two pages."],
  [1,"The entire range occupies page two."]
]
~~~

### Transfer

Suppose the start is uniformly distributed over the eight possible positions within a leaf page. For an eight-entry query, what is the expected number of pages touched?

### Worked solution

Exactly one start position is aligned and requires one page. The other seven positions require two. The expected count is (1 × 1 + 7 × 2)/8 = 15/8, or 1.875. Dividing the requested length by the capacity alone would underestimate typical work.
