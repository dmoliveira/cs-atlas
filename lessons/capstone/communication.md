# Could a classmate rebuild your result after the demo laptop fails?

The final slide says that the proposed timetable saves two minutes per trip. The projector fails and a classmate asks for the original measurements. Three folders contain files called `final.csv`. One includes an early timetable, another a different map. What would let a reader identify the evidence for the claim and reproduce the number on a clean machine?

## Work backwards from a sentence to the inputs

Start with a claim narrow enough to check. “Across five equally weighted synthetic trips in case T8, mean waiting time fell from ten minutes to eight. One trip got worse.” That sentence identifies a quantity, units, scope, direction and exception. It makes no prediction about a future semester.

Give the supporting figure an identifier such as F1. Record the script and input table used to generate F1. Record which run produced the table. A run record, or **manifest**, describes the source revision, environment, exact input versions, random seeds when used, parameters, stopping conditions and output locations. Put the manifest next to the results so a copied folder still explains itself.

A minimal classroom package can contain a short README, a frozen table, the script below and an expected output. A full simulation also needs the map, policy implementations, generation commands and raw events. Store raw observations separately from summaries. Keeping a derived mean alone prevents a reviewer from checking pairing, missing data or the severity of the worst regression.

## Build a reference calculation small enough to inspect

Use a table with one row per synthetic trip and three fields in a documented order. Here they are trip ID, baseline minutes and candidate minutes. This calculation assumes the two measurements have already been matched by ID. It rejects a repeated ID, missing duration or negative duration before averaging.

~~~js
function report(rows) {
  if (!rows.length) throw Error('Empty trial')
  const ids = new Set()
  let before = 0, after = 0
  const worse = []
  for (const [id, a, b] of rows) {
    if (!id || ids.has(id)) throw Error('Check trip ID')
    if (![a, b].every(x => Number.isFinite(x) && x >= 0)) {
      throw Error('Check wait')
    }
    ids.add(id)
    before += a
    after += b
    if (b > a) worse.push(id)
  }
  return { trips: ids.size, saved: (before - after) / ids.size, worse }
}
~~~

~~~try
// Remove the tie on trip E and predict the change in the mean. Restore the row, then try giving it a duplicate ID.
console.log(report([
  ['A',8,6], ['B',10,11], ['C',12,9],
  ['D',14,8], ['E',6,6]
]))
~~~

To rehearse the calculation, save the function as `report.mjs`, append the following call and run `node report.mjs` from that folder. This small example has no package dependencies. Record the runtime version used for your own release.

~~~text
console.log(report([
  ['A', 8, 6], ['B', 10, 11], ['C', 12, 9],
  ['D', 14, 8], ['E', 6, 6]
]))
~~~

Expect five trips, a saving of two minutes per trip and a list containing B. Recomputing the summary verifies one link in the chain. Establishing that the simulator generated the correct waits requires an independent trace of its events.

## Locate the first point of disagreement

Imagine a collaborator gets a reported saving of 2.5 minutes. Compare their artifacts with the reference case in order. They used a spreadsheet that silently hid trips whose waits were equal.

| Check | Reference T8 | Collaborator | Consequence |
| --- | --- | --- | --- |
| Source trip IDs | A B C D E | A B C D E | Same source |
| IDs passed to report | A B C D E | A B C D | E dropped |
| Total savings | 10 | 10 | Tie added zero |
| Divisor | 5 | 4 | Different population |
| Mean in minutes | 2 | 2.5 | Claim changed |

The first divergence occurs before any arithmetic. Reintroduce E and check the row count on every future run. An expected list of IDs would catch this omission even though the reporting function accepts a valid four-row dataset. The meaning of completeness comes from the experiment design.

## A release with a hidden filter

A reviewer reads a draft figure caption and the plotting script.

1. The source table includes all five trips in T8.
2. Excluding B from the figure is harmless because it is the only negative saving.
3. The remaining mean can be labeled as the average saving across T8.

### Feedback

1. The supplied table includes the regression and the tie. The problem appears during transformation.
2. **First error.** Filtering by the observed outcome removes the only regression. The remaining sum is eleven over four trips, changing the estimate to 2.75.
3. That value describes the four nonnegative cases. A caption claiming full coverage must include B and report two minutes.

## Design a reproducibility test that catches a sign reversal

A replacement script computes candidate minus baseline. A reviewer tries it on a single tie and sees no difference. Design a tiny fixture that catches both the reversed sign and a missing tie. State the exact expected output, describe a failure test and write a release sentence that acknowledges a limitation.

### Hint

Choose at least one improvement, one regression and one tie. Make the magnitudes of the two changes unequal. Keep an expected count alongside the mean.

### Solution

Use X with waits 9 and 5, Y with 3 and 4, and Z with 2 and 2. Savings are 4, −1 and 0. The reference output is three trips, one minute saved per trip and Y as the only regression. Reversed subtraction gives −1. Dropping Z gives 1.5 and changes the count. Duplicate X in a separate input and expect the ID check to fail.

A defensible release sentence is “In the three-trip synthetic check, the replacement timetable saved one minute on average and increased Y’s wait by one minute. The check exercises the reporting code and provides no estimate of campus-wide effects.” Include the fixture and expected fields in the release so another person can repeat the check.
