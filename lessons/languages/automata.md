# How much of a long input must a recognizer remember?

A tiny device receives a stream of zeros and ones. When the stream ends it should accept exactly the inputs whose last two bits are 01. The stream could be millions of bits long. The device has room for just a few states. Can it forget the earlier bits without losing the ability to make the right decision after any future continuation?

## Group histories by what matters next

A **deterministic finite automaton** has a finite set of states, an input alphabet, a start state, a transition for each state and symbol, and a set of accepting states. Processing one symbol updates the state. Acceptance is determined by the state after the last symbol. Passing through an accepting state halfway through a stream has no lasting effect unless the machine is designed to remember it.

For the suffix 01, decide which parts of the history could affect the answer later. A history ending in 0 could complete the suffix if the next bit is 1. A history ending in 01 already qualifies if input ends now. A history with neither property needs no retained match. Name these states Zero, Match and Start respectively.

~~~text
State     On 0    On 1     Accept at end
Start     Zero    Start    No
Zero      Zero    Match    No
Match     Zero    Start    Yes
~~~

From Zero, another zero leaves a useful zero at the end. From Match, a one gives a new suffix 11, so return to Start. The start state also represents the empty string. Defining all six transitions removes any ambiguity about repeated symbols or what follows a match.

## Prove the machine keeps enough information

Write an invariant for each state. After any prefix, Zero means it ends in 0. Match means it ends in 01. Start means neither condition holds. These cases are disjoint and cover all binary strings. They hold before reading anything. Appending either symbol changes the suffix exactly as the table prescribes. Induction on the prefix length therefore proves the invariant throughout any finite run.

~~~js
function endsIn01(text) {
  const next = { Start: ['Zero', 'Start'], Zero: ['Zero', 'Match'],
                 Match: ['Zero', 'Start'] }
  let state = 'Start'
  for (const ch of text) {
    if (ch !== '0' && ch !== '1') return false
    state = next[state][Number(ch)]
  }
  return state === 'Match'
}
~~~

~~~try
// Append one bit to an accepted word. Can any one-bit extension still end in 01? Try extending by two bits.
console.log(['01', '010', '011', '0101', '1x01'].map(endsIn01))
~~~

The function stores one state while traversing the characters. The input length controls the number of transitions, while the number of possible remembered situations stays fixed. A stream implementation could call the same transition rule one symbol at a time without retaining earlier input.

## Trace a match that disappears

Read 001101 from left to right. State names describe the entire prefix processed so far. After each symbol, ask what would happen if the input stopped at that moment.

| Prefix | Previous state | New symbol | New state | Accept now? |
| --- | --- | --- | --- | --- |
| 0 | Start | 0 | Zero | No |
| 00 | Zero | 0 | Zero | No |
| 001 | Zero | 1 | Match | Yes |
| 0011 | Match | 1 | Start | No |
| 00110 | Start | 0 | Zero | No |
| 001101 | Zero | 1 | Match | Yes |

The first match at length three disappears when another one arrives. A recognizer for “contains 01 anywhere” would instead keep Match forever once reached. The short input 011 distinguishes the two specifications and is a useful regression case whenever the transition table changes.

## Two states that seem interchangeable

A student notices that both Start and Zero reject an empty continuation.

1. Since both are currently rejecting, they can always be merged into one state.
2. The resulting state can use Start’s transition on a one.
3. The input 01 will still be accepted.

### Feedback

1. **First error.** To merge two states, every possible continuation must give the same decision. Appending one symbol 1 distinguishes Zero from Start.
2. Start followed by 1 rejects, while Zero followed by 1 accepts. Reusing the first rule loses a necessary distinction.
3. Reading zero would leave the merged state and reading one would return there. The changed machine would reject a required example.

## Justify the smallest possible machine

Show that any deterministic recognizer for binary strings ending in 01 needs at least three states. Use the histories consisting of the empty string, 0 and 01. Then design a modification for strings containing 01 anywhere and explain how to test the difference on two inputs that both contain a match.

### Hint

For each pair of histories, find a single continuation that makes one resulting string accepted and the other rejected. The continuation can be empty.

### Solution

The empty continuation distinguishes 01 from both the empty history and 0. Appending 1 distinguishes the empty history from 0 because the resulting strings are 1 and 01. Two histories that lead to the same deterministic state must react identically to every continuation. These three pairwise distinguishable histories therefore require three states. The earlier construction attains the bound.

For the “contains” version let both outgoing transitions of Match lead back to Match. Try 010 and 011. Both have an early match and end with a different suffix, so the new machine accepts both and the original rejects both.
