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

## Choose which spare device can unblock a whole queue

A workshop has three device types, a scanner, a printer and a cutter. Worker zero holds a scanner and needs a printer. Worker one holds a printer and needs a cutter. Worker two holds a cutter and needs a scanner. A fourth worker holds nothing and needs two scanners at once.

Initially every device is held. Each of the first three workers waits for a device held by the next worker. The fourth worker is waiting for a combination that the current inventory cannot supply even after everybody else finishes.

The manager can borrow one device. Try each type in turn. A worker that can finish returns the unit it held, so a single additional device can trigger several completions.

Distinguish two reasons an index can appear in the result. Some workers are part of a circular wait. Others simply need more units of a resource than the workshop owns.

### Inputs

~~~json
[
  ["No spare devices",[[0,0,0],[[[1,0,0],[0,1,0]],[[0,1,0],[0,0,1]],[[0,0,1],[1,0,0]],[[0,0,0],[2,0,0]]]]],
  ["Borrow a cutter",[[0,0,1],[[[1,0,0],[0,1,0]],[[0,1,0],[0,0,1]],[[0,0,1],[1,0,0]],[[0,0,0],[2,0,0]]]]],
  ["Borrow a printer",[[0,1,0],[[[1,0,0],[0,1,0]],[[0,1,0],[0,0,1]],[[0,0,1],[1,0,0]],[[0,0,0],[2,0,0]]]]],
  ["Borrow a scanner",[[1,0,0],[[[1,0,0],[0,1,0]],[[0,1,0],[0,0,1]],[[0,0,1],[1,0,0]],[[0,0,0],[2,0,0]]]]]
]
~~~

### Predict

With a borrowed scanner, how many workers must finish before the fourth worker can obtain its two scanners?

### Hint

Find who holds the original scanner and trace the chain of releases that lets that worker finish.

### Answer

**3**. Worker two needs the spare scanner to free the cutter. Worker one can then free the printer. Only after worker zero finishes are both scanners available.

### Observations

~~~json
[
  [[0,1,2,3],"None of the three holding workers can finish. The fourth also lacks both scanners."],
  [[3],"Worker one can release the printer, then zero releases the scanner and two releases the cutter. There is still only one scanner."],
  [[3],"Worker zero can finish first. The resulting chain frees the other devices but cannot satisfy the two-scanner request."],
  [[],"Worker two releases the cutter, one releases the printer and zero releases the original scanner. The last worker can now use both scanners."]
]
~~~

### Transfer

Keep the borrowed cutter and change the fourth worker’s request to one scanner and one cutter. Can all four finish? Give a completion order and the final free counts.

### Worked solution

Yes. Worker one borrows the cutter, finishes and releases the printer. Worker zero uses that printer and frees the scanner. Worker two can then finish and release its cutter. The fourth worker can borrow a scanner and a cutter and return them on completion. The final free vector is [1, 1, 2].
