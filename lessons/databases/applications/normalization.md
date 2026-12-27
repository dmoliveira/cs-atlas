# Where should a library store its return address?

A library exports a sheet with loan ID, copy ID, book ID, book title, reader ID, current email and due day. One reader borrows two copies of the same book. Their email and the book title appear twice. A later correction made on one row leaves the other inconsistent.

A **functional dependency** says that one set of values determines another. In this library, a copy determines its book. A book determines its current title. A reader determines their current email. A loan determines its copy, reader and due day.

Write the dependencies before deciding which columns belong together. A title can change without a new loan. An email can change even if a reader has no active loan. The sheet cannot represent either change independently without duplicated data or placeholder rows.

~~~text
Books       book_id, title
Copies      copy_id, book_id
Readers     reader_id, email
Loans       loan_id, copy_id, reader_id, due_day
~~~

The key of each relation determines the other listed attributes. A correction to the reader’s current address touches one row. The library can store a new reader before the first loan. A returned loan can be retained without freezing the current contact address.

This decomposition assumes that a copy belongs to one book and a reader has one current email. Several valid contact addresses would require another relationship. A schema should express the actual policy.

### Predict

One reader is associated with 18 historical loans. How many stored current-email values need updating after the decomposition if that reader has a single current email?

### Hint

Find the table where the current email belongs and use the reader’s identifier.

### Answer

**1**. There is one reader row. All 18 loans reach the updated email through the same reader ID.

## Rebuild a report without inventing rows

A report needs the loan ID, title, email and due day. Join the loan to its copy, the copy to its book and the loan to its reader.

~~~sql
SELECT l.loan_id, b.title, r.email, l.due_day
FROM Loans AS l
JOIN Copies AS c ON c.copy_id = l.copy_id
JOIN Books AS b ON b.book_id = c.book_id
JOIN Readers AS r ON r.reader_id = l.reader_id
ORDER BY l.loan_id
~~~

Under the key and foreign-key rules, each loan has exactly one matching copy, one book through that copy and one reader. The join therefore produces one row per loan. This is the reason the split preserves the report.

Joining on title alone would be unsafe. Different books can have the same title. A matching title could supply several rows for one loan or attach the wrong edition. Identifiers preserve the intended relationship even when displayed values collide.

A notice sent to the borrower in the past represents a different fact. It records the address actually used at the time. Store it with the notice, or refer to an address version. A current address lookup would incorrectly change that history.

### Predict

A report contains two loans for different copies of the same title. A second edition has the same title. If the joins use unique copy and book identifiers, how many report rows come from those two loans?

### Hint

Each copy links to just one book ID. The matching title of the other edition does not affect the join.

### Answer

**2**. Each loan contributes one result. A title-based lookup could multiply the rows, but the key-based join gives a unique match.

## Reconstruct a title report by identifiers

Implement `loanTitles(books, copies, loans)`. Books contain [book ID, title], copies contain [copy ID, book ID] and loans contain [loan ID, copy ID]. All IDs and references are valid. Return [loan ID, title] for every loan in input order.

### Starter

~~~js
function loanTitles(books, copies, loans) {
  const titles = new Map(books)
  return loans.map(([id, copy]) => [id, titles.get(copy)])
}
~~~

### Test cases

~~~json
[
  [[[[42,"Maps"]],[[101,42],[102,42]],[[1,101],[2,102]]],[[1,"Maps"],[2,"Maps"]]],
  [[[[1,"A"],[2,"B"]],[[1,2],[2,1]],[[5,1],[4,2]]],[[5,"B"],[4,"A"]]],
  [[[[1,"A"]],[[9,1]],[]],[]],
  [[[[4,"Echo"],[7,"Echo"]],[[20,7]],[[8,20]]],[[8,"Echo"]]]
]
~~~

### Hint

First map each copy to its book ID. Then use that identifier to retrieve the title.

### Solution

~~~js
function loanTitles(books, copies, loans) {
  const titles = new Map(books)
  const bookFor = new Map(copies)
  return loans.map(([id, copy]) => [id, titles.get(bookFor.get(copy))])
}
~~~

The two maps represent two separate relationships. In the second test the copy IDs happen to match real book IDs, but they refer to different books. That exposes an incorrect shortcut that would look plausible on many fixtures.

Compare the number of returned rows with the number of loans. Also inspect the identities and titles. A one-to-one row count alone does not prove that every relationship was followed correctly.
