# What are the possible waiting times for two customers?

A kiosk serves customers one at a time. Two customers arrive together, with A served before B. Each service independently takes either one or three minutes with equal probability. The wait for B is the service time of A. The total time until both leave depends on both service times.

Write the outcomes as ordered pairs. The first component refers to A and the second to B. The same total can arise from more than one pair.

~~~text
A minutes    B minutes    B waits    Both finished
    1            1           1             2
    1            3           1             4
    3            1           3             4
    3            3           3             6
~~~

The probability of each ordered pair is one quarter. A total of four has probability one half because two pairs produce it. The two extreme totals each have probability one quarter.

The table makes a second observation visible. Knowing that the finish time is four does not tell us how long B waited. The wait could be one or three. A simulator that records only the final finishing time cannot reconstruct individual delays.

The four rows are a complete sample space for this simple experiment. A larger simulator may sample only a few of its many possible outcomes. Checking a small exhaustive case first gives an exact probability to compare with the simulation.

### Predict

Under the same model, what percentage of trials have a wait of three minutes for B and a total completion time of four minutes?

### Hint

Both requirements must hold in the same row. Count the qualifying rows out of the four equally likely outcomes.

### Answer

**25**. Only the ordered pair (3, 1) has both properties. Its probability is one quarter.

## Change the probability of a long service

Suppose a service takes three minutes with probability 0.25 and one minute with probability 0.75. The four ordered pairs still exist, but they no longer have equal probabilities.

Independence means that the probability of a pair is the product of the two individual probabilities. The outcome (1, 1) has probability 0.75² = 0.5625. The outcome (3, 3) has probability 0.25² = 0.0625. The two mixed pairs each have probability 0.1875.

Check that these four probabilities sum to one. The probability of finishing in four minutes is now 0.375. Counting two favorable pairs out of four would give the wrong answer because the rows have different weights.

A shared machine fault could also make the service times dependent. If the kiosk is either slow for both customers or fast for both, the mixed outcomes may never occur. A simulator that draws the two service times independently would then generate impossible cases.

### Predict

With independent long-service probability 0.25 for each customer, what percentage of trials contain at least one long service?

### Hint

The complement is that both services are short. Subtract the probability of that event from one.

### Answer

**43.75**. Both services are short with probability 0.75² = 0.5625. The remaining probability is 0.4375, or 43.75 percent.

## Calculate a finishing-time distribution

Implement `finishDistribution(p)` for a long-service probability p between zero and one. The two service times are independent and have the same distribution. Return probabilities for total times of two, four and six minutes, in order.

### Starter

~~~js
function finishDistribution(p) {
  return [1 - p, 0, p]
}
~~~

### Test cases

~~~json
[
  [[0.5],[0.25,0.5,0.25]],
  [[0.25],[0.5625,0.375,0.0625]],
  [[0],[1,0,0]],
  [[1],[0,0,1]],
  [[0.2],[0.64,0.32,0.04]]
]
~~~

### Hint

The middle outcome has two ordered explanations. Add their probabilities.

### Solution

~~~js
function finishDistribution(p) {
  const short = 1 - p
  return [short * short, 2 * short * p, p * p]
}
~~~

The three expressions partition all possibilities. Their sum equals the square of short + p, which is one. At either extreme of p, the entire distribution collapses to a single total.

Use this model to check a simulator. Run many independent two-customer trials and compare the observed fractions with the exact values. A small difference can arise from sampling. An impossible finish time indicates a problem with the model or measurement.

## Choose a reservation length from a distribution

A library reserves a scanner for two users at a time. A routine scan takes one minute and a large scan takes three. Each user independently brings a large document with probability p. The next pair can start on time only if both scans fit within the reservation.

The planner wants at least 90 percent of pairs to finish on time. For a two-minute slot, only the first entry of the distribution counts. For a four-minute slot, add the first two entries. A six-minute slot covers every outcome.

Try four different mixes of documents. The two middle mixes give equally frequent four-minute totals. A manager who records only the fraction of pairs finishing in exactly four minutes would miss an important change in the risk of overrunning the slot.

A useful shortcut for a four-minute reservation is to count the failure event. Both users must bring large documents for the slot to run over.

### Inputs

~~~json
[
  ["One in eight",[0.125]],
  ["Three in eight",[0.375]],
  ["Five in eight",[0.625]],
  ["Seven in eight",[0.875]]
]
~~~

### Predict

What is the shortest reservation length in whole minutes that meets the target for the first mix?

### Hint

Check the chance of finishing within two minutes, then within four. A three-minute slot covers exactly the same outcomes as two minutes.

### Answer

**4**. The two-minute probability is 49/64. Adding the 14/64 chance of a mixed pair brings the coverage to 63/64, above 90 percent.

### Observations

~~~json
[
  [[0.765625,0.21875,0.015625],"A four-minute slot covers 63 of every 64 pairs in the model."],
  [[0.390625,0.46875,0.140625],"Nine of 64 pairs need six minutes, so four minutes falls short of the target."],
  [[0.140625,0.46875,0.390625],"The middle probability stays at 30/64 while the two extremes trade places."],
  [[0.015625,0.21875,0.765625],"Six minutes is now the most likely total, with probability 49/64."]
]
~~~

### Transfer

The library insists on four-minute bookings. What is the largest possible value of p that still meets the target? Give the exact expression and check whether an estimate of 0.32 would be safe.

### Worked solution

The probability of an overrun is p². Require p² ≤ 0.10, so the largest allowed p is √0.10, about 0.3162. At 0.32 the overrun probability is 0.1024. The completion probability is 0.8976, just below the target. Rounding the maximum upward changes the decision.
