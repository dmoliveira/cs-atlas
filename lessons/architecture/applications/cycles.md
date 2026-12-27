# Where did the extra processor time go?

Two implementations of the same sum routine produce identical results. One executes fewer instructions. The other has fewer cache misses. The project simulator reports a clock rate of 500 MHz, so each cycle lasts two nanoseconds.

For the first routine, assume 80 instructions and a base cost of one cycle per instruction. There are 12 data misses, each adding ten cycles. Four instructions cause two extra cycles of waiting each. All penalties are counted separately and cannot overlap.

~~~text
Base instruction work      80 cycles
Data misses               120 cycles
Dependency stalls            8 cycles
Total                      208 cycles
~~~

The elapsed time is 416 nanoseconds. Dividing 208 by the 80 instructions gives an average of 2.6 cycles per instruction. That average already includes the penalties. Adding them again after multiplying by the instruction count would double-count them.

Suppose a second implementation executes 100 instructions, has four misses and incurs the same eight stall cycles. Its total is 148 cycles or 296 nanoseconds. The second implementation saves 60 cycles even though it executes 20 additional instructions.

The speedup is the old elapsed time divided by the new one, about 1.41. The reduction in time is 120 divided by 416, about 28.8 percent. These ratios have different denominators and answer different questions.

### Predict

A third version executes 90 instructions, incurs six misses of ten extra cycles each and has five two-cycle stalls. Enter its cycle count and elapsed time in nanoseconds.

### Hint

Add the three contributions. Then multiply the cycle count by two nanoseconds.

### Answer

**160, 320**. Base work costs 90 cycles. Misses add 60 and stalls add ten. The total is 160 cycles, which take 320 nanoseconds.

## Find the break-even cache penalty

Keep the first two routines and vary the extra cost of a miss. Call that cost m. The first has a cycle count of 88 + 12m. The second has 108 + 4m. The second saves eight misses and pays for 20 extra instructions.

At equality, the eight saved misses must cover the 20 extra cycles. The threshold is 2.5 cycles per miss. With an integer penalty of two, the shorter routine wins by four cycles. With a penalty of three, the longer routine wins by four.

The crossover can move if the clock changes. Suppose the second version also needs more complex hardware with a slower cycle. Equal cycle counts then need not mean equal time. Always convert both designs to the same unit before choosing.

The analysis is useful because it exposes the assumption most likely to change the decision. A designer can measure the average extra miss cost and see which side of the threshold the actual workload falls on. If misses overlap, the effective penalty may be smaller than the raw memory latency.

### Predict

At an added miss cost of three cycles and the same 500 MHz clock, how many nanoseconds does the second routine save?

### Hint

Compute the difference in cycles before multiplying by the duration of one cycle.

### Answer

**8**. The first costs 124 cycles and the second costs 120. Four cycles of savings give eight nanoseconds.

## Compare recorded timings in consistent units

Write `elapsed(instructions, misses, stalls, mhz)`. Base work costs one cycle per instruction. Each miss adds ten cycles and each stall event adds two. The clock rate in MHz is positive. Return [cycles, nanoseconds].

### Starter

~~~js
function elapsed(instructions, misses, stalls, mhz) {
  const cycles = instructions + misses * 10 + stalls * 2
  return [cycles, cycles / mhz]
}
~~~

### Test cases

~~~json
[
  [[80,12,4,500],[208,416]],
  [[100,4,4,500],[148,296]],
  [[0,0,0,800],[0,0]],
  [[10,0,0,1000],[10,10]],
  [[21,1,2,250],[35,140]]
]
~~~

### Hint

One megahertz is one cycle per microsecond. Convert the resulting microseconds to nanoseconds.

### Solution

~~~js
function elapsed(instructions, misses, stalls, mhz) {
  const cycles = instructions + misses * 10 + stalls * 2
  return [cycles, cycles * 1000 / mhz]
}
~~~

Dividing cycles by cycles per microsecond yields microseconds. Multiplication by 1000 converts those to nanoseconds. At 1000 MHz each cycle lasts one nanosecond, which gives a quick check on the conversion.

Use instruction, memory and dependency counts collected from the same simulated program. Replaying a different input for one component would make the totals inconsistent.

## Separate clock speed from cycles spent waiting

A routine executes sixty instructions. It encounters two separate stalls, each adding two cycles. Every cache miss adds ten cycles. The base work and stalls therefore account for sixty-four cycles before misses are considered.

A hardware designer can double the clock frequency or improve the cache. Use a two-by-two comparison with low and high miss counts at two clock rates.

A higher frequency shortens the time per cycle. A lower miss count reduces the number of cycles. In this model a miss costs the same number of cycles at either clock rate, so the two effects can be measured independently.

The experiment returns cycles and elapsed nanoseconds. Track both fields. Equal cycle counts can lead to different elapsed times, and different counts can sometimes give the same elapsed time.

### Inputs

~~~json
[
  ["Slow clock, six misses",[60,6,2,500]],
  ["Slow clock, two misses",[60,2,2,500]],
  ["Fast clock, six misses",[60,6,2,1000]],
  ["Fast clock, two misses",[60,2,2,1000]]
]
~~~

### Predict

At 500 MHz, how many nanoseconds does removing four misses save?

### Hint

Each miss costs ten cycles. At this frequency each cycle takes two nanoseconds.

### Answer

**80**. Four misses cost forty cycles, giving eighty nanoseconds at 500 MHz.

### Observations

~~~json
[
  [[124,248],"The two-nanosecond clock period doubles the cycle count in nanoseconds."],
  [[84,168],"Four fewer misses remove forty cycles."],
  [[124,124],"The same 124 cycles now take one nanosecond each."],
  [[84,84],"The shorter clock period and lower miss count combine."]
]
~~~

### Transfer

A faster memory system reduces the miss penalty from ten to five cycles. At 500 MHz with six misses and two stalls, how long does the routine now take? Compare it with the original six-miss run at 1000 MHz.

### Worked solution

Sixty instructions, thirty miss cycles and four stall cycles give ninety-four cycles. At two nanoseconds each, that is 188 nanoseconds. The original fast-clock run takes 124 nanoseconds, so it is still faster in this simplified model.
