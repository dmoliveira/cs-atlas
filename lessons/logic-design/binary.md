# How can five lamps display a room number?

A maker space has a strip of five lamps outside the workshop. Each lamp can be off or on. You want to show the number of the room that should collect the next print job. How could someone learn to read the display without carrying a chart of every possible pattern? What happens if the building adds room 32?

## Derive the weights from the patterns

Start on the right with one lamp. Write 0 for off and 1 for on. The lamp distinguishes two values, zero and one. Add a lamp immediately to its left. The original two patterns are still available when the new lamp is off. When it is on we want two new, consecutive values. Give the new lamp weight 2. The four displays now read 00, 01, 10 and 11, worth zero through three.

Each additional lamp duplicates the entire collection of earlier patterns. If the old collection covered 0 through 7, give the new lamp weight 8. Its lit patterns will cover 8 through 15 with no gaps or overlaps. Repeating that argument explains why each weight doubles. The rightmost position has weight 2⁰ = 1.

~~~text
Weight     16   8   4   2   1
Lamps       1   0   1   1   0
Value      16 + 0 + 4 + 2 + 0 = 22
~~~

The spaces in the diagram only align the columns. In written binary the same pattern is 10110. A leading zero preserves the value. A zero added on the right shifts every old contribution to twice its previous weight.

## Encode a number by keeping a remainder

To display 19, ask whether you can afford the largest weight, 16. You can, so switch it on and subtract 16. With 3 left, skip 8 and 4, then take 2 and 1. The result is 10011. At each position the unspent remainder is smaller than the next higher weight. If you skip a weight you could have used, all smaller weights together fall short of replacing it.

There are 2⁵ = 32 patterns. The unsigned range starts at zero and ends at 31. Number 32 would require a sixth position in this encoding. A different agreement could assign 00000 to room 32 if room zero never existed. That convention would have to be known to every reader and would use up the pattern that might otherwise mean “no job”.

This distinction between a pattern and its meaning will return when you store negative numbers, text and color channels. Count the messages you have to distinguish before choosing a representation.

## Read a display as it arrives over a wire

The lamps are sent one bit at a time, most significant first. You receive 11001. Keep the value of the prefix seen so far. Appending each new digit doubles the old value and adds that digit. Start at zero.

| New bit | Old value | Arithmetic | New value |
| --- | --- | --- | --- |
| 1 | 0 | 2 × 0 + 1 | 1 |
| 1 | 1 | 2 × 1 + 1 | 3 |
| 0 | 3 | 2 × 3 + 0 | 6 |
| 0 | 6 | 2 × 6 + 0 | 12 |
| 1 | 12 | 2 × 12 + 1 | 25 |

Check by reading the lit weights, 16 + 8 + 1. The method works without knowing how many digits are coming, provided the accumulator is wide enough. Feeding the digits in the other direction gives 10011, worth 19. Both ends of the connection must agree which bit arrives first.

## Will this counter fit?

A team is choosing the size of a counter that has to display every integer from 0 through 64, inclusive.

1. Six bits give 2⁶ = 64 distinct patterns.
2. One pattern, 000000, is reserved for the reading zero.
3. Since the largest required reading equals the pattern count, six bits cover the entire range.

### Feedback

1. Each bit doubles the number of possibilities, so the count is correct.
2. Zero is a required reading, so we have 63 other patterns left.
3. **First error.** There are 64 positive readings in addition to zero. The pattern 111111 means 63. The next integer requires 1000000, so even a reader that stops at 64 needs seven bits.

## Design a compact workshop message

A new panel must identify one of 12 machines and one of five conditions. Find a width for each field if the two must be read independently. Then fit the pair into six bits by numbering complete messages. Use machine indices 0 through 11 and condition indices 0 through 4. Encode machine 9 with condition 3, decode your answer and identify every unused message number.

### Hint

Think of a rectangular table with five entries per row. How many entries come before the row numbered 9?

### Solution

The separate fields require four bits and three bits, seven in total. A single index can cover the 60 valid pairs in six bits. Use 5 × machine + condition. The example gives 45 + 3 = 48, written 110000. Dividing 48 by five gives quotient 9 and remainder 3, recovering the inputs. Every number from 0 to 59 has one such pair. Reject 60 through 63.

The compact layout saves one bit per message. It requires a conversion to recover either part, while separate fields can be read by looking at fixed positions. The best choice depends on whether space or easy access matters more.
