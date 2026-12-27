# What changes when a machine executes a single instruction?

The course project uses an accumulator, a program counter and sixteen data cells. For this exercise, keep instructions in a separate program array. The counter is an instruction index, starting at zero. This lets you concentrate on the data flow before introducing a byte encoding.

A `LOAD` copies the addressed cell into the accumulator. An `ADD` adds the cell to the accumulator. A `STORE` copies the accumulator back into the addressed cell. A `HALT` stops execution and leaves the counter at the stopping instruction.

Suppose cells 3, 5 and 7 contain 8, 4 and 6. The machine must save their sum in cell 9. Begin with a zero accumulator and zero at cell 9.

~~~text
PC   Instruction    Accumulator after    Cell 9 after
 0   LOAD 3                  8                 0
 1   ADD 5                  12                 0
 2   ADD 7                  18                 0
 3   STORE 9                18                18
 4   HALT                   18                18
~~~

A machine trace has two useful time conventions. A row can record state immediately before the instruction at PC, or it can record the changes after that instruction. The table names the old PC and reports the new data values. After row 2 the next instruction index is 3.

The addition result is visible in the accumulator before it is visible in memory. A debugger inspecting only the destination cell during execution could report zero even though both additions succeeded.

### Predict

Replace the instruction at PC 2 with `LOAD 7`. Enter the accumulator and cell 9 after the revised program halts.

### Hint

A load replaces the accumulator. It does not include the previous subtotal.

### Answer

**6, 6**. The results after the first two instructions are still 8 and 12. The new load replaces 12 with 6. The store copies that value into cell 9.

## Define a fault before changing any state

A corrupted program contains `STORE 16`. With sixteen data cells the legal addresses are 0 through 15. The invalid address must cause a fault before the write. In this model the machine stops with its PC still pointing at the bad instruction.

Test an invalid store after a valid load. The accumulator contains the loaded number. The failed instruction leaves every data cell unchanged. A useful diagnostic reports the operation, the instruction position and the attempted address.

A simulator can make an invalid operation appear successful by using an ordinary JavaScript array carelessly. Assigning to index 16 of a length-16 array expands it. That would secretly change the size of the machine. Reading an absent index gives `undefined`, which can later turn a sum into `NaN`.

Make the address check part of execution. It is also useful to validate an entire program before running it, but that changes the behavior for an unreachable bad instruction. A processor executing one instruction at a time should halt before inspecting an instruction after HALT.

For each instruction, identify the order of checks and writes. An invalid instruction should leave no partial changes, and valid instructions completed earlier should retain their effects.

### Predict

The machine loads cell 3, stores it in cell 9 and then adds cell 16. What are the PC, accumulator and cell 9 at the fault? Use the original memory values.

### Hint

Count the completed instructions. The faulty addition has no effect on the accumulator.

### Answer

**2, 8, 8**. The first two operations complete and copy 8 to cell 9. PC 2 attempts an invalid read. Execution stops there without changing the accumulator or the earlier store.

## Implement the machine’s execution loop

Write `execute(program, memory)`. The program uses pairs [opcode, address] and a final ["HALT"] instruction. Each opcode is valid. Memory contains sixteen integers and the accumulator starts at zero. Return [PC, accumulator, cell 0, status], where status is `"halt"` or `"address"`. Treat an address outside 0 through 15 as a fault. The simulator may modify its memory array.

### Starter

~~~js
function execute(program, memory) {
  let acc = 0
  for (let pc = 0; pc < program.length; pc++) {
    const [op, address] = program[pc]
    if (op === "HALT") return [pc, acc, memory[0], "halt"]
    if (address < 0) return [pc, acc, memory[0], "address"]
    if (op === "LOAD") acc = memory[address]
    if (op === "ADD") acc += memory[address]
    if (op === "STORE") memory[address] = acc
  }
}
~~~

### Test cases

