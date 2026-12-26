# How can two people use the same rule without sharing their whole program?

One person builds a shopping cart. Another writes the checkout screen. Both need to convert an item count into the number of shipping boxes. Each box holds six items. If the cart rounds down while checkout rounds up, a customer can see two shipping prices. Agree on one function and test its promise separately from either screen.

## Write a contract before writing a body

A function groups a computation behind a name. Its contract describes acceptable inputs, the result and any observable changes it may make. For this example the input is a nonnegative whole number of items. The result is the smallest whole number of boxes that can hold them. Zero items need zero boxes. The function does not modify the cart or display anything.

~~~js
function boxesFor(items) {
  return Math.ceil(items / 6)
}

const shipment = boxesFor(13)
~~~

~~~try
// Where does one more item first require a third box? Compare the cases on each side of the boundary.
console.log(boxesFor(11), boxesFor(12), shipment)
~~~

In the definition, `items` is a parameter. In the call, 13 is an argument. Calling the function creates a local binding for `items`, evaluates the division and passes that result to `Math.ceil`, which rounds upward to an integer. The `return` hands 3 back to the caller. Only then can the declaration of `shipment` finish.

The contract gives a way to check 3 without trusting the formula. Three boxes hold 18 items, enough for 13. Two hold only 12. Showing that the chosen number is sufficient and that one fewer would fail proves minimality for this input.

## Follow the result across a call boundary

Suppose a courier charges 4 credits per box and 2 per shipment. Write `2 + 4 * boxesFor(13)`. Evaluate the call, substitute its returned value and finish the outer expression. The charge is 14. The caller needs the box count and the contract. It does not need the details of the rounding rule.

Printing a number and returning it are different actions. Replacing the return line with `console.log(Math.ceil(items / 6))` displays 3, but the function then reaches the end without an explicit return. JavaScript supplies `undefined` to the caller. Multiplying that value by four produces `NaN`. A display that looks right can hide a broken interface.

A useful test calls the function directly, captures the result and compares it to an expected value. Try 0, 1, 6 and 7. Those inputs cover an empty shipment, a partly filled box, an exactly filled box and the first item that requires another box.

## Compare separate and combined shipments

Two customers order 7 and 5 items. A warehouse can either pack them separately or combine them into a single delivery. Keep the per-shipment fee in mind when reading the calls.

| Computation | Returned value | Interpretation |
| --- | --- | --- |
| boxesFor(7) | 2 | One full box and one extra item. |
| boxesFor(5) | 1 | Five items fit together. |
| Separate charges | 16 | Two base fees and three box fees. |
| boxesFor(7 + 5) | 2 | The combined quantity fills two boxes exactly. |
| Combined charge | 10 | One base fee and two box fees. |

Adding the arguments before the call saves a box in this case. Adding the returned values preserves the original packing boundaries. The two expressions answer different business questions. Before combining orders, check whether items belonging to separate customers are permitted to share a box.

## A misleading helper

A developer defines `function addOne(x) { x = x + 1; return x }` and calls it using the number in `let count = 4`. The call stands alone as `addOne(count)`.

1. Because count is passed to the function, assigning to x also changes count to 5.
2. The helper returns 5 to its caller.
3. Reading count after the call gives 5.

### Feedback

1. **First error.** The parameter x gets its own binding to the number 4. Reassigning x leaves count unchanged. To update count, assign the returned value to it.
2. The return value really is 5. The caller discards it here. Look earlier for the confusion between the two names.
3. The final claim follows from the earlier mistake. Reading count still gives 4.

## Charge for whole and partial hours

An equipment room gives everyone 15 free minutes. Each started hour beyond that costs 3 credits. Design two small functions so the second can use the first. Restrict the input to nonnegative whole minutes. Explain the results at 0, 15, 16, 75 and 76 minutes.

### Hint

First determine the number of billable minutes. Prevent it from dropping below zero. Then decide which division needs to round up.

### Solution

~~~js
function billableMinutes(minutes) {
  return Math.max(0, minutes - 15)
}

function charge(minutes) {
  const hours = Math.ceil(billableMinutes(minutes) / 60)
  return 3 * hours
}
~~~

~~~try
// Predict which minute triggers a second charge. Double the grace period and check whether the boundary moves by the same amount.
console.log([15, 16, 75, 76].map(charge))
~~~

The first helper returns 0, 0, 1, 60 and 61 minutes. Rounding the corresponding hours up gives 0, 0, 1, 1 and 2. The charges are 0, 0, 3, 3 and 6. If the free period changes, only the first helper needs editing. If the hourly price changes, the conversion from elapsed to billable minutes remains valid.
