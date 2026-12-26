export default {
  architecture: {
    title: 'Run an accumulator',
    task: 'Start with an accumulator of zero. Run pairs such as ["LOAD", 3] and ["ADD", 2] using immediate numbers. A one-element ["HALT"] instruction stops execution. Return the final accumulator. The program contains only these operations.',
    signature: 'execute(program)',
    starter:
      '  let acc = 0\n  for (const [op, value] of program) {\n    // Update acc or stop execution.\n  }\n  return acc',
    hint: 'LOAD replaces the old value. ADD needs it. Stop with break as soon as you read HALT.',
    solution:
      '  let acc = 0\n  for (const [op, value] of program) {\n    if (op === "HALT") break\n    if (op === "LOAD") acc = value\n    if (op === "ADD") acc += value\n  }\n  return acc',
    reasoning:
      'This small interpreter uses its loop position as the program counter. Extend it with memory addresses and STORE in the full project.',
    cases: [
      [[[]], 0],
      [[[['ADD', 5]]], 5],
      [[[['LOAD', 5], ['ADD', -3], ['HALT'], ['ADD', 6]]], 2],
      [
        [
          [
            ['LOAD', 4],
            ['ADD', 2],
            ['LOAD', 1],
          ],
        ],
        1,
      ],
      [[[['HALT'], ['LOAD', 99]]], 0],
    ],
  },
  systems: {
    title: 'Check a binary record',
    task: 'The first two bytes give an unsigned payload length, least significant byte first. Return the payload as an array of bytes only if this is exactly one complete record. Return null for a missing header, truncation or extra bytes. All inputs are valid bytes.',
    signature: 'payload(bytes)',
    starter:
      '  if (bytes.length < 2) return null\n  // Decode the length and check it before slicing.\n  return bytes.slice(2)',
    hint: 'The second byte counts groups of 256. The length stored in the header excludes the header itself.',
    solution:
      '  if (bytes.length < 2) return null\n  const length = bytes[0] + 256 * bytes[1]\n  if (length !== bytes.length - 2) return null\n  return bytes.slice(2)',
    reasoning:
      'Check the two-byte header before reading it. Exact length equality rejects both a truncated record and multiple concatenated records. A stream decoder would instead return a next-record position.',
    cases: [
      [[[]], null],
      [[[0]], null],
      [[[0, 0]], []],
      [[[2, 0, 65, 66]], [65, 66]],
      [[[3, 0, 65, 66]], null],
      [[[0, 1, 65]], null],
      [[[1, 0, 65, 66]], null],
      [[[0, 1, ...Array(256).fill(7)]], Array(256).fill(7)],
    ],
  },
  os: {
    title: 'Schedule a single processor',
    task: 'Jobs are [arrival, duration] pairs in arrival order, with ties broken by input order. Run each to completion on a single processor starting at time zero. Return an array of waiting times before service. Durations are positive.',
    signature: 'waitingTimes(jobs)',
    starter:
      '  let freeAt = 0\n  const waits = []\n  for (const [arrival, duration] of jobs) {\n    // Choose the first possible start time.\n  }\n  return waits',
    hint: 'A job cannot start before it arrives or before the processor becomes free. Its wait excludes its own duration.',
    solution:
      '  let freeAt = 0\n  const waits = []\n  for (const [arrival, duration] of jobs) {\n    const start = Math.max(arrival, freeAt)\n    waits.push(start - arrival)\n    freeAt = start + duration\n  }\n  return waits',
    reasoning:
      'A single number carries the time at which all previous jobs have finished. Advancing directly to a later arrival skips idle ticks without creating a negative wait.',
    cases: [
      [[[]], []],
      [[[[3, 2]]], [0]],
      [
        [
          [
            [0, 4],
            [1, 2],
            [1, 1],
          ],
        ],
        [0, 3, 5],
      ],
      [
        [
          [
            [0, 2],
            [2, 3],
            [8, 2],
          ],
        ],
        [0, 0, 0],
      ],
      [
        [
          [
            [3, 2],
            [3, 1],
            [8, 1],
            [8, 4],
          ],
        ],
        [0, 2, 0, 1],
      ],
    ],
  },
  networks: {
    title: 'Reassemble a stream',
    task: 'Packets numbered from 1 can arrive out of order and more than once. After each arrival, report the largest sequence number that can be delivered in order with no gaps from 1. Report 0 when packet 1 is missing.',
    signature: 'delivered(arrivals)',
    starter:
      '  const seen = new Set()\n  let end = 0\n  const result = []\n  // Update the contiguous prefix after each packet.\n  return result',
    hint: 'Store each packet number. As long as the next number after end is present, advance end by one.',
    solution:
      '  const seen = new Set()\n  let end = 0\n  return arrivals.map(id => {\n    seen.add(id)\n    while (seen.has(end + 1)) end++\n    return end\n  })',
    reasoning:
      'Closing one gap can release several buffered packets. Although the loop is nested, end can increase at most once for each distinct packet in the input.',
    cases: [
      [[[]], []],
      [[[2, 3, 1]], [0, 0, 3]],
      [[[1, 1, 3, 4, 2]], [1, 1, 1, 1, 4]],
      [[[4, 2, 2]], [0, 0, 0]],
      [[[1, 2, 4, 3, 7, 5]], [1, 2, 2, 4, 4, 5]],
    ],
  },
  databases: {
    title: 'Find copies on the shelf',
    task: 'Each copy has a unique integer ID. Loan rows are [copyId, returned] pairs where false means the loan is still open. Return the copy IDs with no open loan, in original order. A copy can have several past loans.',
    signature: 'available(copies, loans)',
    starter:
      '  const open = new Set()\n  // Index active loans before scanning the copies.\n  return copies',
    hint: 'A past return does not prove current availability. Collect all IDs with an open loan, then exclude exactly that set.',
    solution:
      '  const open = new Set()\n  for (const [id, returned] of loans) {\n    if (!returned) open.add(id)\n  }\n  return copies.filter(id => !open.has(id))',
    reasoning:
      'The set acts like an index for a NOT EXISTS query. Copies that have never been borrowed are included automatically.',
    cases: [
      [[[], []], []],
      [
        [[4, 2, 3], []],
        [4, 2, 3],
      ],
      [
        [
          [1, 2, 3],
          [
            [1, true],
            [1, false],
            [2, true],
          ],
        ],
        [2, 3],
      ],
      [
        [
          [1, 2],
          [
            [1, false],
            [2, false],
          ],
        ],
        [],
      ],
      [
        [
          [9, 8, 6],
          [
            [8, true],
            [9, true],
            [9, true],
          ],
        ],
        [9, 8, 6],
      ],
    ],
  },
  software: {
    title: 'Detect calendar conflicts',
    task: 'Each booking is a pair [start, end] with a positive duration. Include the start but exclude the end. Return true if a proposed booking overlaps any existing booking. Touching endpoints are allowed. The calendar can be unsorted.',
    signature: 'conflicts(calendar, proposed)',
    starter:
      '  const [start, end] = proposed\n  // Test each interval, including containment.\n  return false',
    hint: 'The shared part begins at the later start and ends at the earlier end. It needs strictly positive length.',
    solution:
      '  const [start, end] = proposed\n  return calendar.some(([a, b]) =>\n    Math.max(a, start) < Math.min(b, end)\n  )',
    reasoning:
      'Strict inequality handles back-to-back appointments. Checking the intersection also catches a proposed event that surrounds a shorter existing one.',
    cases: [
      [[[], [3, 5]], false],
      [
        [
          [
            [1, 3],
            [5, 7],
          ],
          [3, 5],
        ],
        false,
      ],
      [
        [
          [
            [6, 10],
            [1, 3],
          ],
          [2, 4],
        ],
        true,
      ],
      [[[[2, 3]], [1, 9]], true],
      [[[[5, 9]], [6, 7]], true],
      [[[[0, 1]], [0, 1]], true],
      [[[[-4, -1]], [0, 2]], false],
    ],
  },
}
