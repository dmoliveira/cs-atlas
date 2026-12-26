# How can a program pass its type checks and still sell the wrong number of tickets?

A booking function declares that it accepts two numbers and returns a number. One implementation returns the word “full” when the room is sold out. Another always returns the number one, even for an empty venue. A type checker can flag an inconsistency in the first implementation. What additional specification would make the error in the second one visible?

## Identify which facts each check can establish

A type groups values by the operations and relationships a language permits. A **static check** reasons about the program before a particular execution. A **dynamic check** inspects values while it runs. Many systems use both. An annotated function can be checked against its declared result, while the running program still validates data from a text field or a file.

~~~ts
function remaining(capacity: number, booked: number): number {
  if (booked >= capacity) return 'full'
  return capacity - booked
}
~~~

This TypeScript example intentionally violates its return annotation. The string on the sold-out path conflicts with the promised numeric result. A checker can identify that branch even if a test suite happens to use only half-filled rooms.

Now replace the whole body with `return 1`. The result has the promised type, but it no longer satisfies the intended arithmetic. A useful contract would state that for integer inputs with 0 ≤ booked ≤ capacity, the result equals capacity − booked. A behavior test such as remaining(12, 5) = 7 exposes the defect. Ordinary number annotations leave that relationship unspecified.

## Represent distinct outcomes explicitly

Sometimes the original string is a clue that the function needs more than one kind of result. A booking request could succeed and supply an identifier, or fail because the session is full. A **tagged union** gives each case a name and includes only the data meaningful in that case.

~~~ts
type Booking =
  | { kind: 'reserved', id: number }
  | { kind: 'full' }

function describe(result: Booking): string {
  if (result.kind === 'reserved') return 'Booking ' + result.id
  return 'No places available'
}
~~~

The test on kind narrows the possibilities. In the reserved branch it is safe to read id under the stated type contract. A full outcome carries no identifier. A caller handling external JSON still needs to establish that the data actually satisfy this contract. Attaching an annotation to an unchecked value does not inspect its contents.

Using one numeric sentinel for several outcomes can create ambiguity. If zero already means no seats remain, a zero used for an unavailable service could display a false sold-out message. Give distinct outcomes distinct representations and choose a user-facing response for each.

Run this JavaScript version on values that already satisfy the two-case contract. The caller can branch on a stable tag even when the human-readable message changes.

~~~js
function showBooking(result) {
  if (result.kind === 'reserved') return 'Booking ' + result.id
  if (result.kind === 'full') return 'No places available'
  return 'Unknown outcome'
}
~~~

~~~try
// Introduce a third tag named unavailable. Why would it be misleading to display the sold-out message for that case?
const results = [{kind: 'reserved', id: 8}, {kind: 'full'}]
console.log(results.map(showBooking))
~~~

## Test the boundary of a seat calculation

The application accepts only nonnegative integer capacities and bookings, with bookings no greater than capacity. Consider a correctly typed subtraction using ordinary numbers. For each pair, decide whether the arithmetic is enough or the application needs an additional check.

| Capacity | Booked | Raw difference | Required behavior |
| --- | --- | --- | --- |
| 10 | 4 | 6 | Return six |
| 10 | 10 | 0 | Return zero |
| 10 | 12 | −2 | Reject overbooking |
| 10 | −1 | 11 | Reject negative input |
| 10 | 1.5 | 8.5 | Reject fractional booking |
| 0 | 0 | 0 | Valid empty capacity |

All the arguments in the table are numbers. The last four rows distinguish domain rules from the primitive type. The last row is especially useful. A simplistic positive-only check on capacity would reject an input that this particular contract deliberately permits.

## The unchecked interface

A service returns a JSON value with the text `{"kind":"reserved"}`. An application labels the result as Booking without checking it.

1. The annotation guarantees that the reply now contains a numeric id.
2. Checking the kind is enough to display the id from this particular payload.
3. The confirmation will include a valid booking number.

### Feedback

1. **First error.** An annotation makes a claim to the checker. It cannot create or verify a missing field in external data. Validate the incoming object before treating it as a Booking.
2. The kind agrees with one case but the required numeric identifier is missing. Check every required field for the selected case.
3. The interface could show an absent identifier and mislead the student. Use a separate invalid-response path and preserve any pending work.

## Build a boundary validator

Write a JavaScript function that accepts an unknown already-parsed value and returns true only for a supported booking result. Require a positive safe integer id for reserved, reject an id on full, reject arrays and null, and allow unrelated extra fields. Give at least four inputs that test different branches. What business fact remains unverified even when this function succeeds?

### Hint

Check the container before reading any property. Treat the discriminator as the start of validation for a case, then test the fields belonging to that case.

### Solution

~~~js
function isBooking(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false
  }
  if (value.kind === 'full') return !('id' in value)
  return value.kind === 'reserved' &&
    Number.isSafeInteger(value.id) && value.id > 0
}
~~~

~~~try
// Add an id to a full response. Which branch rejects it? Test a fractional ID and a string containing digits.
console.log([{kind:'full'}, {kind:'full',id:2},
  {kind:'reserved',id:2}, {kind:'reserved',id:'2'}].map(isBooking))
~~~

A full result without an id passes. A full result with id 2 fails. A reserved result with id 7 passes and a reserved result with the text “7” fails. Also try null, an empty array and an unfamiliar kind. Successful validation establishes the supported shape for JSON values. It cannot establish whether booking 7 actually exists for this student.
