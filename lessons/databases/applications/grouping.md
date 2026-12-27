# How many readers have overdue items?

A daily report groups open loans by reader. The librarian wants to know how many readers have more than one overdue item. A second report should show every reader, including those whose open loan count is zero.

Consider four readers. Reader A has two overdue loans and one due tomorrow. B has no loans. C has one loan returned last week. D has one overdue loan. The number of open loans is four. The number overdue is three. Only A has more than one overdue item.

The phrase “how many readers” specifies the unit of counting. Counting loan rows with an overdue date gives three. Grouping by reader first makes it possible to test the threshold separately for each person.

~~~sql
SELECT reader_id, COUNT(*) AS overdue
FROM Loans
WHERE returned_at IS NULL AND due_day < 20
GROUP BY reader_id
HAVING COUNT(*) > 1
ORDER BY reader_id
~~~

The row filter selects open loans due before day 20. The grouping step forms a collection per reader. The group filter then applies the threshold to each collection. Day 20 itself is still on time in this convention.

### Predict

A fifth reader has one open loan due on day 19 and another due on day 20. At the start of day 20, will this reader appear in the threshold report?

### Hint

Apply the strict due-day condition before counting loans for the reader.

### Answer

**no**. Only the loan due on day 19 is overdue. A count of one fails the requirement of more than one.

## Retain readers with zero qualifying loans

Start the second report with Readers. Join open loans, keeping the open condition in the join. Count only non-null loan identifiers. This preserves a row for every reader while making its count reflect actual loans.

~~~sql
SELECT r.reader_id, COUNT(l.loan_id) AS open_count
FROM Readers AS r
LEFT JOIN Loans AS l
  ON l.reader_id = r.reader_id AND l.returned_at IS NULL
GROUP BY r.reader_id
ORDER BY r.reader_id
~~~

A reader with no open loan has one joined row with no loan ID. Counting all rows would give one for that reader. Counting loan_id gives zero. A reader with two open loans has two non-null IDs and contributes two to either count.

The distinction affects averages. The original four readers have open counts 3, 0, 0 and 1, with a mean of one. Averaging only the two readers who currently borrow gives two. Both are valid statistics for their specified populations.

If two reports use the same word “average”, check whether their denominators match. A change in who is included can move the result without changing a single loan.

### Predict

The counts for five readers are 3, 0, 0, 1 and 2. Enter the average for all readers and the average for readers with an open loan.

### Hint

The numerator is the sum of the five counts. Use a different number of readers for each denominator.

### Answer

**1.2, 2**. Six open loans across five readers give 1.2. Across the three active borrowers they give two.

## Count overdue loans for every reader

Write `overdueCounts(readers, loans, today)`. The reader list contains distinct IDs. Each loan is [reader ID, due day, returned]. Return counts in the same order as readers. Include only open loans with a due day strictly before today. Ignore loan rows for IDs absent from the list.

### Starter

~~~js
function overdueCounts(readers, loans, today) {
  const counts = new Map()
  for (const [id, due, returned] of loans) {
    if (due <= today) counts.set(id, (counts.get(id) ?? 0) + 1)
  }
  return readers.map(id => counts.get(id) ?? 0)
}
~~~

### Test cases

~~~json
[
  [[["A","B","C","D"],[["A",10,false],["A",19,false],["A",21,false],["C",15,true],["D",2,false]],20],[2,0,0,1]],
  [[[1,2],[[1,20,false],[2,20,true]],20],[0,0]],
  [[[2,1],[[1,15,false],[9,5,false]],20],[0,1]],
  [[[1,2,3],[],5],[0,0,0]],
  [[[],[[1,5,false]],20],[]]
]
~~~

### Hint

Check both the current loan status and the strict due-date comparison. Keep zero counts when no row qualifies.

### Solution

~~~js
function overdueCounts(readers, loans, today) {
  const counts = new Map(readers.map(id => [id, 0]))
  for (const [id, due, returned] of loans) {
    if (counts.has(id) && !returned && due < today) {
      counts.set(id, counts.get(id) + 1)
    }
  }
  return readers.map(id => counts.get(id))
}
~~~

The initial map contributes one group for every requested reader. A qualifying row increments exactly one group. Readers with only historical loans retain zero.

Test the project report with a reader who has no activity and another with only returned loans. Both should stay visible. Compare the sum of overdue counts against a separate count of qualifying rows.
