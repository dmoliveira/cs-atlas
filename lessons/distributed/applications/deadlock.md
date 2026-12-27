# Find the worker that can release a busy device

A queue has two scanners and one printer. A holds a scanner and waits for the printer. B holds the printer and waits for a scanner. C holds the other scanner and needs nothing else.

A graph drawn with resource names contains a cycle between scanner and printer. To decide whether the workers can finish, track each available unit. Assume workers release all devices on completion, and the pending requests describe everything they still need.

~~~text
Worker   Holding (scanner, printer)   Still needs
  A                1, 0                  0, 1
  B                0, 1                  1, 0
  C                1, 0                  0, 0
~~~

Initially the available vector is (0, 0). C can finish immediately and return one scanner. The vector becomes (1, 0). B can use that scanner, complete and release both devices. The available vector becomes (1, 1).

A can now obtain the printer and release everything, leaving (2, 1). The execution order C, B, A is a witness that completion is possible. A scheduler that never lets C run might still delay everyone indefinitely.

To simulate completion, add only what the worker already held to the available vector. Any newly granted resources are borrowed from that vector and returned, so their net effect is zero.

### Predict

After C and B complete but before A receives the printer, how many scanners and printers are free? Enter scanners first.

### Hint

C returns one scanner. B returns the printer and also gives back the scanner it borrowed.

### Answer

**1, 1**. A still holds one scanner. All other units are free.

## Identify the workers that remain blocked

Change C’s pending request to one printer. Now A and C both require the printer held by B. B still needs one of the two scanners. No worker can complete from (0, 0).

Add a fourth worker D holding no devices and requiring a printer. D also cannot finish. Yet removing D from the system would free no resource. It is blocked by the deadlock among the first three workers.

A simple detection procedure repeatedly completes any worker whose remaining demand fits. At each success the available vector can only grow. Stop when a full scan finds no new completion. The remaining workers are stuck under the assumptions of this model.

This procedure identifies a blocked set. To investigate recovery, inspect which members actually hold resources that others need. The worker with the longest wait might be an innocent recipient of the blockage.

### Predict

In the changed system suppose one additional scanner becomes available. How many of A, B, C and D can ultimately finish?

### Hint

B can now finish and release the printer. The other three can use that printer in sequence.

### Answer

**4**. B releases the printer first. A, C and D can then finish in any order because each returns the printer when done.

## Detect blocked workers with multiple resource types

Implement `blocked(free, workers)`. The array free gives available counts by resource type. Each worker entry is [held, needed], using arrays of the same length. All counts are nonnegative integers. Return the zero-based indices of workers unable to finish, in input order, assuming a successful worker returns all devices.

### Starter

~~~js
function blocked(free, workers) {
  return workers.map((worker, i) => i)
}
~~~

### Test cases

~~~json
[
  [[[0,0],[[[1,0],[0,1]],[[0,1],[1,0]],[[1,0],[0,0]]]],[]],
  [[[0,0],[[[1,0],[0,1]],[[0,1],[1,0]],[[1,0],[0,1]]]],[0,1,2]],
  [[[0],[[[1],[1]],[[1],[0]],[[0],[2]]]],[]],
  [[[0,0],[[[1,0],[0,1]],[[0,1],[1,0]],[[0,0],[0,1]]]],[0,1,2]],
  [[[1],[[[0],[2]],[[0],[1]]]],[0]],
  [[[2,3],[]],[]]
]
~~~

### Hint

Repeat the scan while at least one worker completes. A worker that failed earlier may fit after another releases its holdings.

### Solution

~~~js
function blocked(free, workers) {
  const available = free.slice()
  const pending = new Set(workers.keys())
  let progress = true
  while (progress) {
    progress = false
    for (const i of pending) {
      const [held, needed] = workers[i]
      if (needed.every((amount, j) => amount <= available[j])) {
        for (let j = 0; j < held.length; j++) {
          available[j] += held[j]
        }
        pending.delete(i)
        progress = true
      }
    }
  }
  return [...pending]
}
~~~

The set starts in index order and only loses members. Each successful pass removes at least one worker, so the algorithm terminates. With w workers and r resource types, at most w + 1 passes scan at most w demands of length r.

For your queue simulator, record the indices as they leave the set. That trace explains why a wait that looked permanent can clear when an earlier worker finally receives a device.
