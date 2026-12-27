# How much data belongs to an unfinished record?

A stream brings the bytes of a file in chunks of arbitrary length. The first record has a two-byte little-endian length and a three-byte payload. The second has a two-byte length and a one-byte payload. The full sequence is [3, 0, 65, 66, 67, 1, 0, 68].

The first read supplies [3]. No complete length exists, so the reader stores one byte. The second supplies [0, 65, 66]. The reader can now parse the length three. It has two payload bytes and must wait for one more.

The final read supplies [67, 1, 0, 68]. The first byte completes the first payload, and the next three form a complete second record. A correct reader emits both in this call.

~~~text
Read    Arriving bytes     Completed records     Left over
  1     3                           0                 1
  2     0 65 66                     0                 4
  3     67 1 0 68                   2                 0
~~~

This design keeps the entire incomplete record, including its header. The alternative is to keep just the partial payload and store the expected length separately. Either design works if the reader can resume unambiguously.

The important invariant is that the concatenation of all emitted records and the remaining bytes reproduces the entire input so far. Dropping a header, reusing a byte twice or ignoring a second complete record breaks that accounting.

### Predict

A read ends after [2, 0, 65, 66, 4, 0, 67]. Enter the number of complete records and the number of retained bytes, including any incomplete header or payload.

### Hint

The first record occupies four bytes. Decide whether the remaining three bytes can complete the next one.

### Answer

**1, 3**. The first payload is complete. The next header announces four bytes and only one is available. Its two-byte header and the partial payload remain.

## Distinguish waiting from truncation

An incomplete record need not indicate a damaged stream. While more data may arrive, the reader should keep the partial bytes. At a confirmed end of input, an incomplete header or payload is a truncation error.

Consider an empty read midway through a nonblocking operation. It may mean the source has nothing ready just now. An interface with an explicit end flag allows the caller to distinguish that situation from the final read. Do not infer a clean end solely from the size of the latest chunk.

Very large declared lengths create another design question. An application that accepts at most 4096 payload bytes should reject a larger header immediately. Waiting for that many bytes would consume resources and postpone a useful diagnosis.

A reader that repeatedly copies the entire partial record on every arrival can do quadratic work when a long record arrives one byte at a time. A cursor into a reusable buffer, or a list of chunks combined once, can avoid that cost.

### Predict

The reader has one retained byte. The source now reports a definite end of input. Can the reader finish successfully under this record format?

### Hint

Every record begins with two bytes. A clean end must coincide with a complete record boundary.

### Answer

**no**. One remaining byte cannot form a header. The reader must report truncation at the start of that incomplete record.

## Drain every complete record from a sequence of chunks

Write `readChunks(chunks)` for arrays of bytes arriving in order. Return [completed payload lengths, retained bytes] after consuming the chunks. The return value includes any incomplete header. The exercise does not assume end of input.

### Starter

~~~js
function readChunks(chunks) {
  let pending = []
  const lengths = []
  for (const chunk of chunks) {
    pending.push(...chunk)
    if (pending.length < 2) continue
    const length = pending[0] + 256 * pending[1]
    if (pending.length >= length + 2) {
      lengths.push(length)
      pending = pending.slice(length + 2)
    }
  }
  return [lengths, pending]
}
~~~

### Test cases

~~~json
[
  [[[[3],[0,65,66],[67,1,0,68]]],[[3,1],[]]],
  [[[[0,0,1,0,65]]],[[0,1],[]]],
  [[[[2,0,65],[66,4,0,67]]],[[2],[4,0,67]]],
  [[[[3]]],[[],[3]]],
  [[[]],[[],[]]]
]
~~~

### Hint

A single arrival can complete several records. Repeat the header and payload checks until there is too little data for the next record.

### Solution

~~~js
function readChunks(chunks) {
  let pending = []
  const lengths = []
  for (const chunk of chunks) {
    pending.push(...chunk)
    while (pending.length >= 2) {
      const size = pending[0] + 256 * pending[1]
      if (pending.length < size + 2) break
      lengths.push(size)
      pending = pending.slice(size + 2)
    }
  }
  return [lengths, pending]
}
~~~

Every successful iteration removes at least two bytes. Incomplete input exits the inner loop with its bytes intact. The simple array copies are suitable for the small examples here.

Try splitting the eight-byte sample at each of its seven internal boundaries. Every split should yield the same two lengths and no retained bytes. This checks the parser against a change in transport behavior that should be invisible to the record consumer.

## Change packet boundaries without changing the file

A six-byte stream contains a one-byte record followed by the header of a two-byte record and just one payload byte. The visible bytes are [1, 0, 65, 2, 0, 66]. More data may arrive later.

The reader should emit the first payload length and retain the entire incomplete second record. The record boundary is determined by the length header. A transport chunk boundary can occur anywhere.

Replay the identical stream as one chunk, as two chunks separated at a record boundary, as a header split across reads and as six one-byte chunks.

The final result gives the list of completed lengths and the exact pending bytes. Both parts should agree across all four runs. This property is a powerful way to test a streaming decoder.

### Inputs

~~~json
[
  ["Single chunk",[[[1,0,65,2,0,66]]]],
  ["At a boundary",[[[1,0,65],[2,0,66]]]],
  ["Split the header",[[[1],[0,65,2],[0,66]]]],
  ["Byte by byte",[[[1],[0],[65],[2],[0],[66]]]]
]
~~~

### Predict

How many pending bytes remain after the last run?

### Hint

Count both bytes of the incomplete record’s header and the payload byte already received.

### Answer

**3**. The retained sequence is [2, 0, 66]. The second payload is only half present, so its length cannot yet be emitted as complete.

### Observations

~~~json
[
  [[[1],[2,0,66]],"The first record is complete. The second lacks one payload byte."],
  [[[1],[2,0,66]],"The first chunk is a full record. The second remains pending."],
  [[[1],[2,0,66]],"The decoder must retain a single header byte across both cuts."],
  [[[1],[2,0,66]],"Six small deliveries reconstruct the same two record prefixes."]
]
~~~

### Transfer

A final chunk supplies [67, 0, 0]. What should the complete lengths and eventual pending bytes be? Account for every byte in the original stream and the new chunk.

### Worked solution

The first new byte completes the two-byte payload. The remaining two zeros encode an empty record. The completed lengths are [1, 2, 0] and the pending array is empty. Three headers occupy six bytes and the payloads total three, matching the nine bytes received.
