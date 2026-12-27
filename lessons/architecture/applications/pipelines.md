# When can a dependent instruction start?

A processor splits each instruction into four stages. Fetch reads the program, decode reads operands, execute computes a value and write commits it. Each stage occupies one cycle. One instruction can begin on every cycle if there are no dependencies.

Consider a chain of three instructions. The first loads a number, the second adds to it and the third stores the result. In this toy pipeline the next instruction may read a result during decode only after the previous write stage has finished. There is no forwarding.

~~~text
Cycle        1   2   3   4   5   6   7   8   9  10
LOAD         F   D   E   W
ADD              F   ·   ·   D   E   W
STORE                        F   ·   ·   D   E   W
~~~

The dependent ADD cannot decode until cycle 5. The processor keeps its fetched instruction waiting while the value becomes available. STORE has the same constraint after ADD. The chain takes ten cycles instead of the six needed for three independent instructions.

The two dots on each row represent waiting cycles. The schedule assumes the processor can fetch the next instruction in the cycle in which the waiting instruction finally decodes. Different hardware can use other rules. The result depends on the timing of the read and write events.

A **data hazard** arises when an instruction needs a value that a preceding instruction has not produced yet. Inserting a stall allows the value to arrive before it is read.

### Predict

Under this model, how many cycles do five instructions require if each depends immediately on its predecessor?

### Hint

The first instruction takes four cycles. Every later instruction finishes three cycles after the previous one.

### Answer

**16**. Completion cycles are 4, 7, 10, 13 and 16. There are four dependency gaps, each costing two extra cycles beyond the ideal schedule.

## Use forwarding to shorten a wait

Suppose the hardware can pass a result directly from execute to a later instruction’s execute input. If a result is available at the end of cycle 3, the next instruction can use it during cycle 4. This bypass is called forwarding.

For a chain of arithmetic instructions with results available at the end of execute, forwarding can remove both waiting cycles per dependency. The first instruction still writes in cycle 4. The next can execute in cycle 4 and write in cycle 5. The third writes in cycle 6.

A load may have a different availability time. If memory produces the loaded value only at the end of write, an immediately following instruction cannot use it in execute during the same cycle. It needs one stall under this forwarding convention.

Now decide what to measure. A single instruction still takes four cycles from fetch to write. The interval between completed instructions has changed. A throughput improvement can coexist with unchanged latency for the first instruction.

A schedule with no forwarding and a schedule with partial forwarding are useful controls for the simulator. Compare their completion times on the same dependency pattern.

### Predict

Four arithmetic instructions have a dependent chain. Enter the total cycles with no forwarding and with complete execute-to-execute forwarding, in that order.

### Hint

The first instruction costs four cycles in both models. Each of the three remaining gaps is either three cycles or one.

### Answer

**13, 7**. Without forwarding the completions are 4, 7, 10 and 13. With forwarding they are 4, 5, 6 and 7.

## Count stalls from the dependency pattern

Write `finishCycles(dependencies, stall)`. The Boolean array describes a sequence of instructions, one entry per instruction. Its first entry is false. A true entry means that instruction needs the preceding result and adds the given number of stall cycles. The pipeline has four stages. An empty sequence takes zero cycles.

### Starter

~~~js
function finishCycles(dependencies, stall) {
  if (!dependencies.length) return 0
  return 4 + dependencies.length - 1 + stall
}
~~~

### Test cases

~~~json
[
  [[[],2],0],
  [[[false],2],4],
  [[[false,true,true],2],10],
  [[[false,false,true,false],2],9],
  [[[false,true,true,true],0],7]
]
~~~

### Hint

The ideal schedule costs four cycles for the first result and one per remaining instruction. Add stalls separately for every true flag.

### Solution

~~~js
function finishCycles(dependencies, stall) {
  if (!dependencies.length) return 0
  let cycles = 4
  for (let i = 1; i < dependencies.length; i++) {
    cycles += 1
    if (dependencies[i]) cycles += stall
  }
  return cycles
}
~~~

The ideal completion time is n + 3 for a nonempty program. The additional term is the number of dependent entries times the penalty. The function expresses this relationship without drawing the whole pipeline.

For the project, use a trace to identify the dependencies first. A real machine may have other hazards, including structural conflicts or dependencies spanning more than one previous instruction. This model isolates the immediate dependency cost.
