# Which gate would make the warning lamp lie?

Two workstations can request the same printer. A green lamp means exactly one station has requested it. A yellow lamp means both have asked and a choice is needed. If neither station asks, both lamps should stay dark. The word “or” appears in the design notes. How would you tell the builder precisely which circuit to use?

## Translate the words into testable cases

Call the request bits A and B. A 1 means that a request is present. A **Boolean function** assigns an output bit to each possible pattern of input bits. Two inputs give four patterns, so a table with four rows can specify either lamp completely. Decide the expected outputs from the story before considering the gates you have in the parts box.

~~~text
A B    green    yellow
0 0      0         0
0 1      1         0
1 0      1         0
1 1      0         1
~~~

Yellow is AND. Green is exclusive OR, often written XOR. Ordinary inclusive OR also produces 1 on the last row. One informative test is to hold both request buttons together. Testing only the usual case of a single request cannot distinguish the two designs.

What if the box contains only AND, OR and NOT? Each green row gives a separate condition. For 01, require NOT A together with B. For 10, require A together with NOT B. Combine the two with OR. This construction can implement any finite truth table by describing each row that should produce 1 and joining the descriptions.

## Reuse an intermediate signal

There is a second way to read the green requirement. At least one request must be present and the two requests must not both be present. The yellow lamp already computes the second test before its negation. Reuse that signal.

~~~js
function printerLamps(a, b) {
  const yellow = a && b
  const green = (a || b) && !yellow
  return { green, yellow }
}
~~~

~~~try
// Which single input change switches a green light to yellow? Complete the four input combinations.
console.log(printerLamps(true, false))
console.log(printerLamps(true, true))
~~~

Try the function with the four pairs of Boolean values `false` and `true`. Holding B false makes green copy A. Holding B true makes green invert A. Those two experiments cover every row.

Two circuits are logically equivalent if every allowed input pattern produces the same output. Sharing a signal may save a gate, yet the longest route through several gates may take longer to settle. A truth table describes settled values. It cannot by itself promise that a changing input will never produce a momentary flash. We will use clocked storage to decide when a value is sampled.

## Check a rule for quiet hours

A sounder should stay quiet when neither a call C nor a reminder R is pending. One builder uses NOT (C OR R). Another uses (NOT C) AND (NOT R). Predict whether the final two columns ever disagree.

| C and R | C OR R | Invert the OR | AND of inverted inputs |
| --- | --- | --- | --- |
| 0 and 0 | 0 | 1 | 1 |
| 0 and 1 | 1 | 0 | 0 |
| 1 and 0 | 1 | 0 | 0 |
| 1 and 1 | 1 | 0 | 0 |

The columns agree in every row. This is one of De Morgan’s laws. Moving the negation inside switches OR to AND and inverts both inputs. To see why, say the condition aloud. For “at least one pending” to be false, each individual item must be absent. The companion law turns NOT (A AND B) into (NOT A) OR (NOT B).

## The missing test on the bench

A student compares an OR chip and an XOR chip.

1. They agree when both inputs are low.
2. They agree when exactly one input is high.
3. The circuits are equivalent because changing either input separately has been tested.

### Feedback

1. Both gates give zero on 00. This checks one row of four.
2. Both gates give one on 01 and on 10. Three rows have now been covered.
3. **First error.** Equivalence concerns entire input patterns. On 11, OR produces one while XOR produces zero. Varying one input at a time from 00 never reaches that row.

## Build a majority detector

A student panel has three switches A, B and C. A decision passes when at least two switches are on. Design a circuit using only two-input AND and OR gates. Show that the pattern with all three on works. Then find a design using at most four gates and explain why it gives the same answer for all eight patterns.

### Hint

Consider separately what is required of A and B when C is zero and when C is one.

### Solution

The direct expression is (A AND B) OR (A AND C) OR (B AND C). Any pair is sufficient. With three high inputs all three pair terms are true, so the final output stays high. This takes three AND gates and two OR gates.

Factor the two terms involving C. Compute P = A AND B, Q = A OR B, T = C AND Q, then P OR T. When C is low, P requires both other votes. When C is high, Q requires at least one other vote, and P already implies Q. These cases cover the eight possible inputs. The four-gate design reuses a decision about the first two votes.
