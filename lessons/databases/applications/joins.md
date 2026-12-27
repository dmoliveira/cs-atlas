# Why did the availability report lose a book?

The library owns copies 101 and 102 of book 42 and copy 103 of book 55. Copy 101 has one open loan. Copy 102 has two returned loans. Copy 103 has no loan history. The report should list copies 102 and 103.

An inner join from copies to loans supplies one row for 101 and two for 102. It supplies none for 103 because no loan matches. Filtering the result for returned loans keeps two rows for 102, although there is only one available copy.

A left join against open loans gives the report a different shape. Begin with one row per copy. Match only loans whose return time is null. A copy with no matching open loan receives an empty right-hand side.

~~~sql
SELECT c.copy_id
FROM Copies AS c
LEFT JOIN Loans AS l
  ON l.copy_id = c.copy_id AND l.returned_at IS NULL
WHERE l.loan_id IS NULL
ORDER BY c.copy_id
~~~

Here loan_id is a non-null primary key. Testing it for null reliably identifies the rows created because no open loan matched. Copy 102 qualifies despite its returned loans. Copy 103 qualifies despite its lack of history.

Be careful with the return-time field itself. A real open loan has a null return time, and an unmatched row also has null values. Testing just that field after joining cannot distinguish the two situations.

### Predict

A fourth copy has one returned loan and one open loan. How many copies are available in the expanded example?

### Hint

An old return supplies evidence about the past. Look for a current open loan for each copy.

### Answer

**2**. The fourth copy has an open loan and is unavailable. The available copies remain 102 and 103.

## Answer the question as an existence test

Another way to ask for available copies is to keep a copy only if there does not exist an open loan for it. The SQL states that condition directly.

~~~sql
SELECT c.copy_id
FROM Copies AS c
WHERE NOT EXISTS (
  SELECT 1 FROM Loans AS l
  WHERE l.copy_id = c.copy_id AND l.returned_at IS NULL
)
ORDER BY c.copy_id
~~~

The inner query is correlated with the outer row through c.copy_id. For each physical copy, the database checks whether at least one matching row exists. The constant 1 is just a placeholder. The existence test does not read it as a count.

If an import accidentally created two open loans for a copy, the existence query would still exclude that copy. A report that counts joined rows could instead count the same outstanding item twice. A duplicate audit should identify the data error separately.

An index on the open copy IDs can support the lookup. The SQL describes the desired result. The query planner chooses how to obtain it, so measure the actual plan before assuming which expression is faster.

### Predict

Under the availability query, can a copy with three returned loans and no open loan appear more than once if Copies has a unique copy_id?

### Hint

The outer query visits each copy row once. Consider what the existence test returns for one copy.

### Answer

**no**. The test yields one Boolean decision for that outer row. All three old loans fail the open condition, so the copy appears exactly once.

## Write an independent availability check

Implement `available(copies, loans)` for a list of distinct physical copy IDs and rows [copy ID, returned]. Return the available IDs in the original copy order. A copy is available if it has no open loan.

### Starter

~~~js
function available(copies, loans) {
  const returned = new Set(loans.filter(row => row[1]).map(row => row[0]))
  return copies.filter(id => returned.has(id))
}
~~~

### Test cases

~~~json
[
  [[[101,102,103],[[101,false],[102,true],[102,true]]],[102,103]],
  [[[7,9],[]],[7,9]],
  [[[1],[[1,true],[1,false]]],[]],
  [[[1,2],[[2,false],[1,false]]],[]],
  [[[5,2,8],[[8,false]]],[5,2]]
]
~~~

### Hint

Collect the set of copies with open loans. Exclude those copies from the full list.

### Solution

~~~js
function available(copies, loans) {
  const borrowed = new Set()
  for (const [id, returned] of loans) {
    if (!returned) borrowed.add(id)
  }
  return copies.filter(id => !borrowed.has(id))
}
~~~

A copy with no history cannot appear in the borrowed set, so it survives. A copy with an open loan remains excluded even if it also has returned loans. Repeated open rows produce only one set member.

Run both SQL formulations on the same small fixture. Compare their sorted results with a sorted copy of the JavaScript answer. That checks the query’s meaning without depending on its execution plan.

## Check whether loan history changes availability

A library lists physical copies 8, 3 and 6 in that display order. A staff member needs the IDs of available copies. Copy 8 has an open loan. Copy 3 has no loans yet. Copy 6 has been returned.

A common join mistake is to select rows with a returned loan. That misses the copy with no history. It can also show a copy as available merely because its previous loan ended, even while a different loan remains open.

Keep the copies fixed. Add returned loans, then add a new open loan for copy 6. Finally close the remaining open loan for copy 8. The result should preserve the original display order and list each available copy once.

Think of the query as a set difference. Begin with the known copies. Remove each ID for which an open loan exists.

### Inputs

~~~json
[
  ["One open loan",[[8,3,6],[[8,false],[6,true]]]],
  ["More history",[[8,3,6],[[8,false],[6,true],[6,true]]]],
  ["Six borrowed again",[[8,3,6],[[8,false],[6,true],[6,true],[6,false]]]],
  ["Eight returned",[[8,3,6],[[8,true],[6,true],[6,true],[6,false]]]]
]
~~~

### Predict

In how many trials is copy 3 available even though it has no loan history?

### Hint

A copy with no open loan qualifies even if it never appears in the loan table.

### Answer

**4**. The condition is satisfied for copy 3 in every trial. Requiring a matching returned row would exclude it from all four.

### Observations

~~~json
[
  [[3,6],"Copy 3 has no history. Copy 6 has only a returned loan."],
  [[3,6],"Another return changes no current availability."],
  [[3],"The open loan for 6 excludes it despite its two prior returns."],
  [[8,3],"Copy 8 becomes available and resumes its original position."]
]
~~~

### Transfer

A report joins copies to all their loans, then filters for returned loans or missing matches. In the third trial, which copy is wrongly included? Why would making the report distinct fail to repair the logic?

### Worked solution

Copy 6 has two returned loans as well as a current one. The filter includes it through the returned rows. Removing duplicates would reduce two incorrect entries to one incorrect entry. Instead, check for the absence of any open loan for that copy.
