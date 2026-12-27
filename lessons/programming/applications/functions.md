# What should a fare function promise its caller?

An operator wants to print a receipt after every ride. The gate needs the same calculation to display the new balance. Writing the arithmetic twice gives two places for a later price change to go wrong. Put the calculation in a function with a promise that both callers can rely on.

Start by separating **parameters** from **arguments**. In `function remaining(paid, cap)`, the two names are parameters. In `remaining(7, 12)`, the values 7 and 12 are arguments. During this call, the function can use the names paid and cap to refer to those numbers. A second call has its own bindings.

~~~js
function remaining(paid, cap) {
  return cap - paid
}

const first = remaining(7, 12)
const second = remaining(8, 10)
~~~

The two calls return 5 and 2. Their temporary bindings disappear after each return. The caller still has both results. That makes the function easy to test by comparing one output with one independently calculated number.

A contract can state a **precondition**, something the caller must establish, and a **postcondition**, something the function must establish in return. Here the caller supplies a nonnegative balance no greater than the cap. The function promises that its result plus the balance equals the cap. Under that precondition the result will also be nonnegative.

Consider `remaining(15, 12)`. Subtraction gives −3. That lies outside the promised range. Should the helper silently turn it into zero? An overcharged rider might deserve a refund. Turning the error into an ordinary zero would erase that evidence. Let the caller that receives outside data validate it and make the policy visible.

### Predict

A wrapper calls `remaining(8, 14)` and passes its result as the first argument to `remaining(result, 10)`. What number returns from the second call?

### Hint

Name the intermediate result. It becomes the new balance in a fresh call with a different cap.

### Answer

**4**. The first call returns 14 − 8 = 6. The second has paid equal to 6 and cap equal to 10. It returns 10 − 6 = 4.

## Keep calculation separate from the receipt

A ticket terminal clips a charge so that the total never exceeds the cap. Suppose `charge(8, 6, 12)` means a rider has paid 8, a new trip costs 6 and the daily cap is 12. The correct charge is 4.

A first attempt might print 4 and stop. That looks successful at a terminal. The caller then tries to add the function’s result to the earlier balance. In JavaScript a call that reaches the end without returning a value supplies `undefined`. Adding that to 8 produces `NaN`, a special number representing an invalid numeric result.

~~~js
function charge(paid, price, cap) {
  const room = cap - paid
  return Math.min(price, room)
}

const amount = charge(8, 6, 12)
const balance = 8 + amount
~~~

Now an interface can print the amount, a cashier can add it to a report and a test can check it without reading the screen. The same arguments always give the same answer, even if the function is called twice. That is useful when previewing a receipt. Actually debiting an account twice would be a different operation.

A good test follows the contract through a composition. If `room` is nonnegative, the charge cannot exceed it. Adding the charge back to the old balance therefore leaves a value at most equal to the cap. A zero price should also give a zero charge, even when room remains.

### Predict

A rider with a 16-credit cap has paid 10. The caller calculates `charge(10, 4, 16)`, updates the balance and then charges another trip priced at 5. Enter the first charge, the second charge and the final balance in that order.

### Hint

Only the first call uses 10 as its balance. Add the returned amount before starting the next call.

### Answer

**4, 2, 16**. The first charge fits into the remaining six credits, bringing the balance to 14. The second call can collect only two more credits. The two calls return a total of six.

## Compose a quote from two small functions

Implement `quote(paid, price, cap)`. For nonnegative integer inputs with `paid <= cap`, return [amount to collect, remaining allowance after the trip]. Return `null` if any input is invalid, including a balance above the cap. A cap of zero is legal.

Use a helper for the calculation. The outer function is responsible for checking the arguments and interpreting the result.

### Starter

~~~js
function quote(paid, price, cap) {
  function charge(balance, fare, limit) {
    return Math.min(fare, limit - balance)
  }
  const amount = charge(paid, price, cap)
  return [amount, cap - paid]
}
~~~

### Test cases

~~~json
[
  [[8,6,12],[4,0]],
  [[1,3,12],[3,8]],
  [[0,3,0],[0,0]],
  [[12,0,12],[0,0]],
  [[13,1,12],null],
  [[1,2.5,12],null],
  [[0,-1,12],null]
]
~~~

### Hint

The remaining allowance depends on the updated balance. Reject invalid arguments before the helper runs.

### Solution

~~~js
function quote(paid, price, cap) {
  function charge(balance, fare, limit) {
    return Math.min(fare, limit - balance)
  }
  if (![paid, price, cap].every(n => Number.isInteger(n) && n >= 0)) return null
  if (paid > cap) return null
  const amount = charge(paid, price, cap)
  return [amount, cap - paid - amount]
}
~~~

The validation reads each value and checks that it is a whole number at least zero. The helper then receives a valid balance and computes the smaller of the fare and available room. The result array describes what happened and what is still possible.

Try an independent check with an input of [1, 3, 12]. The output [3, 8] accounts for the cap because 1 + 3 + 8 = 12. That identity holds for every valid call. The starter returned the room before payment, which would make the sum too large whenever money changes hands.

Notice that a successful free trip still has an array result. An invalid input has a different result type. A caller can test `result === null` before attempting to read the two entries.

## Read a quote as a promise about the next trip

A transit office issues daily tickets with different spending limits. For one rider the current balance is seven and the advertised fare is six. The office wants to know what changing the limit would do to the quote.

The function returns [amount to collect, remaining allowance]. It must refuse a limit below the current balance. Otherwise the two numbers divide the space between the current balance and the limit.

For a valid return, add the two numbers to seven. The result should equal the supplied limit. This is a useful check even if you have forgotten the internal steps of the function.

Hold the balance and price fixed. Increase the cap through four settings, including one that would contradict the recorded balance. Watch how the two output values divide the available credits. At a high enough cap the first number stops increasing, while the second can still grow.

### Inputs

~~~json
[
  ["Below the balance",[7,6,6]],
  ["Balance equals limit",[7,6,7]],
  ["Partly covered",[7,6,10]],
  ["Room for another trip",[7,6,15]]
]
~~~

### Predict

How many distinct cap settings in the table give a valid quote with no allowance left?

### Hint

The second number must be zero. Look for a returned pair, then count the qualifying rows.

### Answer

**2**. At cap seven the rider has already reached the limit. At cap ten the trip reaches it. The invalid case supplies no pair, while the fifteen-credit cap leaves two credits unused.

### Observations

~~~json
[
  [null,"A limit of six cannot accommodate the seven credits already paid."],
  [[0,0],"The quote is valid. No money can be collected and no allowance remains."],
  [[3,0],"Three credits fit, leaving no further allowance."],
  [[6,2],"The whole fare fits and two credits remain."]
]
~~~

### Transfer

A caller receives [4, 3] for a balance of five. What cap and listed price are consistent with that result? Could another positive listed price give the same pair?

### Worked solution

Five already paid, four collected and three still available imply a cap of twelve. Because room remains after the trip, the listed price must have been collected in full. It was four. A lower fare would produce a smaller charge. A higher fare would increase the charge until it used all seven available credits.
