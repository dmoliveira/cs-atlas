# Can a controller that is idle most of the time still miss a deadline?

A simulated data logger receives one pulse every millisecond. Recording a pulse takes only ten microseconds. The team argues that a controller using one percent of its time for this task will easily record every pulse within forty microseconds. A trace shows a late record just after a long protected operation. What did the average workload calculation leave out?

## Locate the start and finish of the guarantee

A **polling** design reads a status flag periodically. If a flag remains set until observed and polls are exactly P apart, a new event waits at most about one polling interval for detection. The work after detection still takes time. A brief pulse that leaves no stored flag can occur entirely between checks, so the event source’s behavior is part of the design.

An interrupt lets a device request attention. The request can remain pending while the processor completes work that cannot be interrupted or handles a higher-priority event. Dispatch then transfers control to a handler, which might record a timestamp and put a small item into a queue. A worker can perform a longer calculation later.

Define the deadline precisely. “Begin the handler”, “make the event record available” and “finish processing the sample” are three different endpoints. The first excludes handler execution. The last includes any time waiting behind queued work. Measure from the external event wherever possible so a long initial delay does not disappear from the timing report.

## Budget work that can interfere

In a simple fixed-priority simulation, let B be the longest remaining blocking interval at arrival, D dispatch overhead and C the time used by the short handler. With no other interference, B + D + C bounds the time until the record is ready under these assumptions. A higher-priority handler can add work, possibly more than once while the target waits.

Suppose one higher-priority source consumes H microseconds per release, with releases separated by at least P. Assume no carry-in job, a possible release at the start of the interval, and overhead included in H. In an interval of length R, at most ceil(R/P) such jobs can interfere under this simplified model. Use successive estimates to account for extra arrivals caused by a longer response.

~~~text
R₀ = B + D + C
Rₖ₊₁ = B + D + C + ceil(Rₖ / P) × H
~~~

If the estimate stabilizes below the specified deadline, it supplies a bound for this model. If a growing estimate exceeds the deadline, the analysis cannot certify that requirement. More sources, pending work or different interrupt rules require a revised interference model.

## Find an extra arrival hidden in the first estimate

Take B = 16 µs, D = 4 µs and C = 8 µs. The higher-priority source consumes 6 µs at intervals of at least 30 µs. Check a deadline of 38 µs. Start with the noninterference cost and count jobs in each newly estimated response interval.

| Pass | Earlier estimate | Higher-priority jobs | New estimate |
| --- | --- | --- | --- |
| Initial | None | 0 | 28 µs |
| First | 28 µs | 1 | 34 µs |
| Second | 34 µs | 2 | 40 µs |
| Third | 40 µs | 2 | 40 µs |

The first extra job stretches the interval past 30 µs, allowing a second arrival. The bound stabilizes at forty, above the requested thirty-eight. An explicit schedule with releases at times zero and thirty and the full assumed blocking interval realizes this delay when the pending work runs first after the block. A trace containing only quiet arrivals would miss the case.

## A comparison based on average service

In a separate run, response time consists of waiting followed by execution. A student measures a mean execution time of 8 µs and a mean wait of 5 µs.

1. For the same observations, mean waiting plus mean handler time is 13 µs.
2. The mean response is 25 µs below a deadline of 38 µs.
3. Every individual response in this run must therefore be on time.

### Feedback

1. Sum the two columns row by row, then divide the total by the number of rows. Addition of the two means gives the same result.
2. The difference of 38 and 13 is 25. This is a statement about the mean, even when both times are highly variable.
3. **First error.** Consider eight calls that each execute for 8 µs. Seven wait zero and one waits 40 µs. The means are exactly as stated, yet that last response takes 48 µs. Inspect individual deadlines and study the worst allowed interference.

## Move work out of the handler

Keep B = 16, D = 4, H = 6 and P = 30 microseconds from the trace. You can reduce C by deferring computation to a worker. Find the largest nonnegative integer C that guarantees a record ready within 30 µs in this model. Treat a higher-priority arrival exactly at completion as outside the completed interval. What additional question must you ask about the worker?

### Hint

Any positive interval of at most thirty microseconds includes at most one higher-priority arrival under the given rule. Check the boundary with the recurrence after solving for C.

### Solution

For a response at or below thirty, one interfering job can add six. The inequality is 16 + 4 + C + 6 ≤ 30, so C ≤ 4. At C = 4 the initial estimate is 24 and the next is 30. A further pass still counts one job, leaving thirty. At C = 5 the estimate first reaches 31 and then 37, missing the target.

Moving work changes the endpoint being protected. Check the worker’s sustained processing capacity, queue delay and separate deadline for completing the longer calculation. Prompt capture can coexist with a growing backlog.
