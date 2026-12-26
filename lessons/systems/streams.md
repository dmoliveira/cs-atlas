# Why did a five-byte record arrive in three separate reads?

A sensor writes fixed-size readings to a stream. Every record contains a type byte followed by four data bytes. A receiver asks for ten bytes and gets two. The next read brings one more and the third brings eight. Nothing has been lost. How can the receiver deliver complete readings in order without ever mistaking a chunk boundary for a record boundary?

## Give the stream and the record format separate jobs

A **stream** presents an ordered sequence of bytes. A read returns a piece of that sequence according to the interface and the data currently available. A **record** is an application-level unit with a boundary defined by a format. Several writes can appear together in one read, and one write can be split across many reads. A robust parser works for any division of the same byte sequence.

For fixed width w, keep a pending suffix containing fewer than w bytes. When another chunk arrives, imagine concatenating that suffix and the new bytes. Emit as many complete groups of w bytes as possible from the front. Retain the remainder, preserving its original order. The number of emitted records is the whole quotient of the available length divided by w.

If the parser has consumed T bytes and emitted r records since it began, an invariant is T = rw + pending length. There is an order condition too. Concatenating the emitted records and pending suffix must reproduce the consumed input exactly. Checking only lengths could miss a duplicated or transposed byte.

## Implement a reader that owns its partial data

~~~js
function makeReader() {
  let pending = new Uint8Array(0)
  return {
    add(chunk) {
      const bytes = new Uint8Array(pending.length + chunk.length)
      bytes.set(pending)
      bytes.set(chunk, pending.length)
      const records = []
      let pos = 0
      while (pos + 5 <= bytes.length) {
        records.push(bytes.slice(pos, pos + 5))
        pos += 5
      }
      pending = bytes.slice(pos)
      return records
    },
    finish() {
      if (pending.length) throw new Error('Truncated record')
    },
  }
}
~~~

~~~try
// Move the last byte into a third chunk. When does the first complete record appear? Try ending one byte early.
const reader = makeReader()
console.log(reader.add(Uint8Array.of(1, 2)))
const records = reader.add(Uint8Array.of(3, 4, 5))
console.log(records.map(row => Array.from(row)))
reader.finish()
~~~

Use one reader per independent byte stream. The example copies input into a new buffer and returns separate slices, so reusing the original input buffer cannot change a stored partial record. This is straightforward to test. A high-throughput implementation could reduce copying by managing a reusable buffer and specifying when consumers must release their views.

An empty chunk here simply contributes no bytes. The caller explicitly invokes finish when the stream has ended. A nonempty suffix at that moment is a truncated record for this format. Waiting for more makes sense between reads, but the final signal changes which outcomes are possible.

## Reassemble a shuffled set of boundaries

The sender’s bytes in order are A through O. The receiver gets AB, C, DEFGHIJK and LMNO. Each letter represents one byte. Before revealing the next row, write the retained suffix immediately before the incoming chunk.

| New chunk | Available | Records emitted now | Pending |
| --- | --- | --- | --- |
| AB | AB | None | AB |
| C | ABC | None | ABC |
| DEFGHIJK | ABCDEFGHIJK | ABCDE and FGHIJ | K |
| LMNO | KLMNO | KLMNO | Empty |
| Finish | Empty | None | Valid end |

After the large third read, eleven bytes have arrived, ten have been emitted and one remains. The first record spans three reads and the third read supplies parts of three records. Repeat the trace with one byte per read. The delivery moments change but the records themselves must match.

## A length check in the wrong place

A programmer processes each chunk separately, using a five-byte format. The first two chunks have lengths seven and three.

1. Only records contained entirely inside one chunk can be real readings.
2. Decode the first five bytes, then throw away the last two bytes of the first chunk.
3. The three-byte chunk is short too, so only one record arrived.

### Feedback

1. **First error.** A read can stop at any byte boundary in this stream. Draw two five-byte records in a line and mark a cut after byte seven. The cut falls inside the second record.
2. Decoding the first record is fine. Discarding the two-byte prefix applies the earlier bad assumption. Buffer it instead.
3. Join the two retained bytes with the new three. Ten bytes have arrived in total and both records are complete. A leftover suffix at the end of the entire stream would be a different problem.

## Test every split of a small message

Create a ten-byte message containing the numbers 0 through 9. Write a test that splits it into two chunks at every possible position, including empty chunks, and checks the actual records. Then describe a test for a truncated final record. Why is a split exactly at position five a weak test on its own?

### Hint

Construct a fresh reader for each cut. Collect the outputs from both calls before comparing them with a known pair of records.

### Solution

~~~js
function testCuts(makeReader) {
  const input = Uint8Array.from({ length: 10 }, (_, i) => i)
  for (let cut = 0; cut <= input.length; cut++) {
    const r = makeReader()
    const out = [...r.add(input.slice(0, cut)), ...r.add(input.slice(cut))]
    r.finish()
    const result = out.map(row => Array.from(row))
    if (JSON.stringify(result) !== '[[0,1,2,3,4],[5,6,7,8,9]]') {
      throw new Error('Failed at cut ' + cut)
    }
  }
}
~~~

~~~try-with-first
// Run the first listing with the cut test. Change the loop that extracts records to use a strict inequality. Which boundary fails?
testCuts(makeReader)
console.log('All eleven cuts passed')
~~~

With only nine bytes the reader should emit the first record and report a truncated record at finish. A split at five never exercises retained data, so an implementation that throws away every partial suffix would pass that single test. The other cuts expose the missing state.
