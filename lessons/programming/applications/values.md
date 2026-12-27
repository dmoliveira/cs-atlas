# What did the rider pay on the fifth trip?

At a shuttle stop, a ticket is worth 3 credits. One rider takes five trips on the same day. The city charges at most 12 credits per rider per day. The final receipt says 12. The driver asks what the machine charged on the fifth trip.

To answer, put the receipt aside and trace what happened to this particular rider. A **balance** describes the state after an event. A **charge** describes the change caused by that event. Keep both ideas in mind when you name variables. If a balance was 9 and is now 12, the change is 3. If the balance was 12 and is now 12, the change is zero.

Imagine the machine first saw the rider at the start of the day. Three completed trips leave a balance of 9. For the fourth trip, the machine considers adding 3. That would bring the balance to 12, exactly the cap. Now the receipt grows by 3. On trip five, another 3 would make 15, so the machine stops at 12. The receipt grows by zero. Both trips appear in the travel history.

~~~text
Trip                1    2    3    4    5
Before              0    3    6    9   12
Price               3    3    3    3    3
After               3    6    9   12   12
Charged             3    3    3    3    0
~~~

The lower row is useful to the driver. The after row is useful to the next machine. We can calculate both without storing the entire table. Before overwriting the balance, save a copy under a name that identifies the instant it represents.

~~~js
let paid = 9
const before = paid
paid = Math.min(12, before + 3)
const charge = paid - before
~~~

Read the third line as two instructions. First choose the smaller of the two numbers between the parentheses. Then put that result into `paid`. The name `before` still holds the earlier number. If you read `paid` only after updating it, the old balance is lost. Setting `before` at that point would make the program subtract the new balance from itself and report a zero charge on every trip.

### Predict

The morning balance is 6. Two more trips cost 3 each. What is the balance immediately before the second of those trips? Enter one number in credits.

### Hint

Make one update to the balance and pause. The output of the first update becomes the input of the second.

### Answer

**9**. The first new trip moves the balance from 6 to 9. The second starts at 9 and finishes at 12. Reporting 12 here would use the reading after the event.

## Let the price change during the day

A timetable change introduces a 5-credit express trip. The cap still applies. A common shortcut is to charge the whole fare if the rider has any room left, then clip the balance. Test it at a balance of 9.

The shortcut would collect 5 and record a balance of 12. Someone checking only the final balance would see a perfectly reasonable value. The money collected tells a different story. Nine already paid plus five collected makes fourteen. Two credits have disappeared from the record.

A safer approach is to compute how much room remains and limit this trip’s charge to that room. At a balance of 9 the remaining room is 3. The smaller of the listed price 5 and the room 3 is 3. Collect 3, then add it to the balance. The customer now has a receipt for exactly the 12 credits recorded.

For any valid starting balance, the two methods of computing the charge agree. Let the balance be p and the listed price be f. If p + f fits under the cap, the new balance is p + f and its increase is f. If p + f exceeds the cap, the new balance is 12 and the increase is 12 − p. Choosing the smaller of f and 12 − p implements both cases.

What if the machine has only a final balance to work from? A rider who took two express trips and one ordinary trip would owe 12. So would a rider who took four ordinary trips. The total alone cannot establish how many journeys happened. Keep the trip count separately if a later report needs it.

### Predict

A rider has already paid 7. Their next prices are 3, 5 and 3. Enter the three amounts actually collected in order, separated by commas.

### Hint

After each charge, subtract the new balance from 12 to find the room left for the next trip.

### Answer

**3, 2, 0**. The balance changes from 7 to 10, then to 12 and stays there. The three charges sum to 5, which equals the difference between the final and starting balances. That is a useful check on your trace.

## Return the charge and the updated balance

Write `post(paid, price)` for one trip. Both inputs are whole numbers. The existing balance is between 0 and 12 inclusive, and the price is nonnegative. Return an array with two numbers in this order, the amount collected for the trip followed by the new balance.

The starter computes the correct balance. Run the tests before changing it. Look at the test where the balance is 10 and the price is 5. Which element of the returned pair exposes the bug?

### Starter

~~~js
function post(paid, price) {
  const after = Math.min(12, paid + price)
  return [price, after]
}
~~~

### Test cases

~~~json
[
  [[0, 3], [3, 3]],
  [[9, 3], [3, 12]],
  [[10, 5], [2, 12]],
  [[12, 3], [0, 12]],
  [[6, 0], [0, 6]],
  [[0, 20], [12, 12]]
]
~~~

### Hint

You already have the two snapshots. The difference between them is the amount actually collected.

### Solution

~~~js
function post(paid, price) {
  const after = Math.min(12, paid + price)
  const charge = after - paid
  return [charge, after]
}
~~~

The function needs no memory of earlier trips apart from the supplied balance. Its caller can take the second element and use it as the next input. In a real machine that state belongs to one rider and one day. Sharing it across riders would let someone else’s travel reduce your charge.

Check two properties for every example. First, `paid + charge` must equal `after`. Second, the charge must be between zero and the listed price. The test with a price of 20 checks that even the first trip can cross the cap. The zero-price test checks that a free journey leaves the balance alone.

For the course project, compare a day of five ordinary trips with a day of four. The same final total should appear on both days, while one travel log contains an extra entry. Decide which of these records you would need to reconstruct the driver’s report.

## Find the price at which the receipt stops growing

A passenger has already paid eight credits today. The ticket machine receives a list of possible fares from a route planner. The planner needs to quote each alternative independently. Charging one option and carrying its balance into the next would answer a different question.

Draw a number line from eight to the daily limit of twelve. The space between those marks is four credits. Each proposed price first fills that remaining space. Once the balance reaches twelve, an increase in the advertised price can no longer increase the collection.

The program returns two numbers. The first is the size of the jump, and the second is the position at which it lands. A helpful way to check any row is to add the first number to eight and compare with the second.

For this investigation, keep the starting balance fixed. Increase only the listed price. Look at the difference between consecutive charges and see where increasing the price first produces no change at all.

### Inputs

~~~json
[
  ["Local service",[8,2]],
  ["Exact fit",[8,4]],
  ["One credit more",[8,5]],
  ["Express service",[8,9]]
]
~~~

### Predict

How many of the four fares are collected in full?

### Hint

Compare the price in each input with the first number in its output. A fare that exactly fills the remaining allowance counts as a full collection.

### Answer

**2**. The two- and four-credit prices fit. The five- and nine-credit prices both produce a four-credit charge. Notice that three balances reach twelve even though only two prices are collected in full.

### Observations

~~~json
[
  [[2,10],"Two credits fit inside the four remaining. The balance reaches ten."],
  [[4,12],"Four credits use the whole allowance. The balance reaches the cap."],
  [[4,12],"The additional credit exceeds the allowance. The charge stays at four."],
  [[4,12],"Five credits of the listed fare are waived. The stored balance still equals twelve."]
]
~~~

### Transfer

A different rider starts with seven credits paid. The machine reports a charge of five and a closing balance of twelve. Give two possible listed prices and explain whether a clerk can recover the exact price from this receipt.

### Worked solution

A listed price of five fills the allowance exactly. A price of eight produces the same receipt because only five credits remain. Every price of at least five gives this pair. To recover the list price, the machine would need to record it separately. A receipt below the cap would be different because then the entire quoted price was collected.
