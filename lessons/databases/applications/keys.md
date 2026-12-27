# Which identifier belongs on a library loan?

A library owns two physical copies of the same book. One is on the shelf and the other is on loan. A row that says only “Reader 7 borrowed book 42” cannot identify which copy should be marked unavailable.

Start with the meaning of one row. A book describes a title or edition. A copy describes one item with a barcode. A loan describes one borrowing event. Each needs an identifier stable across the changes that the record can undergo.

~~~text
Books       (book_id, title)
              42       River Maps
Copies      (copy_id, book_id)
             101          42
             102          42
Loans       (loan_id, copy_id, reader_id, returned_at)
              61       101         7       NULL
~~~

The key of Books is book_id. The key of Copies is copy_id, and its book_id references Books. Two rows may share that book_id. The key of Loans is loan_id. Its copy_id references the particular physical item.

A **foreign key** requires the referenced row to exist. It cannot establish that a copy is available. A second loan with a new loan_id and the same copy_id could satisfy both key checks while violating the library’s lending policy.

To protect that policy, distinguish the identity of a historical loan from the uniqueness of a currently open loan. A returned copy can be borrowed again without erasing its earlier history.

### Predict

Book 42 has copies 101 and 102. The first copy has two returned loans and one open loan. The second copy has no loan history. Enter the number of copies available and the number of loan rows that should be retained.

### Hint

Count open loans by physical copy. Then count the history rows independently.

### Answer

**1, 3**. Only copy 102 is available. All three loans of copy 101 remain in the history, including the two returned ones.

## Enforce uniqueness only while a loan is open

In SQLite, a partial unique index can select exactly the rows where the return time is absent. The following statement assumes Loans already exists and uses a null return time for an open loan.

~~~sql
CREATE UNIQUE INDEX one_open_per_copy
ON Loans(copy_id)
WHERE returned_at IS NULL
~~~

The index contains copy_id for each open loan. Inserting a second open loan for the same copy would create a duplicate key and fail. Updating the old loan with a return time removes its entry from the index. A later borrowing can then use that copy again.

A full unique constraint on copy_id would block any second borrowing, including a legal one after return. A unique constraint on the pair of copy_id and returned_at would also be unsuitable. Under SQLite’s usual uniqueness rules, nulls do not compare as equal for this purpose. Two open rows could both pass.

The schema should also declare copy_id as required. An unknown copy cannot stand for a physical item. Foreign key enforcement and the partial index solve different problems and both are needed for the project.

### Predict

A returned loan for copy 101 is followed by a new open loan for copy 101. With the partial unique index above, can the new loan be recorded if no other open loan exists for that copy?

### Hint

Only rows with a null return time participate in the index.

### Answer

**yes**. The returned loan is outside the index. The new open loan contributes the only indexed entry for copy 101.

## Check one active loan per physical copy

Implement `validLoans(copies, loans)` for distinct copy IDs and rows [copy ID, returned]. The second field is Boolean, with true meaning the loan has ended. Return true exactly when all loans reference known copies and each copy has at most one open loan.

### Starter

~~~js
function validLoans(copies, loans) {
  const known = new Set(copies)
  return loans.every(([id]) => known.has(id))
}
~~~

### Test cases

~~~json
[
  [[[101,102],[[101,true],[101,false]]],true],
  [[[101],[[101,false],[101,false]]],false],
  [[[101],[[102,true]]],false],
  [[[101,102],[[101,false],[102,false]]],true],
  [[[],[]],true]
]
~~~

### Hint

Use one set for known copies and another for copy IDs already seen in an open loan.

### Solution

~~~js
function validLoans(copies, loans) {
  const known = new Set(copies)
  const open = new Set()
  for (const [id, returned] of loans) {
    if (!known.has(id)) return false
    if (!returned) {
      if (open.has(id)) return false
      open.add(id)
    }
  }
  return true
}
~~~

All rows must pass the membership test. Only open rows participate in the duplicate test. This independent check can audit a small table loaded from a file. In the project, use the database constraint to enforce the rule during concurrent writes.
