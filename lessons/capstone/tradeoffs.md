# Which route planner should ship on a device with little memory?

The campus search team can cache routes to answer queries quickly or compute them when requested to keep memory free. Five prototypes all return the correct path on a frozen map. The fastest one makes the demonstration tablet run out of memory. A designer wants a single score to settle the argument. Which decisions belong in that score?

## Draw a boundary around the feasible designs

First list the conditions every acceptable release must satisfy. Suppose each implementation must use at most 64 MB of peak memory during the reference workload, respect closed links and support the keyboard task. A fast result cannot compensate for a broken route. A **hard constraint** removes an option from consideration regardless of how well it performs on other measures.

Record the definition of each measurement. A cache may fit after loading and temporarily use twice as much memory when replacing a map. Measuring only steady occupancy answers a different question from peak memory during an update. Fix the workload, device, measurement boundary and units before collecting numbers. Mark missing evidence explicitly. Treat an untested constraint as unresolved.

Among the feasible designs, decide which quantities you prefer to reduce. For this exercise use peak memory in MB and the 95th percentile of query latency in milliseconds. Compare the same set of queries on each design. Keep both raw measurements even if the final report also presents a combined score.

## Remove options that cannot win on these objectives

Design X **dominates** Y if it is at least as good on every objective and strictly better on at least one. With two costs to minimize, X must use no more memory and take no more time. Equal values on both measures are a tie. Remaining designs that no feasible rival dominates form the Pareto frontier.

For two objectives you can find this frontier by sorting designs by increasing memory. Process equal-memory groups together and keep their minimum latency. A group contributes designs only if this minimum improves on the best latency at lower memory. Preserve tied designs if they have identical measurements. Each discarded point has a witness that is at least as good on both axes.

The frontier clarifies which choices require a preference. An older tablet may value spare memory for a screen reader or a second open map. A shared terminal with predictable workloads may favor the fastest feasible search. If estimates vary across runs, show their spread before interpreting a one-millisecond advantage.

## Review the candidate measurements

These fictional results use a common device and query file. All versions pass the route and interaction checks. Apply the 64 MB inclusive limit before comparing costs. Read in order of increasing memory.

| Plan | Peak MB | Latency ms | Decision |
| --- | --- | --- | --- |
| P | 32 | 30 | Keep |
| Q | 40 | 33 | P dominates |
| R | 48 | 18 | Keep |
| S | 64 | 12 | Keep |
| T | 80 | 9 | Exceeds limit |

Going from P to R buys twelve milliseconds for sixteen additional MB. Going from R to S buys only six milliseconds for the same extra memory. If the device now needs eight MB reserved inside that budget, the planner has 56 MB available. R becomes the fastest feasible choice.

## A suspiciously low combined score

A teammate proposes minimizing latency plus 0.1 times peak memory. Interpret the coefficient as 0.1 milliseconds per MB.

1. Include all five prototypes because the memory penalty already accounts for the 64 MB limit.
2. T scores 9 + 0.1 × 80 = 17 while S scores 12 + 0.1 × 64 = 18.4.
3. Recommend T for the original tablet because its score is smallest.

### Feedback

1. **First error.** A finite penalty permits a sufficiently large speed gain to compensate for exceeding the budget. Filter out T before scoring.
2. Both calculations are numerically correct. They expose exactly why the proposed score cannot enforce the limit.
3. T cannot run within the specified peak memory. Of the feasible choices S has the smallest score under this preference.

## Find the entire range of preferences that favors R

Keep the original limit. Let the score be latency in milliseconds plus w times peak MB, where w is nonnegative. Find the interval of w for which R is at least tied for best. Then suppose the measured latency of R rises from 18 to 22 ms. Does it stay on the frontier? Can it still win under a linear score?

### Hint

Compare R separately with P and S. One comparison sets a lower bound on w and the other sets an upper bound. Repeat with 22 in place of 18.

### Solution

For R to beat or tie P, require 18 + 48w ≤ 30 + 32w, giving w ≤ 12/16 = 0.75. Against S require 18 + 48w ≤ 12 + 64w, giving w ≥ 6/16 = 0.375. Both hold on the closed interval from 0.375 to 0.75 milliseconds per MB.

At 22 ms, R still improves on P’s speed and uses less memory than S. It remains on the frontier. Its upper bound is now 8/16 and its lower bound is 10/16. No weight satisfies both. A perfectly reasonable constraint such as a 50 MB cap would still select R for speed. Linear scoring can miss a useful compromise.
