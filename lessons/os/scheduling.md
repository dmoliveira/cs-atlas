# Does a fairer turn at the processor finish every job sooner?

A shared lab computer is rendering a long animation when two students start short tasks. If the render keeps the processor until it finishes, everyone else waits. Giving each task two milliseconds at a time sounds fair. Will it improve the first response, the average completion time and the total time to finish the work? These are three different experiments.

## Define what the scheduler can choose

Consider one processor and a collection of tasks. A **ready** task could run immediately if chosen. A running task is using the processor. A task waiting for a file or another external event is blocked and should stay outside the ready queue until that event occurs. In the first experiment every task arrives at time zero and requires only processor time.

A first-come, first-served scheduler lets each task run to completion in arrival order here. **Round robin** instead gives the head of the ready queue up to one quantum of service. If the task finishes early, another can begin immediately. Otherwise put the unfinished task at the back with its remaining work. Fix the initial order explicitly when several jobs arrive together.

Draw a horizontal time axis and label intervals from their start up to, but excluding, their end. A task running from 2 to 4 receives two milliseconds. At time 4 the next task can start. Subtract the duration actually used from the remaining demand. Charging a full quantum to a job that finishes early invents idle time.

## Choose the metric before judging the schedule

The response time in this model is first start minus arrival. Turnaround is completion minus arrival. Waiting time counts the time spent ready but not running. With no blocking or switching overhead, turnaround equals waiting plus service. A job may begin immediately and still wait many times before it finishes.

Suppose a job requiring six milliseconds runs first and a one-millisecond job follows. With both ready at zero, first-come service gives completion times 6 and 7. Round robin with a two-millisecond quantum lets the short job run from 2 to 3. The long job now finishes at 7. The short job gains four milliseconds and the long one loses one.

Changing tasks can require saving and restoring registers and other execution state. A shorter quantum can produce more of these switches. Always state whether switching has a cost, whether switching to the same task counts, and how simultaneous arrivals and requeues are ordered. Otherwise two correct simulators can produce different traces.

## Follow three jobs around the queue

Tasks A, B and C require 5, 3 and 1 ms. All arrive at zero in that order. Use a 2 ms quantum, free switches and no blocking. Record the queue after each turn, including each unfinished task’s remaining demand.

| Interval | Running | Queue afterward | Newly finished |
| --- | --- | --- | --- |
| 0 to 2 | A | B3, C1, A3 | None |
| 2 to 4 | B | C1, A3, B1 | None |
| 4 to 5 | C | A3, B1 | C at 5 |
| 5 to 7 | A | B1, A1 | None |
| 7 to 8 | B | A1 | B at 8 |
| 8 to 9 | A | Empty | A at 9 |

Responses are 0, 2 and 4 ms. Turnarounds are 9, 8 and 5 ms. Subtracting service gives waiting times 4, 5 and 4 ms. As a cross-check, the total busy interval is nine milliseconds, exactly the sum of the job sizes. The mean turnaround is 22/3 ms, the same as first-come service for these particular jobs.

## A one-quantum job with a long wait

A reviewer calculates the waiting time for C in the trace.

1. C first receives the processor at time 4.
2. Since C finishes within its first turn, its total waiting time is zero.
3. Its turnaround therefore equals its one millisecond of service.

### Feedback

1. A and B each consume two milliseconds before C can begin. The first start is correctly located.
2. **First error.** The initial interval from arrival at zero to the first turn at four counts as waiting. Finishing in that turn prevents further waiting.
3. Completion is at five and arrival at zero. Turnaround is five milliseconds, composed of four waiting and one running.

## Put a price on each switch

Repeat the three-job comparison with a cost of 0.25 ms every time a different task takes over. The first dispatch and the final exit are free. No new jobs arrive. Find the final completion time and mean first response for both round robin and first-come service. Which policy should a lab choose if its only requirement is that every job must begin within five milliseconds?

### Hint

Write the sequence of running task names without times. Insert one small gap between adjacent different names, then restore the actual service intervals.

### Solution

Round robin runs A, B, C, A, B, A. Five switches add 1.25 ms, so the batch finishes at 10.25 ms. The first starts are 0, 2.25 and 4.5 ms, averaging 2.25 ms.

First-come service runs A, B, C and pays two switches, finishing at 9.5 ms. The first starts are 0, 5.25 and 8.5 ms, averaging 13.75/3 ≈ 4.58 ms. Only round robin satisfies the individual five-millisecond requirement. The first-come mean falls below five, which shows why an average alone cannot verify a per-job guarantee.
