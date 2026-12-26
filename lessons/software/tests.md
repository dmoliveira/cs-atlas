# How many tests can reveal a one-minute billing error?

A campus bike rental includes the first fifteen minutes free. Each started half hour after that costs two credits, with a daily cap of eight credits. A test suite checks trips of 20, 60 and 90 minutes. It passes, yet a student riding exactly 45 minutes is overcharged. How should we choose examples that expose this kind of mistake?

## Divide the input by expected behavior

Fix the domain before choosing numbers. A ride length is a nonnegative integer number of minutes recorded by the rental system. Invalid numbers should be rejected. For valid rides, subtract the fifteen free minutes and clamp the remainder to zero. Charge two credits per started block of thirty billable minutes, up to eight.

A **partition** groups inputs that the specification treats alike. Trips from zero through fifteen cost zero. From sixteen through forty-five they cost two. The next intervals are 46 through 75 for four credits and 76 through 105 for six. Starting at 106 the cap of eight applies. A suite that tests a middle value from each group exercises several behaviors, yet can miss transitions placed one minute too early or late.

At each boundary, write down the last input on one side and the first on the other. At the free limit these are 15 and 16. At the next transition they are 45 and 46. Adding a nearby interior value can distinguish a broad region error from a single bad endpoint. The smallest legal input and invalid neighbors deserve their own tests.

## Obtain the expected result independently

A test needs an **oracle**, a way to decide whether the actual answer is right. One source is a table of tariffs checked against the written rule. Another is a simple reference implementation that counts started blocks directly. Copying the production expression into the test risks repeating the same rounding error.

~~~js
function rentalFee(minutes) {
  if (!Number.isInteger(minutes) || minutes < 0) {
    throw new RangeError('Expected whole minutes')
  }
  const billable = Math.max(0, minutes - 15)
  return Math.min(8, 2 * Math.ceil(billable / 30))
}
~~~

~~~try
// Test the last free minute, the first paid minute and the first minute at the cap. Which differences would reveal a rounding bug?
console.log([15, 16, 45, 46, 105, 106, 240].map(rentalFee))
~~~

For a useful test of the tests, imagine changing the ceiling to a floor or removing the cap. A trip of sixteen minutes exposes flooring because it starts a block immediately. A trip of 136 minutes starts a fifth billable block and exposes the missing cap. Deliberately predicting which cases fail after a small code change is a form of mutation testing.

## Follow the exact ends of the blocks

For each input, work out how many minutes remain after the free period. Count a partially occupied block as a whole one. Apply the cap after multiplying by the price.

| Minutes | Billable | Started blocks | Expected credits |
| --- | --- | --- | --- |
| 15 | 0 | 0 | 0 |
| 16 | 1 | 1 | 2 |
| 45 | 30 | 1 | 2 |
| 46 | 31 | 2 | 4 |
| 105 | 90 | 3 | 6 |
| 106 | 91 | 4 | 8 |
| 136 | 121 | 5 | 8 |

The 45-minute ride ends at the exact end of its first paid block. A program that always adds one after integer division would charge for an extra block there. The 136-minute trip is especially useful because the uncapped charge would be ten. A test at 106 alone would pass with or without the cap.

## A green suite with a shared mistake

A team calculates the expected charge by importing the production function under a different name, then comparing the two calls for a thousand random inputs.

1. Agreement between these two names independently confirms the tariff.
2. A thousand passing inputs therefore rule out a common rounding mistake.
3. The manually calculated boundary cases are now unnecessary.

### Feedback

1. **First error.** Both names invoke the same computation. A deterministic mistake will reproduce exactly on both sides of the comparison.
2. More inputs do not create an independent expectation. Use an independently written rule, table or property to judge the outputs.
3. The exact boundaries are still valuable because a random sample can miss rare transitions and invalid inputs.

## Build a compact regression suite

Three faulty implementations are proposed. The first floors the number of paid blocks. The second always adds one to the floor when any minutes are billable. The third removes the cap. Find a small set of valid trip lengths that distinguishes each fault from the correct function, assuming only one fault at a time. Add a case for the input domain and justify why your valid cases are sufficient.

### Hint

Use one partial paid block, one exact positive multiple of thirty billable minutes and one trip beyond the cap. Record which version each case should expose.

### Solution

At 16 minutes the correct charge is two. The floor version gives zero. At 45 minutes the correct charge is two and the always-add-one version gives four. At 136 minutes the correct charge is eight and the uncapped version gives ten. These three inputs each demonstrate a distinct false result. The other two faulty versions are masked by the cap on the longest trip, which explains why one very long test is inadequate.

Add −1 and 15.5 as invalid inputs and require a clear rejection. Add 0 and 15 as free rides to cover the legal lower end. The suite targets the listed faults and contract boundaries. It cannot establish correctness for every possible implementation.
