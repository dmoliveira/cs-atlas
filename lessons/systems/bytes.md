# Why does a three-letter label miss a four-byte limit?

A portable label printer receives names in a small record format. The first field stores the number of payload bytes. A new label contains the three letters A, é and 水. A program writes 3 into the length field. The printer reads only part of the name, then mistakes the remaining bytes for the next record. How should the program measure text?

## Choose the unit your consumer actually reads

A byte contains eight bits and can represent 256 different patterns. A **code point** is a number assigned within the Unicode codespace. An encoding such as UTF-8 gives rules for representing Unicode scalar values as sequences of bytes. A person reading the label may perceive a group of several code points as a single written character.

In UTF-8, the plain Latin A occupies one byte, the precomposed é two bytes and 水 three. Here are their hexadecimal byte values. Each pair of hexadecimal digits represents one byte.

~~~text
A       U+0041     41
é       U+00E9     C3 A9
水      U+6C34     E6 B0 B4
~~~

The label needs six bytes. A four-byte limit could hold the first two complete letters with one byte left over. That last byte is insufficient to begin and finish 水. Sending the first four bytes would cut a sequence in the middle. The format needs a policy for rejecting or shortening long names at an appropriate boundary.

JavaScript strings add another useful distinction. Their length counts UTF-16 code units. Many familiar characters use one such unit while some use two. A numeric length on a string is meaningful only after you identify the unit it counts.

## Predict the byte count and check the representation

A UTF-8 leading byte indicates the sequence length. A leading zero bit gives a single byte. Prefixes 110, 1110 and 11110 introduce sequences of two, three and four bytes respectively. Each continuation byte begins with 10. This structure explains how a reader can assemble a complete encoded value across several reads.

~~~js
const label = 'Aé水'
const payload = new TextEncoder().encode(label)
const bytesNeeded = payload.byteLength
const roundTrip = new TextDecoder('utf-8', { fatal: true }).decode(payload)
~~~

The encoder produces six bytes and decoding them recovers the original string. Requesting strict decoding makes an incomplete sequence a visible failure. Use a standard decoder for validation because correct UTF-8 imposes additional constraints beyond these prefixes.

Two labels that look alike can also have different representations. The sequence e followed by a combining acute accent uses two code points and three UTF-8 bytes. Precomposed é uses one code point and two bytes. Decide whether a common normalization form belongs in the format before measuring and storing the final payload.

## Parse two records without losing the boundary

The stream contains one unsigned length byte followed by exactly that many UTF-8 payload bytes per record. The bytes in hexadecimal are 03 41 C3 A9 03 E6 B0 B4. Start at offset zero. Predict which byte will be the second length.

| Offset | Bytes used | Interpretation | Next offset |
| --- | --- | --- | --- |
| 0 | 03 | First length is 3 | 1 |
| 1 | 41 | A, one byte used | 2 |
| 2 | C3 A9 | é, two more bytes | 4 |
| 4 | 03 | Second length is 3 | 5 |
| 5 | E6 B0 B4 | 水, three bytes | 8 |

The first payload contains two visible letters and the second contains one. They occupy equal storage. Check the end position by adding two header bytes and six payload bytes. No terminating zero is included in this format. A different format might define one and would need to say whether it counts toward the length.

## A familiar-looking substring

A developer wants to fit “ééé” into four UTF-8 bytes.

1. The three precomposed letters each have a distinct position in the string.
2. Taking up to four JavaScript string units guarantees that the result fits four UTF-8 bytes.
3. The full string can therefore be sent unchanged.

### Feedback

1. Each of these particular letters occupies one UTF-16 code unit. Repeated letters still occupy separate positions.
2. **First error.** A string unit is a different measure from an encoded byte. Each of these letters takes two UTF-8 bytes.
3. All three require six bytes. A valid prefix of two letters fits four. Measure the encoded prefix before committing to the record.

## Fit a label without splitting an encoded value

A payload can use seven bytes. Its proposed text is Aé水Bé. Find the longest prefix ending at a complete code point that fits. Give a general algorithm for valid input that also works with four-byte values. Explain why an application concerned with visible symbols may need a stronger rule.

### Hint

Keep a running total of the encoded lengths of complete units. The first unit that would exceed the budget ends the search for a prefix.

### Solution

The cumulative byte totals are 1, 3, 6, 7 and 9. The longest legal prefix is Aé水B. Iterate over Unicode scalar values, measure the UTF-8 encoding of each and stop before appending one that would exceed the remaining space. Every length is positive, so no longer prefix could fit once this happens.

A code point boundary can fall between a letter and its combining accent or inside a longer visible symbol. For a display label, segment the text into user-perceived units such as grapheme clusters first, then apply the same byte budget to complete clusters. If no cluster fits, report the constraint or supply an explicit fallback.
