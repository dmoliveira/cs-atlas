# How can the receiver have the last page and still be waiting for page two?

A remote terminal sends a drawing as an ordered stream of bytes. The beginning arrives, then the end, then a duplicate of the beginning. The middle is delayed. The receiver wants to save useful work without passing a scrambled picture to the drawing program. What should it keep, what can it deliver and which number should it send back?

## Number the positions in the original stream

Use a teaching protocol in which each byte has an absolute sequence position starting at zero. A segment carries a starting position and a length. If the start is 8 and the length is 4, it covers positions 8 through 11. Write this as the half-open interval [8, 12). Its length is the end minus the start. Adjacent intervals meet at the same endpoint with no ambiguity about a shared byte.

Maintain a variable next, the first byte that has not yet been delivered in order. If next is 4, the application has received [0, 4). A cumulative **acknowledgment** carrying 4 tells the sender that every earlier position is accounted for. The receiver might already have positions beyond 4 waiting in a buffer. This single number cannot describe all of those later ranges.

Assume segments contain consistent data for a given position and we have enough buffer space for this exercise. Ignore sequence number wraparound. Those assumptions let us focus on order. A practical receiver also has to limit how much distant data it retains and use the protocol’s own numbering and acceptance rules.

## Advance only across a continuous prefix

When a segment arrives, trim any part below next because it has already been delivered. Combine the remaining positions with the buffered positions, counting each position only once. If next is now present, deliver the longest unbroken run beginning there and advance next to the end of that run. Stop at the first new gap.

~~~js
function accept(state, start, bytes) {
  for (let i = 0; i < bytes.length; i++) {
    const pos = start + i
    if (pos >= state.next) state.waiting.set(pos, bytes[i])
  }
  const ready = []
  while (state.waiting.has(state.next)) {
    ready.push(state.waiting.get(state.next))
    state.waiting.delete(state.next)
    state.next++
  }
  return ready
}
~~~

~~~try
// Deliver the final bytes twice before the first pair. How many copies become available when the gap closes?
const state = { next: 0, waiting: new Map() }
console.log(accept(state, 2, [67, 68]))
console.log(accept(state, 2, [67, 68]))
console.log(accept(state, 0, [65, 66]))
~~~

Begin with `{next: 0, waiting: new Map()}`. The map models a position-indexed buffer. Its per-byte overhead would be expensive for a large transfer, where a collection of ordered ranges can be more appropriate. The important property is that each position reaches the consumer once and in order.

## Watch a gap close in two pieces

The intended stream is ABCDEFGHIJKL. Letters stand for bytes at positions zero through eleven. A segment may overlap a segment already seen. Predict how far the acknowledgment can advance after each arrival.

| Start and data | Deliver now | Still buffered | ACK |
| --- | --- | --- | --- |
| 0 ABCD | ABCD | Empty | 4 |
| 8 IJKL | Nothing | IJKL | 4 |
| 0 ABCD | Nothing | IJKL | 4 |
| 6 GHIJ | Nothing | GHIJKL | 4 |
| 4 EF | EFGHIJKL | Empty | 12 |

The fourth segment overlaps the earlier I and J, so only two additional byte positions are stored. The last two arriving bytes release eight bytes to the application. Add the delivered fragments to check that they reproduce the original twelve letters without a duplicate.

## The largest number seen

A classmate tracks only the greatest received ending position. The receiver has received [0, 5) and [9, 13).

1. The cumulative acknowledgment is the largest exclusive end of any received block.
2. The two ranges end at 5 and 13, so their maximum is 13.
3. The sender may discard the retained copy of positions 5 through 8.

### Feedback

1. **First error.** It names the first missing byte in a prefix starting at zero. Five is missing, even though a later block has already arrived.
2. That maximum is correct for the ends you observed. It cannot establish that the bytes between them arrived.
3. Discarding that range would lose the bytes needed to close the gap. Acknowledge 5 now. Once the gap is filled, the buffered suffix lets the acknowledgment jump to 13.

## Respect a small receiving window

A receiver has delivered [0, 10). At the start of each arrival it accepts only positions in [next, next + 6), trimming bytes outside that range. It stores accepted later bytes and then delivers any new continuous prefix. In order, segments [13, 18), [8, 12), [12, 14) and [16, 18) arrive. Give the ACK and stored positions after each. Explain why the last segment is still needed.

### Hint

Recompute the permitted interval before each segment. The window moves when delivery moves next. Previously discarded bytes do not return automatically.

### Solution

The first window is [10, 16), so only [13, 16) is stored and the ACK stays 10. The second arrival contributes [10, 12). Deliver those two positions, giving ACK 12 and leaving [13, 16) stored.

The third arrival covers 12 and 13. Position 13 is already present. The newly continuous run through 15 is delivered, giving ACK 16 and an empty buffer. Finally [16, 18) fits and advances the ACK to 18. These bytes appeared in the first arrival, but they fell outside the permitted range at that time and were discarded.
