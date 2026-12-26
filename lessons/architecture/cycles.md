# Which processor actually finishes the rendering job first?

One machine runs at three billion cycles per second. Another runs at two billion. A student chooses the first for a rendering job, then watches the second finish sooner. Both clocks are working. What else has to be measured to explain the result and decide whether an optimization is worthwhile?

## Cancel the units one factor at a time

Count the instructions actually executed while rendering the same image. Loops contribute once per iteration. Let I denote that dynamic count. The **cycles per instruction**, or CPI, is the total cycles spent divided by I. It includes stalls if the measurement includes them. Let f be clock frequency in cycles per second.

~~~text
time = instructions × cycles per instruction / cycles per second
     = I × CPI / f
~~~

A million instructions at two cycles each require two million cycles. At 2 GHz, dividing by two billion cycles per second gives 0.001 second or one millisecond. When instruction counts are expressed in millions and frequency in GHz, the numeric result is in milliseconds. Deriving the units is safer than trusting a remembered shortcut.

A higher frequency shortens each cycle. It does not determine how many such cycles a particular program needs. A compiler can change the instruction count, a cache can change time spent waiting, and overlapping execution can allow several instructions to finish per cycle. A measured average below one cycle per instruction is possible on a machine that completes several in parallel.

## Weight the instruction mix by what ran

Suppose 80 percent of executed instructions cost one cycle on average and 20 percent cost five. In an additive cost model, every hundred instructions cost 80 + 100 = 180 cycles. The overall CPI is 1.8. Taking the unweighted average of 1 and 5 would implicitly assign half the instructions to each class.

A useful optimization question is how many total cycles each class contributes. The rarer five-cycle operations account for 100 of 180 cycles. Reducing their cost by one cycle saves twenty cycles per hundred instructions. Removing a cycle from every instruction would have a very different effect. In an overlapping machine, use a consistent accounting model so the same wait is not charged twice.

Choose the measurement boundary carefully. The processor time for a rendering kernel and the time a user waits for a file to load, render and save answer different questions. Compare equal work, verify the output and record whether the run includes startup and input or output.

## Compare two builds of the same renderer

Both builds run at 2.5 GHz. Build A executes 10 million arithmetic instructions at one cycle each and 2 million memory instructions at six cycles each. Build B uses 13 million arithmetic instructions and 1 million memory instructions at the same costs. Assume these contributions add.

| Quantity | Build A | Build B |
| --- | --- | --- |
| Instructions | 12 million | 14 million |
| Arithmetic cycles | 10 million | 13 million |
| Memory cycles | 12 million | 6 million |
| Total cycles | 22 million | 19 million |
| Average CPI | 22/12 ≈ 1.83 | 19/14 ≈ 1.36 |
| Elapsed time | 8.8 ms | 7.6 ms |

Build B executes two million more instructions but saves three million cycles. The measured speedup under the model is old time divided by new time, 8.8/7.6 ≈ 1.16. The time reduction is 1.2/8.8, about 13.6 percent. The two percentages people sometimes attach to speed and time use different denominators.

## A comparison with a missing factor

Machine P runs at 3 GHz with CPI 2. Machine Q runs at 2 GHz with CPI 1. Both execute exactly six million instructions for this comparison.

1. A cycle on P takes one third of a nanosecond. On Q it takes one half.
2. An instruction on P takes two of its cycles on average, while one on Q takes one cycle.
3. Because the instruction count is the same and P has the shorter cycle, P wins.

### Feedback

1. Taking the reciprocal of each frequency gives those periods. One GHz means a billion cycles per second.
2. The given CPI values describe precisely that work. Multiply the cycle period by CPI before comparing times per instruction.
3. **First error.** P needs 12 million cycles at 3 GHz, or 4 ms. Q needs six million at 2 GHz, or 3 ms. P’s cycle advantage cannot offset its higher cycle count.

## Set a performance target for a new memory design

A workload executes 20 million instructions at 2 GHz. Three quarters take one cycle each. The remaining quarter take seven cycles each, including memory waits. You want to finish within 16 milliseconds without changing the instruction count or frequency. Find the largest average cycle cost the slower quarter can have. If the redesign reduces that cost to four cycles but lowers frequency to 1.8 GHz, does it meet the target?

### Hint

Convert the time budget into cycles. Subtract the cycles already committed to the three fast quarters before sharing the remainder among the slow instructions.

### Solution

At 2 GHz, sixteen milliseconds allows 32 million cycles. The fifteen million fast instructions use fifteen million cycles. The five million slow ones can share at most seventeen million, or 3.4 cycles each on average. An average can be fractional even if individual events occupy whole cycles.

At the proposed four-cycle cost, the total is 15 + 5 × 4 = 35 million cycles. At 1.8 GHz this takes about 19.44 ms. The target is missed. The new frequency allows only 28.8 million cycles in sixteen milliseconds, leaving 13.8 million for the slow group, or 2.76 each.
