# Which trip first makes the receipts disagree?

A passenger makes five ordinary journeys. The receipt history reads 3, 3, 3, 3 and 3. The final balance says 12. The passenger’s bank statement shows 15 credits collected. A supervisor asks you to fix the discrepancy.

Start by translating the report into two facts you can test. The total paid should never exceed the cap. The difference between consecutive balances should equal the amount collected on that trip. The first fact is true for the stored balance. The second can fail while the first stays true.

Put two traces side by side. The broken implementation calculates the full fare, adds it, then clips the new balance. Read the column where its result first differs from the expected result.

~~~text
Trip     Before     Reported charge     Expected charge     After
  1           0                   3                   3         3
  2           3                   3                   3         6
  3           6                   3                   3         9
  4           9                   3                   3        12
  5          12                   3                   0        12
~~~

A debugger should distinguish a wrong **charge** from a wrong **balance**. The table points to the charge. The first four receipts agree with the policy. The fifth one is a counterexample to the claim that any positive price can be charged in full.

For a shorter reproduction, change only the starting condition. Begin at 11 and request a fare of 3. With just one call, the implementation should collect 1. That example rules out a problem that requires five separate trips. It also rules out an explanation based only on the balance already being exactly 12.

### Predict

A rider starts at 5 and makes journeys listed at 3, 0, 3 and 5. If every listed price is collected in full and only the stored balance is clipped, at which one-based trip does the first incorrect charge occur?

### Hint

A zero entry still occupies a position in the list. Write down the room left before the fourth trip.

### Answer

**4**. The balances after the first three trips are 8, 8 and 11. Only one credit can be collected at the fourth. Charging all five overcollects four credits.

## Separate a mistake in state from a mistake in output

Two proposed repairs both pass the five-journey test. The first returns zero if the balance has already reached 12. Otherwise it collects the full price. The second computes the new balance and returns its difference from the old one.

A test for an exact hit on the cap will approve both repairs. Their disagreement requires a trip that starts below the cap and ends above it before clipping. Starting at 10 with a fare of 3 is enough. One repair would charge 3 and the other would charge 2.

When a bug report contains hundreds of events, try removing a contiguous block of events and replaying the remaining sequence from the same initial conditions. Keep the shorter input if it still demonstrates the same failure. If it no longer fails, put the block back. A failure after the fifth event might depend on an earlier event, so renumber the shortened trace and compare the actual state each time.

This procedure can leave a case from which no single event can be removed. That still need not be the shortest possible case. For example, starting from zero, [3, 3, 3, 3, 3] cannot lose a single entry and still overcharge. Yet [11, 3] also overcharges with just two entries. The values themselves can be simplified or changed to expose the same cause.

Keep both a realistic test and a minimal one. The minimal test helps you inspect local variables. The realistic one verifies that the surrounding sequence still behaves correctly.

### Predict

For the two proposed repairs, would a day with prices [6, 6, 6] and a starting balance of zero distinguish them if you inspect every charge?

### Hint

Look at the two balances just before the last two events. Does either journey have to be partly paid?

### Answer

**no**. The second journey hits 12 exactly. Both repairs collect 6, 6 and 0. A better distinguishing sequence is [6, 5, 6], which has a balance of 11 before the final trip.

## Build a test that locates the first bad receipt

Implement `firstMismatch(prices, collected)` for a day starting at zero. The two arrays have equal lengths and contain nonnegative whole numbers. Apply the same 12-credit cap to the listed prices. Return the one-based number of the first wrong receipt, or zero if every charge is correct.

The starter computes an expected total. Run the test with a correct total split across the wrong journeys. A useful diagnostic must identify a position even when the totals match.

### Starter

~~~js
function firstMismatch(prices, collected) {
  let total = 0
  for (const price of prices) total = Math.min(12, total + price)
  const reported = collected.reduce((sum, n) => sum + n, 0)
  return total === reported ? 0 : prices.length
}
~~~

### Test cases

~~~json
[
  [[[],[]],0],
  [[[3,3,3,3,3],[3,3,3,3,0]],0],
  [[[3,3,3,3,3],[3,3,3,3,3]],5],
  [[[10,5],[9,3]],1],
  [[[10,5,2],[10,1,1]],2],
  [[[0,2],[2,0]],1]
]
~~~

### Hint

At each position, compute the allowed charge from the expected balance and compare it with the receipt. Stop at the first disagreement.

### Solution

~~~js
function firstMismatch(prices, collected) {
  let paid = 0
  for (let i = 0; i < prices.length; i++) {
    const charge = Math.min(prices[i], 12 - paid)
    if (collected[i] !== charge) return i + 1
    paid += charge
  }
  return 0
}
~~~

Every preceding charge agrees with the policy when we reach a new iteration. The running balance is therefore the correct starting balance for that trip. The first unequal comparison identifies the earliest failure, and adding one converts the array index to a receipt number.

In the test with prices [10, 5] and receipts [9, 3], the total is 12 either way. A total comparison misses the first incorrect receipt. By returning at the first mismatch, the function avoids blaming the second trip for an error that began at the first.

Keep this routine as an independent check on your fare calculator. Generate a day of receipts, feed them to the checker and change one entry deliberately. A passing check on the original and a failing check at the edited position are evidence that your test can detect the kind of defect you care about.

## Design a receipt test that catches a hidden error

A rider takes three trips listed at three, five and four credits. The register reports a daily total of twelve. Four possible receipt histories have the same total. A supervisor wants to know which history actually matches the sequence.

For the first trip, the rider has the full allowance available. The second trip begins with nine credits of room. It can charge all five. The third trip can charge the remaining four. A correct daily sum is only one part of the contract.

Use the receipt checker to compare each candidate against the same original fares. Its output is a trip number, starting at one, or zero if all receipts match. Look for the first point where the candidate and the correct history diverge.

A useful debugging habit is to find the smallest failing prefix. The earlier receipts provide a known starting state. Later entries may have changed to compensate for the mistake, so reading backward from the total can make the error harder to locate.

### Inputs

~~~json
[
  ["Original order",[[3,5,4],[3,5,4]]],
  ["First two swapped",[[3,5,4],[5,3,4]]],
  ["Last two swapped",[[3,5,4],[3,4,5]]],
  ["Shift one credit",[[3,5,4],[2,5,5]]]
]
~~~

### Predict

How many histories would pass a check of the daily total but fail the receipt-by-receipt comparison?

### Hint

All four candidate sums equal twelve. Count the nonzero mismatch positions.

### Answer

**3**. The final three histories have the right total and the wrong sequence. The earliest disagreements occur at trips one, two and one respectively.

### Observations

~~~json
[
  [0,"All three receipts match the expected history."],
  [1,"The first receipt charges five instead of three."],
  [2,"The first entry agrees. The second charges four instead of five."],
  [1,"The first trip is short by one credit. A later overcharge hides it in the total."]
]
~~~

### Transfer

Construct a day of three trips in which the last receipt should be zero. Give an incorrect history with the correct total and identify the earliest mismatch. Then explain how you would make a test report more useful to the operator.

### Worked solution

With fares [6, 6, 5], the expected charges are [6, 6, 0]. A faulty register could produce [6, 5, 1]. Both totals are twelve, but the second receipt is wrong. A useful report would include the trip number, the starting balance of six, the expected charge of six and the observed charge of five. That gives the operator enough information to reproduce the failure.
