# Which fare takes priority at the gate?

A shuttle uses a simple fare table. A child under six travels free. An older rider with a student card pays two credits. Everybody else pays three. The gate has already read the age in completed years and the card flag. Before charging, it also checks that the card reader and the gate agree about whether the ticket is valid.

Work through one policy at a time. Age five with a student card is the interesting case. The child and student descriptions both apply, yet the gate must issue exactly one price. The free rule applies first. Age six with a student card reaches the second rule. Age six without one reaches the default.

You could start by writing a condition for the student price. A programmer who does that often forgets that the child policy still has to be considered. Instead, build a **decision table** before writing code. The rows below cover the entire age and card domain because the policy changes only at the sixth birthday.

~~~text
Age              Card     Price    Reason
0 through 5      No       0        Free travel
0 through 5      Yes      0        Free travel
6 and older      No       3        Ordinary rate
6 and older      Yes      2        Student rate
~~~

Read the two child rows together. Since changing the card flag never changes the price there, a program can return zero before even reading the flag. For the two remaining rows the flag determines the answer. The sequence of tests now follows directly from the table.

The word `return` ends a function call. A chain of early returns can express this policy even without an `else`. Imagine each return sending the price to a printer and closing the ticket. No later instruction in that call will print a second price.

### Predict

Four travelers arrive in order. Their age and card pairs are (5, yes), (6, yes), (6, no) and (13, yes). Enter their four prices in order, separated by commas.

### Hint

Compare the first two travelers. Their cards match, so only the age test separates them.

### Answer

**0, 2, 3, 2**. The first uses the free rule. Both eligible students use the two-credit rate. The six-year-old without a card reaches the default. The four individual prices add to seven credits.

## Decide whether a transfer is free

Suppose a passenger with a valid ticket changes buses within 30 minutes of their previous boarding. That transfer is free. The record uses whole minutes. A negative time difference indicates that something is wrong with the clocks and requires an error report.

The gate now needs two decisions. First decide whether the request is meaningful. Then decide whether the new trip costs anything. A time difference of −2 passes the comparison `elapsed <= 30`, which is why validation must come first. A passenger’s age or card status cannot repair a clock error.

At time 100 a passenger boards an ordinary shuttle. A second boarding at 130 is eligible for a transfer. A third at 161 is 31 minutes after the second, so it costs the normal fare. Compare the third time with 130 because every valid boarding updates the reference time, including free trips.

A different policy might measure from the first **paid** trip instead. The two rules agree on the first transfer and diverge after a second one. Board at 100, 125 and 145. The gap between the last two is 20. The gap from the paid trip to the last one is 45. The answer depends on which timestamp the program keeps.

A good test distinguishes those two interpretations. A series of boardings all far apart makes every ride paid, so both rules would pass it. Include the sequence 100, 125, 145 when you ask the transit office to confirm the intended behavior.

### Predict

A student boarded at minute 200. Their next trips occur at minutes 228, 255 and 286. Each valid boarding restarts the window. How many credits will the next three trips cost in total?

### Hint

Write the gaps between consecutive boardings. For each gap, decide whether the window includes the new boarding.

### Answer

**2**. The gaps are 28, 27 and 31 minutes. The first two transfers are free. The final one is outside the window and costs the student two credits.

## Choose the price for one validated trip

Implement `priceFor(age, student, elapsed)`. The age is a nonnegative integer. The student flag is Boolean. The time since the previous boarding is a whole number of minutes, or `null` if this is the first trip. Return `null` for a negative time. Otherwise return the price before the daily cap.

Run the starter. Notice how the two uses of `null` have different meanings. An absent previous boarding is valid input. A returned `null` marks a clock error.

### Starter

~~~js
function priceFor(age, student, elapsed) {
  if (elapsed <= 30) return 0
  if (age < 6) return 0
  return student ? 2 : 3
}
~~~

### Test cases

~~~json
[
  [[5,true,null],0],
  [[6,true,null],2],
  [[20,false,null],3],
  [[18,false,30],0],
  [[18,false,31],3],
  [[4,true,-1],null]
]
~~~

### Hint

Handle an impossible elapsed time first. Then require an actual previous trip before comparing its age with the window.

### Solution

~~~js
function priceFor(age, student, elapsed) {
  if (elapsed !== null && elapsed < 0) return null
  if (elapsed !== null && elapsed <= 30) return 0
  if (age < 6) return 0
  return student ? 2 : 3
}
~~~

In JavaScript a comparison with a number can convert `null` to zero. The starter therefore treated an absent previous trip like a transfer at the same minute. The explicit check prevents that conversion from deciding the fare. The expression `student ? 2 : 3` chooses between two values based on the flag.

Test the two boundaries separately. For a first trip with a card, changing the age from five to six should change the price. With an adult and no card, changing the gap from 30 to 31 should change the price. A negative gap deserves its own test because even a child’s free ticket must preserve the error.

Pass a valid price to the balance update from the previous lesson. If the update began at 11 credits, an ordinary three-credit trip would collect one. A free transfer would leave the balance at 11. In both cases a successful boarding updates the timestamp.

## Check which rule takes priority at a boundary

A student card costs two credits per trip for an eligible rider. A valid transfer within thirty minutes costs zero. The first trip has no elapsed time, represented by `null`. A negative time indicates a broken clock or an incorrectly ordered record.

Start with the same eight-year-old student for every row. The rider is old enough to pay the student rate. The card never changes, so any change in the result must come from the elapsed-time input.

Think through the checks in order. The function must establish that a supplied elapsed time is valid before it uses that value to decide whether a transfer is free. If the time is absent, the transfer rule cannot apply.

In JavaScript, the expression `null <= 30` is true because the comparison converts null to zero. A test that checks only this inequality could give away a first trip. Compare the first and last rows with the two genuine transfer times.

### Inputs

~~~json
[
  ["First boarding",[8,true,null]],
  ["Last free minute",[8,true,30]],
  ["One minute later",[8,true,31]],
  ["Clock runs backward",[8,true,-1]]
]
~~~

### Predict

In how many rows does the function return a positive fare?

### Hint

Count only fees above zero. An invalid time produces no price at all.

### Answer

**2**. The first boarding and the thirty-one-minute gap both cost two credits. At thirty minutes the transfer is free. The negative value must be rejected.

### Observations

~~~json
[
  [2,"There is no earlier boarding. The student fare applies."],
  [0,"Thirty minutes is included in the transfer window."],
  [2,"The window has ended. The rider is old enough to pay the student fare."],
  [null,"Validation rejects a negative interval before the transfer rule can run."]
]
~~~

### Transfer

A five-year-old without a student card has an elapsed time of −1 minute. Should the machine return zero or null? Explain which branch an implementation must check first and give an input that would expose the opposite order.

### Worked solution

The elapsed time is invalid, so the result is null. Checking the age first would return zero for this very input because the rider is under six. Repeat the test with a six-year-old and the same negative interval. Both ages should be rejected. Two deliberately invalid examples distinguish validation from the fare policy.
