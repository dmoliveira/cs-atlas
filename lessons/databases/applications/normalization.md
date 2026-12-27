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

## Follow a title correction through two levels of references

A library owns two copies of one book and a single copy of another. Three historical loans reference those physical copies. The report displays the title found by following the copy’s book ID.

A catalog editor corrects the first title. Both loan rows for that book immediately show the correction when the report is regenerated. The second book is unaffected even when its title happens to be identical.

Use the four catalog snapshots below. First change the title, then give both books the same title, and finally change the order of the loan records. Observe which data changes require editing one stored fact and which affect only report ordering.

The report describes current catalog titles. A historical receipt that must preserve wording at the time of checkout would require a separate snapshot or a versioned title record.

### Inputs

~~~json
[
  ["First catalog",[[[1,"Trees"],[2,"Graphs"]],[[11,1],[12,1],[21,2]],[[5,11],[7,12],[8,21]]]],
  ["Title corrected",[[[1,"Tree Search"],[2,"Graphs"]],[[11,1],[12,1],[21,2]],[[5,11],[7,12],[8,21]]]],
  ["Same title",[[[1,"Tree Search"],[2,"Tree Search"]],[[11,1],[12,1],[21,2]],[[5,11],[7,12],[8,21]]]],
  ["Loans reordered",[[[1,"Tree Search"],[2,"Graphs"]],[[11,1],[12,1],[21,2]],[[8,21],[7,12],[5,11]]]]
]
~~~

### Predict

How many report rows change when moving from the first catalog to the corrected catalog?

### Hint

Find the loans whose copies refer to book one.

### Answer

**2**. Loan five uses copy eleven and loan seven uses copy twelve. Both copies point to book one, so both rows change.

### Observations

~~~json
[
  [[[5,"Trees"],[7,"Trees"],[8,"Graphs"]],"Two loans resolve to the same book through different copies."],
  [[[5,"Tree Search"],[7,"Tree Search"],[8,"Graphs"]],"One catalog change appears in two report rows."],
  [[[5,"Tree Search"],[7,"Tree Search"],[8,"Tree Search"]],"The matching strings do not merge the distinct book IDs."],
  [[[8,"Graphs"],[7,"Tree Search"],[5,"Tree Search"]],"The report follows the new order of loan IDs."]
]
~~~

### Transfer

The team needs both the title at checkout and the current title. Outline a data model that preserves these two meanings when a book is renamed.

### Worked solution

Keep the current title on the book row. Store the title at checkout as a historical value on the loan or reference a numbered title revision. The report can then show both versions. A correction to the current title should not silently change the archived receipt.
