# Did the new timetable help, or did fewer riders show up?

Monday’s campus shuttle carried 80 riders. Tuesday’s carried 40 under a new timetable and the average wait fell by three minutes. The team wants to credit the new policy. Replaying both timetables against the same arrival logs could answer a more precise question. How much would the wait change for these particular arrivals if only the departure policy changed?

## Give each input a partner

Treat one arrival log as a workload. Assign it an identifier, preserve arrival times and rider IDs, and record capacities and route conditions. Run the baseline and the candidate against fresh copies of that log with identical starting queues. If the simulation uses random delays, generate a schedule of external events ahead of time when possible. Two policies given the same random seed can still consume draws in different orders and experience different traffic.

Within a workload match each rider’s two outcomes. Define saving as baseline wait minus candidate wait. Positive numbers mean a shorter wait with the candidate. A **paired difference** removes any contribution shared equally by the two observations, such as a common walk to the stop. Keep the sign convention beside the results so a negative change cannot quietly turn into a benefit.

Pairing is a design choice. Riders on the same vehicle share delays. Fifty passengers riding through the same closure give detailed information about that trip, yet little independent evidence about how often closures occur. To assess variation across days, collect several independent workloads and inspect the change within each day.

## Freeze the comparison before the final run

Start with a development set. Use it to fix bugs, choose policy parameters and decide which measurements answer the question. Write down a stop rule and a definition of success. For example, simulate until every arrival has boarded or until minute sixty. Record the number still waiting at the cutoff and retain their arrival times. Select the final policy before evaluating on the held-out workloads.

Separate service outcomes from computation failures. A simulation that finishes with three riders waiting describes a service failure under that horizon. A simulator that crashes returns an incomplete experiment. Preserve both statuses. A mean computed only for people who boarded can look especially good when the slowest riders are left behind.

For benchmarks of the planner itself, fix hardware and software settings, alternate run order and monitor warm-up. A second run may benefit from cached maps. If interactive speed is the question, record elapsed time separately from simulated minutes. Ten simulated hours might take a fraction of a second to compute.

## Reconstruct the final term comparison

Use the fictional five trips from the final term case study. Here each trip receives equal weight. Count a wait of exactly nine minutes as meeting the service target. Predict the cumulative saving before revealing the next row.

| Trip | Baseline min | Candidate min | Saved min | Running saving |
| --- | --- | --- | --- | --- |
| A | 8 | 6 | 2 | 2 |
| B | 10 | 11 | −1 | 1 |
| C | 12 | 9 | 3 | 4 |
| D | 14 | 8 | 6 | 10 |
| E | 6 | 6 | 0 | 10 |

The mean wait falls from ten to eight minutes. Three trips improve, one regresses and one ties. Two baseline trips meet the target compared with four candidate trips. Trip B misses under both policies and gets worse by one minute. A pass count alone would conceal that regression.

## A comparison that changes the riders

An analyst independently sorts the two wait columns to make a side-by-side graphic.

1. Sorted baseline waits are 6, 8, 10, 12 and 14. Sorted candidate waits are 6, 6, 8, 9 and 11.
2. The means remain ten and eight minutes after sorting.
3. Each candidate value is at most the corresponding baseline value, so no individual trip got worse.

### Feedback

1. Both lists preserve their original numbers. Sorting can help compare the distributions of waits.
2. Reordering leaves the sum and count unchanged. The difference of means remains two.
3. **First error.** Equal ranks can belong to different trips. Restore the ID join and inspect B, whose wait increases from ten to eleven minutes.

## Decide whose average should count

Two complete test days have different ridership. On a quiet day ten people each save four minutes. On a busy day ninety people each lose one minute. Compute the mean saving for a uniformly selected day, averaging within the day first. Then compute the mean for a uniformly selected rider across both days. Explain how the team should report a third day where five riders never board before the cutoff.

### Hint

Write the probability of selecting the quiet day under each sampling rule. For the incomplete day, consider what information remains available even when you cannot observe a boarding time.

### Solution

A uniformly selected day gives equal weight to the daily means. The result is (4 − 1) / 2 = 1.5 minutes saved. A uniformly selected rider has only a one in ten chance of coming from the quiet day. Total saving is 10 × 4 − 90 × 1 = −50 rider-minutes. Dividing by 100 gives a loss of half a minute per rider.

Choose the primary measure based on the decision and report both with their denominators. For the third day report completions and the five outstanding riders. The cutoff minus each outstanding arrival time bounds that wait from below. A complete-day mean cannot be recovered from those lower bounds alone.
