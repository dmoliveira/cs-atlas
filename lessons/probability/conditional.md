# Which denominator answers the engineer’s question?

A dashboard says that a quarter of mobile uploads fail. A second report says that half the failures come from mobile devices. The reports sound inconsistent. Both are drawn from the same 200 upload attempts. Before deciding whether either report is wrong, identify the group that each percentage uses as its denominator.

## Restrict the sample space to the evidence

Let M mean a mobile attempt and F mean an upload failure. Imagine choosing one attempt uniformly from the log. Among all 200 attempts, 40 came from mobile devices and 20 failed. Ten attempts belong to both groups.

The **conditional probability** P(F given M) asks how often failure occurs after you restrict attention to mobile attempts. There are 40 candidates left and 10 of them failed. The answer is 10/40 = 0.25. P(M given F) instead starts with the 20 failed attempts. Ten were mobile, giving 10/20 = 0.5.

~~~text
P(F given M) = P(F and M) / P(M)
P(M given F) = P(F and M) / P(F)
~~~

Both formulas use the same overlap. Dividing by a group’s probability rescales that group to a total mass of one. If the conditioning event has probability zero, this elementary ratio is undefined. A log with no mobile attempts gives no measured mobile failure rate. Returning zero would suggest a successful test that never happened.

## Recover an overall rate from two groups

The 160 nonmobile attempts account for ten failures, a rate of 10/160 = 0.0625. To recover the overall failure rate, weight each group’s conditional rate by the fraction of attempts in that group. Mobile supplies 0.2 × 0.25 = 0.05 and nonmobile supplies 0.8 × 0.0625 = 0.05. Together they give 0.10, or 20 out of 200.

When F and M are independent, learning M leaves the failure probability unchanged. Here P(F) is 0.10 and P(F given M) is 0.25, so the two events are associated in the observed log. This comparison cannot by itself establish that the device caused the failure. Mobile users might upload larger files or connect from different locations.

A useful next analysis is to split attempts by file size and compare the device groups again within comparable bands. The aim is to ask whether the difference persists under more similar conditions, while keeping track of how many observations support each rate.

## Build a table from a support report

A support desk receives 300 tickets. Exactly 90 concern synchronization. Of the synchronization tickets 36 are urgent. There are 60 urgent tickets overall. Complete the four interior counts before computing either direction of a conditional probability.

| Group | Urgent | Ordinary | Total |
| --- | --- | --- | --- |
| Synchronization | 36 | 54 | 90 |
| Other topics | 24 | 186 | 210 |
| All tickets | 60 | 240 | 300 |

Among synchronization tickets the urgent fraction is 36/90 = 40 percent. Among urgent tickets the synchronization fraction is 36/60 = 60 percent. The intersection represents 36/300 = 12 percent of the original log. Check that multiplying either conditional fraction by its corresponding group fraction returns 12 percent.

## A comparison of unequal groups

A teammate wants the overall urgent fraction in the ticket log.

1. For a uniformly chosen ticket, synchronization and all other topics are equally likely.
2. Within the two groups, the urgent fractions are 36/90 and 24/210.
3. The simple average of the two fractions gives an overall urgent rate near 25.7%.

### Feedback

1. **First error.** The groups contain 90 and 210 tickets. Uniform sampling gives them weights 90/300 and 210/300, respectively. Equal group weights would describe a different experiment.
2. Both conditional rates use the correct denominators. Keep them, but reconsider how likely each group is to be selected.
3. That average would follow from tossing a fair coin to pick a group first. Sampling tickets directly yields (36 + 24)/300 = 20%.

## Explain a reversal after combining workloads

Two upload methods are tested on small and large files. Method A succeeds on 9 of 10 small files and 40 of 100 large files. Method B succeeds on 80 of 100 small files and 3 of 10 large files. Compare success within each file size and overall. Then calculate both expected rates for a future workload split equally between small and large files, assuming the observed conditional rates apply.

### Hint

Write a rate for each of the four method-size pairs. Use the actual method-specific group sizes for the historical total, then use a common pair of weights for the future workload.

### Solution

For small files A scores 90 percent versus B’s 80 percent. For large files A scores 40 percent versus B’s 30 percent. Within each size group A leads by ten percentage points. Overall A has 49 successes out of 110, about 44.5 percent. B has 83 out of 110, about 75.5 percent. B handled many more of the easier small files.

With equal future weights A’s estimate is (0.9 + 0.4)/2 = 0.65. B’s is (0.8 + 0.3)/2 = 0.55. This reversal illustrates how the workload mix changes a comparison. The estimates still depend on whether each small sample represents future attempts.
