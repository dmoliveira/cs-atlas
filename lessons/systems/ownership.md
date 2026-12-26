# Who closes a file when the header is wrong?

A data importer opens one file per student project. Valid files are processed and closed. An invalid header returns early with a useful message. After a long batch containing many invalid files, the importer runs out of available handles. Which branch should have been responsible for releasing the file? How can the design make future early returns safe as well?

## Write an ownership contract at acquisition

A file handle represents access to an external resource managed beyond the local variable holding it. When an open operation succeeds, assign one component the **responsibility for cleanup**. That owner must release the handle when its work is done or explicitly transfer the responsibility to someone else. A helper that only uses the handle temporarily is a borrower.

Draw the acquisition as a doorway. Before it, no handle exists. If opening fails, the importer has nothing to close. After a successful open, list every path to the exit. Include normal completion, rejected input, exceptions thrown by a parser and any return that hands the resource to another caller.

A local variable leaving scope says little about the moment the operating system should release the resource. Even when ordinary memory is eventually reclaimed automatically, a process can accumulate enough unclosed handles to prevent new work. Prefer a cleanup operation with a specified time and owner.

## Place the release around the entire use

This example uses an asynchronous open function supplied by the caller. The returned file provides asynchronous header, data and close operations. Assume the caller wants the complete data and the file is unnecessary after reading.

~~~js
async function importOne(open, path) {
  const file = await open(path)
  try {
    const header = await file.header()
    if (header !== 'ATLAS') return { ok: false }
    const data = await file.read()
    return { ok: true, data }
  } finally {
    await file.close()
  }
}
~~~

If the header is wrong, the return value is prepared and the finally block runs before the function settles. If reading throws, the cleanup still runs before the failure travels to the caller. Placing acquisition before the try ensures that a failed open never reaches cleanup with an uninitialized handle.

The wait for the read matters. Returning an unfinished operation from inside try could allow cleanup to begin while that operation still needs the file. Also decide how cleanup failures should be reported. A thrown close error can replace an earlier failure in this example. A production importer may need to retain both causes for diagnosis.

## Audit four paths through the importer

Assume each successful open creates a fresh handle and each close succeeds. Start with zero live handles. The first three rows each describe one file. The fourth describes a path that never acquires a file.

| Outcome | Open succeeds | Data read attempted | Close calls | Live afterward |
| --- | --- | --- | --- | --- |
| Good file | Yes | Yes | 1 | 0 |
| Wrong header | Yes | No | 1 | 0 |
| Read fails | Yes | Yes | 1 | 0 |
| Open fails | No | No | 0 | 0 |

Over the batch there are four attempts, three acquisitions and three releases. Check the counters per handle as well as in aggregate. Accidentally closing one handle twice and leaking another could still make the totals equal. A fake file object that records its own calls is a useful test instrument.

## The helpful borrower

A function called preview borrows an already open file, reads a title and returns it. The caller plans to read the rest of the file after preview returns.

1. Because preview can use the handle, it automatically owns the final close.
2. Add a finally block inside preview that always closes the handle.
3. The original caller will then read the body and close the same handle again.

### Feedback

1. **First error.** Permission to read does not imply responsibility for release. The contract says the caller retains ownership and needs the handle afterward.
2. A finally block reliably implements the wrong contract here. Cleanup belongs around the caller’s complete use of the file.
3. The body read would use an already closed resource, and another close may fail. Give the two components explicit owner and borrower roles.

## Open a source and a destination safely

A converter must open a source, open a destination, then await a transfer that borrows both. Either open can fail. The transfer or either close can also fail. Sketch code that attempts exactly one close for each successful open, in reverse order. Explain why placing both opens before a single try block loses a path.

### Hint

After opening the source, treat the entire destination operation, including its acquisition and cleanup, as work inside the source’s protected region.

### Solution

~~~js
async function convert(openSource, openDest, transfer) {
  const source = await openSource()
  try {
    const dest = await openDest()
    try {
      return await transfer(source, dest)
    } finally {
      await dest.close()
    }
  } finally {
    await source.close()
  }
}
~~~

If the destination open fails, the outer finally still attempts the source close. If transfer fails, the destination closes first and the source follows. Even a failure during destination cleanup exits through the outer finally. Two unprotected opens would leave the first handle live when the second failed. This design guarantees cleanup attempts under ordinary control flow. It cannot guarantee that an external resource successfully closes or that multiple failure causes are preserved.
