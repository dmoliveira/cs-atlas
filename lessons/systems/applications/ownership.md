# Who releases a record buffer after decoding fails?

A reader opens a file, allocates a buffer, decodes a record and returns the result. Each successful acquisition creates a responsibility. Opening a file obliges the reader to close it. Allocating a temporary buffer obliges it to release the buffer after the last use.

Sketch the paths through the operation. If opening fails, no handle exists. If opening succeeds but allocation fails, the file must close. If decoding fails after both acquisitions, release the buffer and then close the file. The same release order applies on success.

~~~text
Failure point       Acquired            Release order
open                none                none
allocate            file                file
decode              file, buffer        buffer, file
success             file, buffer        buffer, file
~~~

Releasing in reverse acquisition order matters when a later resource depends on an earlier one. A buffered writer might need the file handle to flush pending data during cleanup. Closing the file first could make that final operation fail.

A cleanup routine must also distinguish an owned resource from a borrowed one. If the caller supplies an open file and expects to keep using it, the decoder is borrowing the handle. The caller remains responsible for closing it.

### Predict

Ten jobs each attempt to open one file and then allocate one buffer. Two opens fail, three allocations fail after opening, and two remaining jobs fail during decoding. With correct cleanup, enter the total numbers of file closes and buffer releases.

### Hint

Count successful acquisitions. A later failure does not cancel the obligation to release an earlier resource.

### Answer

**8, 5**. Eight jobs open a file. Five of those also acquire a buffer. All eight handles close and all five acquired buffers are released.

## Transfer ownership at a precise boundary

Suppose a successful decoder returns the raw buffer to its caller. The earlier cleanup policy would release the buffer just before the caller receives it. That makes the returned reference unusable in a system with explicit deallocation.

Define the transfer at the moment the result is handed off. If decoding fails, ownership stays with the decoder and cleanup releases the buffer. On success, the caller becomes responsible for the buffer. The file still closes in both cases.

The order of operations should make that boundary visible. First acquire resources. Next fill and validate the result. Then transfer ownership. A failure before transfer leaves responsibility with the original owner. A failure after transfer belongs to the new owner.

In a language with automatic memory management, dropping the last reference to ordinary data can make it eligible for reclamation. Files and other external handles still benefit from explicit, timely cleanup. A simulation with release events lets you verify the intended lifetimes without opening real files.

### Predict

A caller supplies its own open file. The reader acquires a buffer and successfully transfers it to the caller. How many of these two resources should the reader itself release on this path?

### Hint

Determine who owns each resource after the successful return.

### Answer

**0**. The file belongs to the caller throughout. The buffer becomes the caller’s responsibility at transfer. The reader owns neither resource when it returns.

## Compute the cleanup plan from acquired resources

Implement `cleanup(resources, transferred)`. The first array lists distinct resource names in acquisition order. The second lists acquired resources whose ownership has already been transferred. Return the names still owed by the reader in reverse acquisition order.

### Starter

~~~js
function cleanup(resources, transferred) {
  return resources.slice().reverse()
}
~~~

### Test cases

~~~json
[
  [[[],[]],[]],
  [[["file"],[]],["file"]],
  [[["file","buffer"],[]],["buffer","file"]],
  [[["file","buffer"],["buffer"]],["file"]],
  [[["file","buffer","index"],["buffer"]],["index","file"]]
]
~~~

### Hint

Ignore transferred resources without altering the relative order of those remaining.

### Solution

~~~js
function cleanup(resources, transferred) {
  const givenAway = new Set(transferred)
  const actions = []
  for (let i = resources.length - 1; i >= 0; i--) {
    if (!givenAway.has(resources[i])) actions.push(resources[i])
  }
  return actions
}
~~~

Only resources that were actually acquired can appear in the output. Reversing the traversal gives the required order, and the membership check excludes every successful handoff.

Use the plan as an expected trace for your project. Inject an error after each acquisition and compare the observed releases with the expected names. This exercise assumes each release succeeds. A production reader also needs a policy for reporting a cleanup failure while attempting the remaining releases.

## Determine who must close a resource after a handoff

A binary reader opens a file, allocates a buffer and creates an index. It may transfer responsibility for the buffer and index to a consumer. The file stays with the reader.

At every point the reader owes cleanup for the resources it acquired and still owns. Transfer removes an item from that set, even if the reader retains a reference for logging.

The trials hold the acquisition order fixed. The first represents a failure before any handoff. The other three vary which resources reached the consumer before the function returned.

For each trial write a cleanup list in reverse acquisition order. Cross out transferred items. The consumer must eventually handle those crossed-out resources under its own lifetime rules.

### Inputs

~~~json
[
  ["No transfer",[["file","buffer","index"],[]]],
  ["Index transferred",[["file","buffer","index"],["index"]]],
  ["Buffer transferred",[["file","buffer","index"],["buffer"]]],
  ["Both transferred",[["file","buffer","index"],["buffer","index"]]]
]
~~~

### Predict

How many releases does the reader perform in total across the four separate runs?

### Hint

Count the names in each returned list and sum the four counts.

### Answer

**8**. The four runs require three, two, two and one releases. Transferred resources are absent from the reader’s cleanup lists.

### Observations

~~~json
[
  [["index","buffer","file"],"The reader still owns all three resources."],
  [["buffer","file"],"The reader skips the index and releases the remaining items in reverse order."],
  [["index","file"],"The remaining index is released before the file."],
  [["file"],"Only the file remains the reader’s responsibility."]
]
~~~

### Transfer

The consumer agrees to accept a buffer only after validating the index. The validation fails before the transfer completes. Which resources should the reader release, and when should it record a successful transfer?

### Worked solution

The reader still owns the index, buffer and file, so it releases them in that order. Update ownership only when the consumer accepts responsibility. If the reader marks the buffer transferred before validation, both sides may believe the other owns it and the buffer may leak.
