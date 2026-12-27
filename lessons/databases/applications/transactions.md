# Can two counters lend the last copy?

Two librarians try to lend copy 101 at the same time. Both screens show it as available. The first librarian creates a loan. The second tries to create another using the same earlier observation. The crucial question is what the database guarantees when each write occurs.

A read of availability is evidence about a particular instant. It does not reserve the copy. If both writers could act on old reads without a constraint, they could commit two open loans.

Use the partial unique index from the keys lesson. The database now rejects a second open row for a copy, even if the application’s preliminary check saw it as free. The application must report the failed attempt and must not issue a successful receipt.

A library also keeps an activity log. The loan row and its log entry should appear together. One transaction can begin, insert the loan, record the event and commit. If either write fails, roll back the transaction.

~~~text
Step          Open loan for 101     Log entry
Before               none             none
Insert               pending          none
Log                  pending          pending
Commit               visible          visible
~~~

The pending rows are part of the writer’s transaction. Other transactions should only see the committed state under the isolation assumptions of this example. A rollback returns both facts to the earlier state.

### Predict

The first writer inserts the loan but cannot write the log. It rolls back. The second writer then successfully inserts and logs a loan for the same copy. Enter the counts of committed open loans and log entries.

### Hint

The failed transaction contributes no committed rows. Count only the successful pair of writes.

### Answer

**1, 1**. The rollback removes the first loan. The second transaction commits one loan and its corresponding event.

## Make a repeated return safe

A return request can be delivered twice. The first request should set a return time and record the event. A duplicate should leave the original time and the log alone.

Use a conditional update keyed by the loan identifier. The return time is supplied as a non-null parameter.

~~~sql
UPDATE Loans
SET returned_at = ?
WHERE loan_id = ? AND returned_at IS NULL
RETURNING copy_id
~~~

If the statement returns a row, the transaction has changed one active loan. Record a return event and commit. If no row is returned, no new return occurred. A separate lookup can distinguish an already returned loan from an unknown identifier if the user interface needs that distinction.

Using loan_id matters. A late retry that identifies only the physical copy could accidentally return a newer loan for the same item. The old loan’s identity remains unique even after the copy is lent again.

A statement error also deserves care. In SQLite, a constraint conflict can abort a statement without necessarily rolling back an entire surrounding transaction. Explicitly handle the error so that earlier writes in the same transaction do not accidentally commit.

### Predict

A return for loan 7 commits. The same copy is subsequently issued under loan 8. Should a retry targeting loan 7 change loan 8?

### Hint

The operation identifies a borrowing event, and that event already has a return time.

### Answer

**no**. The conditional update on loan 7 matches no open row. Loan 8 remains open and no extra return is logged.

## Simulate the effect of retries and failed logging

Implement `returns(open, requests)`. The input open contains distinct active loan IDs. Each request is [ID, logSucceeds]. A successful return removes its ID and adds one log entry. A failed log rolls back the return. Unknown or already returned IDs do nothing. Return [remaining open IDs in original order, number of committed log entries].

### Starter

~~~js
function returns(open, requests) {
  const active = new Set(open)
  let logs = 0
  for (const [id, ok] of requests) {
    if (active.delete(id) && ok) logs++
  }
  return [[...active], logs]
}
~~~

### Test cases

~~~json
[
  [[[7,8],[[7,true],[7,true]]],[[8],1]],
  [[[7,8],[[7,false]]],[[7,8],0]],
  [[[7,8],[[7,false],[7,true],[8,true]]],[[],2]],
  [[[2,1],[[99,true]]],[[2,1],0]],
  [[[],[[1,true]]],[[],0]]
]
~~~

### Hint

Only commit the simulated removal if the event can be logged. A failed log must preserve the original membership and order.

### Solution

~~~js
function returns(open, requests) {
  const active = new Set(open)
  let logs = 0
  for (const [id, ok] of requests) {
    if (ok && active.delete(id)) logs++
  }
  return [[...active], logs]
}
~~~

The Boolean guard models an atomic outcome. The database implementation still needs a transaction around the two writes. The model’s set preserves insertion order, so successful deletions leave the surviving IDs in their original order.

For every trace, the initial count must equal the final count plus the committed return count. That identity catches a removal without a corresponding event.

## Replay a return after its log write fails

A library has three active loans, numbered 5, 9 and 12. Returning a book must close its loan and append an audit record in the same transaction. A failure to write the log causes the entire change to roll back.

Start each trial from the same active list. A request gives the loan ID and a Boolean indicating whether its log write would succeed. An already closed loan must not create another audit entry.

Compare a failed return, a retry, a repeated success and an interleaved return for a different loan. The program reports the remaining active IDs and the number of committed log entries.

Use a conservation check after every trial. Each successful transaction removes one previously open loan and creates one entry. The initial number of loans should equal remaining open loans plus committed returns.

### Inputs

~~~json
[
  ["Failed log",[[5,9,12],[[9,false]]]],
  ["Retry succeeds",[[5,9,12],[[9,false],[9,true]]]],
  ["Repeated success",[[5,9,12],[[9,true],[9,true]]]],
  ["Another loan returns",[[5,9,12],[[9,false],[12,true],[9,true]]]]
]
~~~

### Predict

How many committed entries are produced across all four independent trials?

### Hint

Add the second output components. The initial active list is restored for each run.

### Answer

**4**. The totals are zero, one, one and two. A failed or duplicate operation contributes no extra entry.

### Observations

~~~json
[
  [[[5,9,12],0],"The rollback leaves the entire active list intact."],
  [[[5,12],1],"The retry closes loan nine and commits one log entry."],
  [[[5,12],1],"The second request finds no open loan nine."],
  [[[5],2],"The failure does not prevent loan twelve from committing before the retry."]
]
~~~

### Transfer

A service writes the log in a separate transaction before closing the loan. It crashes after the log commits. Which invariant fails, and what does a retry risk?

### Worked solution

Three loans remain active but one committed entry already exists, so the conservation check gives four instead of three. A retry might append another entry for the same return. A single transaction for both operations can eliminate that intermediate state. The service must also treat a retry of a committed return as a no-op.
