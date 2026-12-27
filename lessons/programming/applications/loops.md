# What should a daily report count?

The fare machine records each boarding as a listed price. A free transfer appears as zero. The price list for a rider is [3, 0, 3, 5, 3, 3]. The dispatcher wants a daily total, the number of journeys and the number of times money changed hands. A cap of 12 applies to the rider’s entire day.

A tempting approach is to take the sum of the list, then cap the result. That gives the correct total because all the entries are nonnegative. It also hides what happened at individual stops. The fourth trip raises the balance from 6 to 11. Only one credit is needed at the fifth trip. The sixth trip is free because the cap has already been reached.

Make three columns on paper. One is the rider’s balance, one counts boarding events and one counts positive collections. Every iteration increments the event count. Only a positive change increments the collection count.

~~~text
Price       Before      Collected      After      Paid trips
    3            0              3          3               1
    0            3              0          3               1
    3            3              3          6               2
    5            6              5         11               3
    3           11              1         12               4
    3           12              0         12               4
~~~

The final row reports six boardings and four positive charges totaling 12. There were five positive listed fares. Tracking the wrong quantity could produce an error even if the final total was right.

The loop can reuse the update from the previous lesson. With `for (const price of prices)`, JavaScript assigns each array element in turn to the local name `price`. A `for` loop with an index is useful when you also need the stop number. When the values alone are enough, iterating over them directly avoids an index calculation.

### Predict

Use a fresh day with prices [5, 5, 5, 0, 4]. Enter the total collected, the number of positive collections and the number of boardings, in that order.

### Hint

The first two trips use ten credits of the allowance. Trace what happens to the remaining two credits before examining the free transfer.

### Answer

**12, 3, 5**. The machine collects 5, 5, 2, 0 and 0. Three charges are positive. The fourth and fifth trips still count toward the five boardings.

## When can the loop stop early?

A clerk asks for the first boarding at which a rider reaches the cap. Now the event after the cap is irrelevant. You can stop as soon as the balance reaches 12 because a later event cannot be the first.

A useful proof follows the prefix of the list already processed. Before the first event, no money has been collected. After k events, the balance is the smaller of the cap and the sum of the first k listed fares. For the next event, add the new price and apply the cap. If the earlier sum was below 12, it was preserved exactly. If it was already at least 12, adding another nonnegative amount keeps the balance at the cap. Both cases establish the same statement for k + 1.

That proof gives you a way to find the first capped trip without computing the rest of the day. The moment the guard succeeds, every earlier guard failed. If it never succeeds, report an absent event. An empty day is one such case.

Stopping early is a different decision when the clerk asks about trips and collections. The balances after trip five and trip six in the first table are identical. The journey counts differ. Passengers who travel free after reaching the cap are still using the shuttle.

There is a second trap when a loop also validates its input. The list [12, −1] has a balance of 12 at the first entry and an invalid price at the second. A routine that promises to reject any invalid price has to check the remaining data, even if the price calculation is complete. State the promise before optimizing.

### Predict

A rider takes trips priced [2, 0, 4, 6, 3]. Which boarding first reaches the cap? Number the first boarding 1.

### Hint

Use the sum after each event, including the zero-price boarding. Stop at the first sum of at least 12.

### Answer

**4**. The running sums are 2, 2, 6 and 12 through the fourth boarding. Reaching the cap exactly counts. Testing only for a sum strictly above 12 would wrongly report the fifth boarding.

## Produce the daily totals in one pass

Implement `dayReport(prices)`. The entries are nonnegative whole numbers. Start each day with zero credits paid. Return the total, the count of positive charges and the number of boardings as a three-element array.

The starter counts positive listed prices. The last two visits of a day like [12, 3, 3] show why that test can give the wrong report.

### Starter

~~~js
function dayReport(prices) {
  let total = 0
  let paidTrips = 0
  for (const price of prices) {
    total = Math.min(12, total + price)
    if (price > 0) paidTrips++
  }
  return [total, paidTrips, prices.length]
}
~~~

### Test cases

~~~json
[
  [[[]],[0,0,0]],
  [[[0,0]],[0,0,2]],
  [[[3,0,3,5,3,3]],[12,4,6]],
  [[[2,3,4]],[9,3,3]],
  [[[12,3,3]],[12,1,3]],
  [[[20]],[12,1,1]]
]
~~~

### Hint

Keep the old balance long enough to test whether it actually increased.

### Solution

~~~js
function dayReport(prices) {
  let total = 0
  let paidTrips = 0
  for (const price of prices) {
    const previous = total
    total = Math.min(12, previous + price)
    if (total > previous) paidTrips++
  }
  return [total, paidTrips, prices.length]
}
~~~

Each trip takes constant work. For n prices the report takes time proportional to n and holds a fixed number of counters. Because the input is an array, its length already counts the journeys. With a stream of prices you would increment a third counter in the loop.

The tests exercise the empty day, a day of free trips, a day whose final trip is only partly charged and a single very expensive fare. The total and the count have different boundary behavior. Even a partly paid trip adds one to the count.

For a weekly report, call this function separately for each day. Two days of four regular trips should collect 24 between them. Feeding all eight prices into one call would apply the daily cap just once. The location of the reset determines the meaning of the sum.

## Separate boardings from paid trips

Four people take the same four fares in different orders. The prices are one, three, four and eight credits. Each person begins the day at zero. There is no difference in the sum of the advertised fares.

The report stores a running balance, the number of trips with a positive collection and the number of boardings. A trip can increment the second count only if the balance changes. Once the balance reaches twelve, the loop must still account for every remaining boarding.

Try working backward from the cap. If a passenger pays eight and then four, both fares are collected and the daily allowance is exhausted. If the passenger starts with three small fares, there can be more opportunities for a positive collection.

Rearranging the prices is a controlled change. It preserves their total and the length of the list, while changing the prefixes the loop sees. Observe which parts of the report still agree across all four rows.

### Inputs

~~~json
[
  ["Two largest first",[[8,4,3,1]]],
  ["Eight then three",[[8,3,4,1]]],
  ["Smallest first",[[1,3,4,8]]],
  ["Eight then one",[[8,1,3,4]]]
]
~~~

### Predict

Enter the smallest and largest possible paid-trip counts among these runs, in that order.

### Hint

For each report, look at the middle number. The first number is the total in credits.

### Answer

**2, 4**. Eight followed by four reaches the cap in two trips. Putting the smallest three fares first postpones the cap to the fourth trip. Both reports still show four boardings and twelve credits.

### Observations

~~~json
[
  [[12,2,4],"The first two trips fill the allowance. The final pair costs zero."],
  [[12,3,4],"The third trip contributes one credit. The fourth is free."],
  [[12,4,4],"The first three trips cost eight in total. The last contributes four."],
  [[12,3,4],"The first three fares add to exactly twelve. The fourth contributes nothing."]
]
~~~

### Transfer

A supervisor sorts all fares in decreasing order before computing the report. Which two fields remain reliable for a full day, and which field can change? Give a concrete two-trip example with an additional third boarding that exposes the issue.

### Worked solution

The total is the smaller of twelve and the sum of the list, so sorting cannot change it. The number of boardings is the list length. For [1, 8, 4] the charges are [1, 8, 3], giving three paid trips. Sorting to [8, 4, 1] produces [8, 4, 0], giving two. A report about paid trips needs the original order.
