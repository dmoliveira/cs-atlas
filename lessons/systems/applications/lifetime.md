# Does a saved record survive buffer reuse?

A file reader fills a four-byte scratch buffer. It hands a two-byte view of that buffer to the caller and moves on to the next record. The caller saves both records for later. When it prints them, the first record seems to have changed.

The buffer is an object with storage. A view is a description of a range within that storage. Creating the view does not copy the bytes. Its lifetime can extend beyond the function that created it, because the caller still holds a reference.

~~~js
const scratch = new Uint8Array([65, 66, 0, 0])
const view = scratch.subarray(0, 2)
const copy = scratch.slice(0, 2)
scratch.set([67, 68], 0)
~~~

The view now reads [67, 68]. The copy still reads [65, 66]. Both variables remain in scope, yet their contents differ because they refer to different storage.

This bug can be hard to spot if the reader prints each record immediately. A print before the next read sees the original data. A delayed consumer sees whatever occupies that area later. Test the lifetime of a returned value by retaining it across another read.

A fresh array avoids the alias. Returning a view can still be useful when the caller promises to consume the bytes before the next refill. State that promise in the function’s contract.

### Predict

A buffer starts as [1, 2, 3, 4]. A view covers indices 1 and 2. A copy is made from the view. The reader then writes 8 at index 2. Enter the last element of the view and the last element of the copy.

### Hint

The last element of the view still refers to buffer index two. The copy has separate storage.

### Answer

**8, 3**. The write is visible through the shared view. The copy retains the old value of three.

## Choose when to make a copy

Suppose each read fills a block of 4096 bytes and a record of interest contains just 12 bytes. A view saves the cost of copying twelve bytes. Retaining that view can keep the entire backing block alive.

If a caller saves one view from each of 100 distinct backing blocks, the retained storage is 409,600 bytes, ignoring object overhead. Copying twelve bytes from each block needs only 1200 bytes of payload storage once the original blocks can be released.

If all the views refer to the same reusable scratch block, they do not retain 100 blocks. They instead risk all observing the latest refill. The memory and correctness questions both depend on whether the reader allocates a new block or reuses one.

A practical rule is to borrow a view for immediate decoding. Copy the needed bytes when the consumer must retain them independently. A caller that converts the bytes into an independent string can store that string and release the view.

### Predict

An archive saves one 20-byte view from each of 30 distinct 1024-byte blocks. How many bytes of backing storage are retained? How many payload bytes would independent copies retain?

### Hint

Count one whole block per view in the first calculation and just the selected range in the second.

### Answer

**30720, 600**. The views retain 30 × 1024 bytes. The copies occupy 30 × 20 bytes of payload, assuming the original blocks are otherwise unreachable.

## Preserve records across a scratch-buffer refill

Implement `snapshots(records)`. Each row contains exactly two byte values. Reuse one two-byte typed array to receive the next record. Return an array of independent two-byte snapshots in read order.

### Starter

~~~js
function snapshots(records) {
  const scratch = new Uint8Array(2)
  const saved = []
  for (const record of records) {
    scratch.set(record)
    saved.push(scratch.subarray(0, 2))
  }
  return saved.map(row => Array.from(row))
}
~~~

### Test cases

~~~json
[
  [[[]],[]],
  [[[[1,2]]],[[1,2]]],
  [[[[65,66],[67,68]]],[[65,66],[67,68]]],
  [[[[0,255],[2,0],[0,255]]],[[0,255],[2,0],[0,255]]]
]
~~~

### Hint

Copy the bytes while the current record is still in the buffer. A later conversion to an array happens too late.

### Solution

~~~js
function snapshots(records) {
  const scratch = new Uint8Array(2)
  const saved = []
  for (const record of records) {
    scratch.set(record)
    saved.push(Array.from(scratch))
  }
  return saved
}
~~~

Each array is created while the correct bytes are present. The subsequent call to `set` only changes the scratch buffer. In a more general reader, copy just the live portion of the buffer rather than an unused suffix.

For the record project, hold two decoded results across a third read. Repeating the test with different payloads helps reveal shared storage that identical values would conceal.

## Detect aliasing by changing only the last record

A file reader reuses a two-byte scratch buffer. It must retain the first record for a report written after the file closes. A developer saves a reference to the scratch buffer on every iteration.

If all input records happen to contain the same bytes, a reference and a copy produce identical output. The test would give false confidence. Keep the first two records fixed and vary the final record to expose the difference.

The correct function creates an independent snapshot after every read. A faulty function that saves the same buffer three times would show the final contents at all three positions.

Compare the first two output rows across the four runs. They should survive even when the final input differs. A single earlier record changing in response to a later read is evidence of shared storage.

### Inputs

~~~json
[
  ["All equal",[[[4,9],[4,9],[4,9]]]],
  ["Change first byte",[[[4,9],[4,9],[7,9]]]],
  ["Change second byte",[[[4,9],[4,9],[4,1]]]],
  ["Change both bytes",[[[4,9],[4,9],[0,255]]]]
]
~~~

### Predict

How many inputs would expose the faulty implementation that keeps three references to one scratch buffer?

### Hint

Check whether the last record is different from the first two.

### Answer

**3**. In the last three runs an alias would replace earlier values with the last buffer contents. Equal values in the first run hide that error.

### Observations

~~~json
[
  [[[4,9],[4,9],[4,9]],"The repeated values alone cannot distinguish copies from aliases."],
  [[[4,9],[4,9],[7,9]],"The first two snapshots keep their original first byte."],
  [[[4,9],[4,9],[4,1]],"The earlier second bytes remain nine."],
  [[[4,9],[4,9],[0,255]],"Both positions of the final record differ from the saved prefix."]
]
~~~

### Transfer

For records [1, 2], [3, 4] and [5, 6], suppose the reader copies only the first record and stores views for the next two. What is the final report?

### Worked solution

The first snapshot remains [1, 2]. Both views share the scratch storage, so after the final read each contains [5, 6]. The report becomes [[1, 2], [5, 6], [5, 6]]. Inspecting all three positions is necessary to find the partial repair.
