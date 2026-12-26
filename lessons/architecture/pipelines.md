# How can a processor finish a result every cycle when each instruction takes five?

A toy processor needs five operations to finish an addition, yet its performance chart promises one completed instruction per clock after startup. A student concludes that the chart must be counting incorrectly. To reconcile the two numbers, follow one instruction from start to finish and then follow the stream crossing the finish line.

## Draw time across the page

Divide the work into fetch F, decode D, execute E, memory M and writeback W. Assume one cycle per stage, a separate resource for each stage and a register between stages. Even an instruction that needs no data memory access passes through the M position in this simple design.

~~~text
Cycle        1  2  3  4  5  6  7
Add A        F  D  E  M  W
Add B           F  D  E  M  W
Add C              F  D  E  M  W
~~~

Reading across A gives a **latency** of five cycles. Looking down cycle 3 shows three different instructions using three different resources. Looking at the last three occupied columns shows a completion in every cycle. That rate is the **throughput** during the steady part of the run.

For k stages and n positive independent instructions, the first completion takes k cycles and each subsequent one adds a cycle. Total time in cycles is k + n − 1. The average cycles per instruction is 1 + (k − 1)/n. Short batches pay a noticeable startup cost. Increasing n lets the average approach one while the latency of any single instruction remains k.

## Find the reasons a slot could go empty

Independence is a strong assumption. Suppose B needs A’s result at the start of its execute stage. Without any special connection, A might write its result too late for B’s scheduled read. A **forwarding** path can send a produced result directly to a consumer. If the data become available only after the consumer needs them, the pipeline still has to wait.

A missing useful slot is often called a bubble. A shared memory port required by two stages at once can create a resource conflict. A branch can make already fetched instructions belong to the wrong path. Any of these effects can leave a cycle with no useful completion.

For elapsed time, multiply the cycle count by the clock period. Different stage lengths limit how short that period can be. If the longest stage takes 3 ns and the boundary register adds 0.5 ns of overhead in our model, the common period must be at least 3.5 ns. Faster stages spend part of each cycle waiting.

## Count the cost of a delayed value

Instructions A, B, C and D would otherwise finish in consecutive cycles on a five-stage pipeline. A is a load. Its value becomes available only at the end of cycle 4. B needs it at the start of execute, normally cycle 4. Assume forwarding to cycle 5 and stall the younger instructions for one cycle.

| Instruction | Usual execute | Actual execute | Writeback | Reason |
| --- | --- | --- | --- | --- |
| A | 3 | 3 | 5 | Fetches data in M |
| B | 4 | 5 | 7 | Waits for A |
| C | 5 | 6 | 8 | Held behind B |
| D | 6 | 7 | 9 | Held behind C |

No instruction writes back in cycle 6. The four-instruction run takes nine cycles instead of eight. Three rows moved right, yet the total delay is one cycle because those delays overlap. Count empty completion slots or follow the final instruction to avoid charging the same stall three times.

## A speedup claim from a short trace

Two independent instructions run through an ideal five-stage pipeline. Compare with sequential use of the same five one-cycle stages without overlap.

1. Two instructions without overlap occupy ten cycles.
2. Once filled, the pipeline can finish one independent instruction per cycle.
3. Starting empty, it therefore finishes the pair in two cycles, a fivefold speedup.

### Feedback

1. There are two instructions and five one-cycle stages per instruction. The comparison uses the same clock for both.
2. The stages can all work on different instructions at the same time. This rate describes the gap between successive completions.
3. **First error.** The first instruction leaves in cycle 5 and the next in cycle 6. The speedup is 10/6. For n instructions it becomes 5n/(n + 4), which approaches five as the stream grows.

## Decide whether to split a slow stage

A four-stage pipeline has logic delays of 2, 6, 2 and 2 ns. The register overhead is 1 ns per clock period. You can split the six-nanosecond stage into two three-nanosecond stages with the same overhead at every boundary. Assume independent work, no stalls and the shortest legal period. Compare latency and elapsed time for 20 instructions, then find the smallest positive batch for which splitting wins.

### Hint

Calculate the two clock periods from the slowest logic stage in each design. Use the number of occupied cycles, including the first instruction.

### Solution

The original period is 6 + 1 = 7 ns. Four cycles give 28 ns of latency and 23 cycles give 161 ns for twenty instructions. The split version has period 3 + 1 = 4 ns. Its latency is five cycles or 20 ns. Twenty instructions take 24 cycles or 96 ns.

For positive n the comparison is 4(n + 4) < 7(n + 3). Rearranging gives 0 < 3n + 5, true even at n = 1. The shorter period compensates for the extra stage immediately in this example. More frequent stalls or an uneven split could change that conclusion.
