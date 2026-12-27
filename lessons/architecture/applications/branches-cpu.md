# Assemble a backward branch without guessing its offset

A counter loop in the teaching processor starts at byte 64. Each instruction occupies four bytes. The program counter normally advances by four. A conditional jump adds a signed displacement measured in instructions to that ordinary successor.

~~~text
64   LOAD count
68   ADD points
72   DECREMENT count
76   BRANCH_IF_POSITIVE count, displacement
80   STORE result
84   HALT
~~~

For this extension, the count lives in its own register once loaded. The accumulator starts at zero. ADD reads the fixed number of points and increases the accumulator. DECREMENT changes only the count. The branch tests the count after that decrement.

The branch belongs at address 76, so its ordinary successor is 80. To repeat the addition, the desired destination is 68. Subtracting 80 from 68 gives −12 bytes. Dividing by four gives a displacement of −3.

With a starting count of three and two points per round, the accumulator progresses through 2, 4 and 6. The count goes through 2, 1 and 0. On the third branch the condition is false, so the processor continues at the store.

A branch that jumps to 64 instead would reload the original count every time. The count would never reach zero for a starting value above one. Checking that a target lies inside the program does not establish that it is the correct target.

### Predict

The assembler changes the branch field to −2. What byte address does the taken branch fetch next?

### Hint

Start at the ordinary successor, then move backward by two instruction widths.

### Answer

**72**. The new target is 80 − 2 × 4 = 72. Execution would repeat the decrement and the branch without adding the points again.

## Move the program and check the encoding

Load the same block at address 128. The branch moves to 140 and its ordinary successor to 144. The addition moves to 132. Their difference remains −12, so the old displacement still works. Relative addressing allows a whole block to move without changing internal offsets.

Inserting an instruction inside the loop is different. Suppose a logging instruction now appears just before the branch. The branch moves four bytes farther from the addition, while the addition stays at its previous location. The offset changes to −4.

The signed field also limits the range. A five-bit two’s complement field represents −16 through 15. The farthest backward target is 64 bytes before the ordinary successor. The farthest forward target is 60 bytes after it.

The assembler should reject an offset that is outside this range. Truncating it can change the direction of the jump. The five low bits of 16 are 10000, which represents −16 in this field.

A well-formed destination must satisfy both alignment and range. A target two bytes past a valid instruction cannot be encoded even if it is nearby.

### Predict

A branch begins at address 120. Its destination is 60. Is the required displacement encodable in the five-bit signed field?

### Hint

Measure from 124. Divide the byte difference by four and compare with the inclusive bounds.

### Answer

**yes**. The offset is (60 − 124) / 4 = −16. That is exactly the smallest representable displacement.

## Encode a relative branch field

Write `branchField(pc, target)` for nonnegative integer byte addresses. Return the unsigned five-bit pattern as a number from 0 through 31. Return `null` for misaligned addresses or an offset outside −16 through 15.

### Starter

~~~js
function branchField(pc, target) {
  const offset = (target - pc) / 4
  return (offset + 32) % 32
}
~~~

### Test cases

~~~json
[
  [[76,68],29],
  [[120,60],16],
  [[120,184],15],
  [[120,188],null],
  [[120,56],null],
  [[120,126],null],
  [[122,124],null],
  [[120,124],0]
]
~~~

### Hint

Use the ordinary successor as the base. Validate alignment and the signed range before turning the displacement into a stored pattern.

### Solution

~~~js
function branchField(pc, target) {
  if (pc % 4 || target % 4) return null
  const offset = (target - (pc + 4)) / 4
  if (offset < -16 || offset > 15) return null
  return offset < 0 ? offset + 32 : offset
}
~~~

A valid negative displacement is mapped into its stored representation by adding 32. When decoding, subtract 32 from a field of at least 16. Reconstruct the target from that signed value and the ordinary successor. This round trip gives a useful independent test for your assembler.

## Map the reach of a five-bit branch field

A branch instruction begins at byte address 200. Every instruction takes four bytes, so the ordinary successor is 204. A signed displacement in the instruction tells the processor how many instruction widths to move from that successor.

With five bits, a signed field represents offsets from −16 through 15. The negative endpoint can reach one instruction farther than the positive endpoint. The assembler returns the stored unsigned pattern or null for an impossible destination.

Place the destination at the lower boundary and one instruction before it. Then do the same at the upper boundary and one instruction beyond. All four destinations are aligned, so any rejection comes from range alone.

To check an encoded value, decode it back to a signed offset. For a pattern of at least sixteen, subtract thirty-two. Multiply by four and add 204 to reconstruct the destination.

### Inputs

~~~json
[
  ["Lowest reachable address",[200,140]],
  ["One instruction too far back",[200,136]],
  ["Highest reachable address",[200,264]],
  ["One instruction too far forward",[200,268]]
]
~~~

### Predict

How many aligned destinations, including the ordinary successor, can this branch encode?

### Hint

Count all signed offsets from −16 through 15 inclusive.

### Answer

**32**. There are sixteen negative offsets, zero and fifteen positive offsets. Each corresponds to a different aligned byte address.

### Observations

~~~json
[
  [16,"The offset is −16, represented by the bit pattern 10000."],
  [null,"The offset would be −17. The field cannot encode it."],
  [15,"The offset is +15, represented by 01111."],
  [null,"The offset would be +16, outside the signed range."]
]
~~~

### Transfer

A careless assembler stores only the low five bits of the offset for destination 268. Where does the resulting instruction actually jump? Explain why a range check must precede encoding.

### Worked solution

The desired offset is sixteen. Its five-bit pattern 10000 decodes as −16. Adding −64 to the ordinary successor of 204 jumps to byte 140. Truncation sends the processor to the opposite end of the reachable range.
