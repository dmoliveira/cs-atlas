# Can a new release still open yesterday’s schedule?

A planner previously stored events as [ID, start, duration]. Its next release stores [ID, start, end]. Both records contain three numbers. A loader that guesses the format from the number of fields can quietly reinterpret a valid old record.

For example, an event [7, 9, 3] in the old format starts at nine and lasts three time units. The new representation is [7, 9, 12]. Reading the old record as new would make its end earlier than its start. Some errors are less obvious. The old record [8, 2, 5] looks valid under either format but ends at seven in the old system and five in the new one.

Use a version identifier alongside the rows. Version 1 means the third field is a duration. Version 2 means it is an exclusive end. A migration transforms version 1 and passes through version 2. An unfamiliar version needs an explicit error.

A small release should include a fixture from the previous version. Test that the new application can open it and that the old application’s expected data can be recovered if the release is rolled back.

### Predict

A version 1 record has ID 5, start 13 and duration 4. Enter its three version 2 fields.

### Hint

Preserve the ID and start. Add duration to the start to obtain the exclusive endpoint.

### Answer

**5, 13, 17**. The record occupies [13, 17), so the final field is 17.

## Design a migration that can be retried

A browser closes after the new application has converted the rows but before it has marked the conversion complete. On the next launch, a second conversion could add each start time again.

Avoid storing the version separately from the converted data when a single update can store both together. Construct a new versioned document in memory, validate it and then replace the saved document using a single storage operation. Keep a recovery path for a failed write.

A migration is **idempotent** when applying it again to its successful result gives the same document. Here the version check supplies that property. Converting an already converted end as if it were a duration would violate it.

A rollout can be tested in stages. First load an old fixture. Next create a new event, save and reopen. Then restore a copy of the old version and verify the planned recovery procedure. A deployment that works on a blank profile can still fail for returning users.

### Predict

A version 2 record is [3, 5, 9]. If the migration runs twice on a correctly labeled document, what end value should remain?

### Hint

A version 2 row has already been converted. The loader should preserve it on every later pass.

### Answer

**9**. The value is already an exclusive end. Both invocations should retain it.

## Convert a known schedule version

Implement `upgrade(version, rows)`. Version 1 rows contain [ID, start, duration] and version 2 rows contain [ID, start, end]. Every supplied row is valid for its stated version. Return [2, converted rows] for either known version. Return `null` for unknown versions. Leave the input unchanged.

### Starter

~~~js
function upgrade(version, rows) {
  return [2, rows.map(([id, start, length]) => [id, start, start + length])]
}
~~~

### Test cases

~~~json
[
  [[1,[[7,9,3],[8,2,5]]],[2,[[7,9,12],[8,2,7]]]],
  [[2,[[3,5,9]]],[2,[[3,5,9]]]],
  [[1,[]],[2,[]]],
  [[3,[[1,2,5]]],null],
  [[2,[[2,0,3],[1,8,11]]],[2,[[2,0,3],[1,8,11]]]]
]
~~~

### Hint

Check the version before interpreting the last field. For a current row, copy it without doing arithmetic.

### Solution

~~~js
function upgrade(version, rows) {
  if (version !== 1 && version !== 2) return null
  const converted = rows.map(([id, start, value]) =>
    [id, start, version === 1 ? start + value : value]
  )
  return [2, converted]
}
~~~

Each output row has the same ID and start. The end is calculated only for version 1. Applying the function again to its result preserves the document, which you can test by calling `upgrade(...upgrade(1, rows))`.

The function builds a candidate document. A caller still needs to validate its interval constraints and handle a storage failure before reporting a successful migration.