~~~json
[
  [[[["HALT"]],[8,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],[0,0,8,"halt"]],
  [[[["LOAD",1],["ADD",2],["STORE",0],["HALT"]],[0,4,7,0,0,0,0,0,0,0,0,0,0,0,0,0]],[3,11,11,"halt"]],
  [[[["LOAD",1],["STORE",16],["HALT"]],[9,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],[1,2,9,"address"]],
  [[[["ADD",-1],["HALT"]],[3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],[0,0,3,"address"]]
]
~~~

### Hint

The starter rejects negative addresses. Check the upper bound as well, after HALT and before accessing the array.

### Solution

~~~js
function execute(program, memory) {
  let acc = 0
  for (let pc = 0; pc < program.length; pc++) {
    const [op, address] = program[pc]
    if (op === "HALT") return [pc, acc, memory[0], "halt"]
    if (!Number.isInteger(address) || address < 0 || address >= 16) {
      return [pc, acc, memory[0], "address"]
    }
    if (op === "LOAD") acc = memory[address]
    if (op === "ADD") acc += memory[address]
    if (op === "STORE") memory[address] = acc
  }
}
~~~

Every completed instruction advances the loop by one. Each exit reports the position of the instruction that stopped execution. An invalid address exits before any changes to memory or the accumulator.

Adapt this loop to log a row after each completed operation. Include the instruction’s old PC and the next PC as separate columns. That will make the later introduction of jumps much easier to inspect.

## Move a fault across a write to memory

The simulator prepares an invoice in cell zero. The starting value is ninety-nine. Cell one holds a base amount of eight and cell two holds a fee of five. The intended sequence loads the base, adds the fee and stores the result.

An address error stops execution before the offending operation changes any state. Earlier instructions have already taken effect. This is why the position of a fault matters to a program that writes intermediate results.

Each trial begins with the same sixteen cells. In the last three runs an invalid address replaces a valid one at a different instruction. The reported fields are the instruction index, accumulator, cell zero and exit status.

First predict how much arithmetic has completed by the time each run stops. Then ask whether the amount in the accumulator has been published to memory.

### Inputs

~~~json
[
  ["Normal run",[[["LOAD",1],["ADD",2],["STORE",0],["HALT"]],[99,8,5,0,0,0,0,0,0,0,0,0,0,0,0,0]]],
  ["Bad load",[[["LOAD",16],["ADD",2],["STORE",0],["HALT"]],[99,8,5,0,0,0,0,0,0,0,0,0,0,0,0,0]]],
  ["Bad addition",[[["LOAD",1],["ADD",16],["STORE",0],["HALT"]],[99,8,5,0,0,0,0,0,0,0,0,0,0,0,0,0]]],
  ["Bad store",[[["LOAD",1],["ADD",2],["STORE",16],["HALT"]],[99,8,5,0,0,0,0,0,0,0,0,0,0,0,0,0]]]
]
~~~

### Predict

How many runs end with thirteen in the accumulator and ninety-nine still in cell zero?

### Hint

Look for a fault after the addition has completed and before the new value is stored.

### Answer

**1**. Only the last run has both conditions. The successful run also computes thirteen but writes that value to cell zero.

### Observations

~~~json
[
  [[3,13,13,"halt"],"The addition and store both finish before HALT."],
  [[0,0,99,"address"],"The first instruction faults. The accumulator has its initial value."],
  [[1,8,99,"address"],"The load completed. The invalid addition never changes the accumulator."],
  [[2,13,99,"address"],"The calculation is complete, but no valid store has occurred."]
]
~~~

### Transfer

Add an invalid load immediately after the valid store in the first run. What should the four reported fields be? Explain whether the simulator rolls the store back.

### Worked solution

The reported state is [3, 13, 13, "address"]. The invalid load leaves the accumulator untouched. The earlier store has already written thirteen to cell zero, and the instruction-level fault rule does not undo successful instructions.
