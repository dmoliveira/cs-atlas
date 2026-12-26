# Can two jobs finish in less than the sum of their durations?

An editor requests an image from storage and then applies a filter. A second program has a ready calculation that uses only the processor. Running the programs one at a time takes twelve milliseconds. A trace shows both finishing after eight. No individual operation became faster. Which intervals occupied different resources at the same time?

## Put each resource on its own timeline

A task that issues a device request may become **blocked** until that request finishes. It still has unfinished work, but it cannot use a processor to make progress on its next dependent step. A scheduler can choose another ready task. In this model the device continues independently once the request has been issued.

Assume A needs two milliseconds of processor time, five milliseconds of device service and one final millisecond on the processor. B needs four milliseconds of processor time and never uses the device. Both are ready at zero and A runs first. Ignore the time spent switching and issuing requests.

~~~text
Time       0     2         6   7   8 ms
CPU        |  A  |    B    | - | A |
Device     |  -  |  A request  | - |
~~~

The processor is busy for seven milliseconds and the device for five. Their busy times add to twelve because four milliseconds appear in both totals. Elapsed time counts that shared interval once. The processor is idle from six to seven because no work is ready, even though A is still in progress.

## Bound the schedule before optimizing it

One processor cannot perform seven milliseconds of processor work in less than seven milliseconds. A’s own chain also requires 2 + 5 + 1 = 8 ms because its steps depend on one another. Each quantity is a lower bound. Any valid schedule must take at least the larger one. The timeline reaches eight, proving optimality for this particular workload and model.

If B needed nine milliseconds, the processor demand would rise to twelve. With B running uninterrupted from 2 to 11, A’s device request would finish at 7. That completion makes A ready. It does not guarantee immediate access to the processor. If B continues, A must wait until 11, then finish at 12.

The distinction between ready and running matters when explaining latency. A device can be fast while the program still spends time waiting for its final processor turn. A busy-wait loop would use processor time repeatedly checking for completion. Blocking can make that capacity available to independent work.

## Share one device between two tasks

A runs on the processor for 2 ms, uses the device for 4 and finishes with 1 ms on the processor. B needs 1 ms on the processor, 3 on the same device and 2 more on the processor. Start A first. Serve device requests in arrival order and run a ready task whenever possible.

| Interval | Processor | Device | Waiting condition |
| --- | --- | --- | --- |
| 0 to 2 | A | Idle | B ready |
| 2 to 3 | B | A | A blocked |
| 3 to 6 | Idle | A | B queued for device |
| 6 to 7 | A | B | B blocked |
| 7 to 9 | Idle | B | A complete |
| 9 to 11 | B | Idle | Finish B |

Processor demand totals six milliseconds. Device service totals seven. Only two milliseconds overlap, during 2 to 3 and 6 to 7. The resulting elapsed time is 6 + 7 − 2 = 11 ms. B waits three milliseconds in the device queue before its own three milliseconds of service begin.

## A misleading utilization report

A student analyzes the original eight-millisecond schedule and writes these claims.

1. The processor was active for seven of the eight milliseconds.
2. The device was active for five of the eight milliseconds.
3. The percentages must add to at most 100, so the schedule is impossible.

### Feedback

1. The processor runs A for three milliseconds overall and B for four. Its utilization is 7/8, or 87.5 percent.
2. The single device runs from 2 to 7. Its utilization is 5/8, or 62.5 percent.
3. **First error.** These percentages describe different resources. Each is individually bounded by 100 percent and both can be active during the same interval.

## Choose which task should start

Return to the two-task, one-device example from the table. Reverse the initial processor order so B issues its request first. All other rules remain the same. Draw the new completion times, find the elapsed time and prove whether either initial order can beat your result. Identify the dependency that determines the last millisecond.

### Hint

The shared device needs seven milliseconds of service in total. Find the earliest any request can reach it and the minimum processor work that must follow the last device completion.

### Solution

B runs from 0 to 1 and occupies the device from 1 to 4. A uses the processor from 1 to 3 and queues for the device. The processor is idle from 3 to 4. A uses the device from 4 to 8 while B uses the processor from 4 to 6 and finishes. A runs its final processor step from 8 to 9.

No request can start before time 1. The device must then supply seven milliseconds of work and the final task needs at least one subsequent processor millisecond. Nine is therefore a lower bound, reached by starting B. The dependency from A’s device result to its last processor step prevents an eight-millisecond finish.
