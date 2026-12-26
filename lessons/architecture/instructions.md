# How does a row of bytes become a change in a scoreboard?

A small processor reads a score from memory, adds the points from a new round and writes the total back. Stopping the machine halfway reveals two different numbers. The memory cell still says 12 while a register says 17. Has the processor made a mistake? To answer, we need an exact description of what each instruction changes.

## Define a machine small enough to trace

Let our teaching machine have four registers R0 through R3, byte-addressed memory and a **program counter** called PC. Each instruction occupies four consecutive bytes. Data values in this example fit in one byte. The machine executes one instruction at a time. We will specify our own instruction encoding so the bytes on paper have an unambiguous meaning.

~~~text
Byte           0          1          2          3
LOAD           1          dest       address    0
ADD            2          dest       leftReg    rightReg
STORE          3          source     address    0
~~~

All fields above are written in decimal. The first byte, the **opcode**, selects the operation. The remaining bytes have roles determined by that opcode. For example, 1 2 80 0 directs LOAD to copy the byte at address 80 into R2. The sequence 2 2 2 1 means add R2 and R1, writing the result into R2. The same numeric field can name a register in one instruction and a memory address in another.

Store the first instruction at address 20. Fetching it reads bytes 20 through 23. Without a jump, the next instruction begins at 24. The four-byte instruction length says nothing about how many bytes the LOAD operation transfers as data. Our machine loads just one.

## Trace the reads and writes separately

At an instruction boundary, write down the current PC, register contents and any memory cells of interest. Fetch retrieves the instruction at PC. Decode determines which values must be read. Execute computes any arithmetic result or memory address. The instruction’s defined writes give you the state at the next boundary.

For the ADD above, the destination register is also an input. Read both old operands before changing the destination. If R2 held 12 and R1 held 5, the new R2 becomes 17. The memory cell at 80 stays at 12. The later STORE is the operation that makes the change visible in that cell.

This model specifies the effect to reproduce. A processor may internally overlap stages of successive instructions. An implementation must still preserve the required dependencies. A later instruction using the new R2 needs the result of ADD even if the processor has begun fetching it early.

## Execute the score update and check the copy

Memory at addresses 80 and 81 contains 12 and 5. R1 and R2 begin at zero. The program starts at address 20. Trace the register and memory values after each instruction. The table’s PC column identifies the instruction being executed.

| PC | Four bytes | R1 | R2 | Memory at 80 |
| --- | --- | --- | --- | --- |
| 20 | 1 2 80 0 | 0 | 12 | 12 |
| 24 | 1 1 81 0 | 5 | 12 | 12 |
| 28 | 2 2 2 1 | 5 | 17 | 12 |
| 32 | 3 2 80 0 | 5 | 17 | 17 |
| 36 | 1 1 80 0 | 17 | 17 | 17 |

The last load checks the score through memory rather than trusting the arithmetic register. PC is now 40. Cell 81 still holds 5 even though R1 has changed. A load gives the destination a copy, so later assignments to that register cannot change the source cell.

## A decoded field in the wrong role

A student sees bytes 1 3 90 0 at address 40. Memory at 90 contains 6.

1. Opcode 1 specifies a load into the register numbered by the second byte.
2. The third byte is 90, so the register receives the literal number 90.
3. The next instruction will read 90 if it uses R3.

### Feedback

1. The format gives destination register R3. The opcode also determines how to interpret the third byte.
2. **First error.** LOAD treats 90 as an address. Reading that cell gives 6. An instruction for loading a literal would need its own specified interpretation.
3. The next instruction sees R3 = 6. Distinguish the address field from the value fetched through that address.

## Exchange two memory cells without an arithmetic instruction

Using the same format, exchange the values at addresses 90 and 91. Begin at PC 60 with cells containing 6 and 14. Write the instruction bytes and final PC. Explain why a sequence that loads 90, stores into 91 and only then loads 91 cannot work without another saved copy.

### Hint

Both original values must remain available until they reach their opposite destinations. Use two independent registers before performing either store.

### Solution

~~~text
60    1 0 90 0
64    1 1 91 0
68    3 0 91 0
72    3 1 90 0
~~~

The first pair saves 6 in R0 and 14 in R1. The third instruction writes 6 to cell 91, leaving the only needed copy of 14 in R1. The fourth writes that saved 14 to cell 90. The next PC is 76. Storing too soon would overwrite the original 14 before the machine had read it, causing the two final cells to agree.
