# How does a program jump back to its own work?

A tiny controller flashes an indicator three times. Its program contains one flash instruction and a backward branch. When you inspect the branch field you see −3, yet the loop body begins twelve bytes behind the instruction that would normally run next. Which unit and starting address make those numbers agree?

## Specify what the displacement measures

In our teaching machine, instructions occupy four bytes and every instruction begins at a multiple of four. The **program counter** names the address to fetch. For a branch at address P, the processor first calculates the ordinary successor, P + 4. A signed displacement d counts instruction positions relative to that successor.

~~~text
fall-through = P + 4
taken target = (P + 4) + 4 × d
~~~

A conditional branch selects one of these two addresses after checking a condition. A displacement of zero selects the ordinary successor even when the condition is true. A displacement of −1 returns to the branch itself. The sign tells you the direction of the adjustment from the reference point, and the factor of four converts positions into bytes.

These details belong to the instruction set. A different machine could use the address of the branch as its reference or encode displacements in bytes. Write the exact rule above every trace. Borrowing the convention from another architecture can give a perfectly aligned but incorrect destination.

## Assemble the loop from a diagram

Consider this small program. MOV initializes the register, FLASH produces one visible event, SUB decreases the count and BNE means branch if the register differs from zero.

~~~text
100    MOV R1, 3
104    FLASH
108    SUB R1, 1
112    BNE R1, 0, -3
116    HALT
~~~

To derive the branch field, subtract the ordinary successor 116 from the desired target 104. The difference is −12 bytes. Dividing by four gives −3. The test uses the value after subtraction. It returns to FLASH while there are events left and stops after the third.

If the requested initial count can be zero, this loop is unsuitable as written. It executes FLASH before checking whether any work was requested. With mathematical integers the count would then move from zero to −1 and continue away from zero. With a wrapping counter the loop might eventually stop after many unwanted events. An entry test before the first FLASH handles the empty case directly.

## Count instructions as well as flashes

Trace the program with the original starting count of three. Group the two straight-line instructions at 104 and 108 into one row. The register column shows the value after that row’s instructions.

| Address run | R1 | Flashes so far | Next PC |
| --- | --- | --- | --- |
| 100 | 3 | 0 | 104 |
| 104, 108 | 2 | 1 | 112 |
| 112 | 2 | 1 | 104 |
| 104, 108 | 1 | 2 | 112 |
| 112 | 1 | 2 | 104 |
| 104, 108 | 0 | 3 | 112 |
| 112 | 0 | 3 | 116 |

The branch executes three times but is taken twice. Counting HALT as an executed instruction gives one initialization, three repetitions of three instructions and one halt, eleven in total. There are only five distinct instruction addresses. A performance estimate needs the executed count and may also need the number of taken branches.

## A target off by one instruction

A student decodes a taken branch at byte 200 with displacement +2 using this machine’s convention.

1. Two instruction positions correspond to eight bytes.
2. Add those eight bytes directly to 200 to obtain the target.
3. The processor therefore fetches byte 208 next.

### Feedback

1. The unit conversion is correct. Four bytes per instruction gives eight bytes of displacement.
2. **First error.** The reference point here is the ordinary successor, 204. Add the displacement to that address to reach 212.
3. Byte 208 is aligned but only one instruction position past 204. A check for alignment alone cannot reveal the wrong reference point.

## Relocate a loop and fit it into a small field

A branch at 340 must target 312. Its displacement field is a signed four-bit two’s complement number in instruction units, using the same successor rule. Derive the field and show its four bits. Move the whole loop forward by 64 bytes. Then insert one four-byte instruction between the target and the branch, keeping the relocated target fixed. Which versions can be encoded?

### Hint

Write both addresses after each change. A signed four-bit field reaches −8 through 7. Compare the converted displacement with those limits before writing the bits.

### Solution

Originally the ordinary successor is 344. The displacement is (312 − 344)/4 = −8, encoded as 1000. Moving everything by 64 gives target 376 and branch 404. Its successor is 408, so the displacement remains −8. A common translation cancels in the subtraction.

The inserted instruction moves the branch to 408 and its successor to 412 while the target stays 376. The required displacement becomes (376 − 412)/4 = −9. This is outside the field. Keeping only four low bits would turn it into +7 and send execution forward. The layout needs a reachable intermediate jump or a wider instruction form.
