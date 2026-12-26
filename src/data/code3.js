export default {
  linear: {
    title: 'Transform a triangle',
    task: 'Apply a two-by-two matrix to every point in an array. The matrix is given by its two rows. Treat each point [x, y] as a column vector and return the transformed points in the same order.',
    signature: 'transform(matrix, points)',
    starter:
      '  const [[a,b], [c,d]] = matrix\n  return points.map(([x,y]) => {\n    // Take one dot product for each output coordinate.\n    return [x, y]\n  })',
    hint: 'Apply the first row to [x, y] for the new x coordinate, then the second row for the new y.',
    solution: '  const [[a,b], [c,d]] = matrix\n  return points.map(([x,y]) => [a*x + b*y, c*x + d*y])',
    reasoning:
      'Multiplication sends the first basis vector to the first column, and the second to the second column. Testing those two points catches accidental transposition.',
    cases: [
      [
        [
          [
            [1, 0],
            [0, 1],
          ],
          [
            [1, 2],
            [3, -1],
          ],
        ],
        [
          [1, 2],
          [3, -1],
        ],
      ],
      [
        [
          [
            [0, -1],
            [1, 0],
          ],
          [
            [1, 0],
            [0, 1],
            [3, 4],
          ],
        ],
        [
          [0, 1],
          [-1, 0],
          [-4, 3],
        ],
      ],
      [
        [
          [
            [1, 2],
            [0, 1],
          ],
          [
            [2, -1],
            [3, 2],
          ],
        ],
        [
          [0, -1],
          [7, 2],
        ],
      ],
      [
        [
          [
            [0, 0],
            [0, 0],
          ],
          [[8, 3]],
        ],
        [[0, 0]],
      ],
      [
        [
          [
            [2, 0],
            [0, 2],
          ],
          [],
        ],
        [],
      ],
    ],
  },
  probability: {
    title: 'Measure a tail wait',
    task: 'For a list of nonnegative wait times, return the nearest-rank percentile for p between 1 and 100 inclusive. Sort ascending, then take one-based rank ceil(p × count / 100). Return null for no observations.',
    signature: 'percentile(waits, p)',
    starter:
      '  if (!waits.length) return null\n  // Sort numbers, then convert the rank to an index.\n  return waits[0]',
    hint: 'The default JavaScript sort compares strings. Pass (a, b) => a - b for numeric order. A rank of one means index zero.',
    solution:
      '  if (!waits.length) return null\n  const sorted = [...waits].sort((a,b) => a - b)\n  const rank = Math.ceil(p * sorted.length / 100)\n  return sorted[rank - 1]',
    reasoning:
      'This percentile is an observed wait time. The nearest-rank 50th percentile of an even sample is the lower middle value. Other conventions interpolate, so record which definition you use.',
    cases: [
      [[[], 95], null],
      [[[8], 1], 8],
      [[[10, 2, 5, 1], 50], 2],
      [[[9, 1, 2, 3, 4, 5, 6, 7, 8, 80], 90], 9],
      [[[3, 20, 4, 4], 100], 20],
      [[[0, 1, 2, 3], 51], 2],
    ],
  },
  signals: {
    title: 'Smooth a signal',
    task: 'Return one arithmetic mean per complete window of width k, moving right by one sample at a time. Return an empty array when the positive integer k is larger than the input length.',
    signature: 'smooth(samples, k)',
    starter:
      '  const means = []\n  let sum = 0\n  for (let i = 0; i < samples.length; i++) {\n    // Add the newest sample. Drop the oldest when needed.\n  }\n  return means',
    hint: 'Once i reaches k, the sample at i − k falls out. Emit the first mean when i reaches k − 1.',
    solution:
      '  const means = []\n  let sum = 0\n  for (let i = 0; i < samples.length; i++) {\n    sum += samples[i]\n    if (i >= k) sum -= samples[i-k]\n    if (i >= k-1) means.push(sum/k)\n  }\n  return means',
    reasoning:
      'Each sample enters once and leaves at most once. Reusing the sum keeps the cost linear even when the window is wide.',
    cases: [
      [[[], 2], []],
      [
        [[1, 2, 3, 4], 2],
        [1.5, 2.5, 3.5],
      ],
      [
        [[4, -2, 1, 7], 3],
        [1, 2],
      ],
      [[[7], 2], []],
      [
        [[2, 2, -1], 1],
        [2, 2, -1],
      ],
      [[[1, 0, 0], 3], [1 / 3]],
    ],
  },
  languages: {
    title: 'Evaluate an expression tree',
    task: 'A node is either a number or an array [operator, left, right]. The two operators are "+" and "*". Recursively evaluate the tree, respecting its grouping. Return a number.',
    signature: 'evaluate(node)',
    starter:
      '  if (typeof node === "number") return node\n  const [op, left, right] = node\n  // Each branch can be another tree.\n  return 0',
    hint: 'Compute a numeric value for each child by calling evaluate again. Apply the parent operation to those two results.',
    solution:
      '  if (typeof node === "number") return node\n  const [op, left, right] = node\n  const a = evaluate(left)\n  const b = evaluate(right)\n  return op === "+" ? a + b : a * b',
    reasoning:
      'The tree already encodes grouping, so evaluation never needs parentheses or precedence rules. Each recursive call works on a strictly smaller subtree.',
    cases: [
      [[7], 7],
      [[['+', 2, 3]], 5],
      [[['*', ['+', 1, 2], 3]], 9],
      [[['+', 1, ['*', 2, 3]]], 7],
      [[['*', ['+', -2, 3], ['*', 4, 5]]], 20],
      [[['*', 0, ['+', 5, 6]]], 0],
    ],
  },
  distributed: {
    title: 'Process each job once',
    task: 'Each event is [jobId, credits]. Redeliveries may repeat a job ID. Return the sum of credits from the first occurrence of each distinct string ID, even if a later copy contains a different amount.',
    signature: 'creditTotal(events)',
    starter:
      '  const seen = new Set()\n  let total = 0\n  // Keep just the first event for each ID.\n  return total',
    hint: 'Check seen.has(id) before changing the total. Two different jobs can carry the same amount.',
    solution:
      '  const seen = new Set()\n  let total = 0\n  for (const [id, amount] of events) {\n    if (seen.has(id)) continue\n    seen.add(id)\n    total += amount\n  }\n  return total',
    reasoning:
      'An identifier describes the job independently of the amount. This simulates one in-memory run. A real worker must persist the ID and effect together to survive a crash between the two writes.',
    cases: [
      [[[]], 0],
      [
        [
          [
            ['a', 4],
            ['a', 4],
          ],
        ],
        4,
      ],
      [
        [
          [
            ['a', 2],
            ['b', 2],
            ['a', 5],
          ],
        ],
        4,
      ],
      [
        [
          [
            ['__proto__', 7],
            ['toString', 1],
            ['toString', 3],
          ],
        ],
        8,
      ],
      [
        [
          [
            ['x', 0],
            ['y', -1],
            ['x', 2],
          ],
        ],
        -1,
      ],
    ],
  },
  ml: {
    title: 'Score held-out routes',
    task: 'Return the mean absolute error of a line on held-out trips. Each row is [distance, observedTime]. Predict time as slope × distance + intercept. Return null for an empty test set.',
    signature: 'meanError(rows, slope, intercept)',
    starter:
      '  if (!rows.length) return null\n  let total = 0\n  // Accumulate the magnitude of each error.\n  return total / rows.length',
    hint: 'Take Math.abs for each difference before adding. Equal errors of opposite signs should both count.',
    solution:
      '  if (!rows.length) return null\n  let total = 0\n  for (const [x, y] of rows) {\n    total += Math.abs(slope * x + intercept - y)\n  }\n  return total / rows.length',
    reasoning:
      'Absolute error is measured in the same units as the observed time. Average it on trips that did not influence training and compare the result with a simple constant prediction.',
    cases: [
      [[[], 2, 1], null],
      [
        [
          [
            [1, 3],
            [2, 5],
          ],
          2,
          1,
        ],
        0,
      ],
      [
        [
          [
            [1, 2],
            [1, 4],
          ],
          2,
          1,
        ],
        1,
      ],
      [
        [
          [
            [0, 0],
            [1, 4],
            [2, 9],
          ],
          3,
          1,
        ],
        1,
      ],
      [
        [
          [
            [3, 5],
            [4, 8],
          ],
          0,
          6,
        ],
        1.5,
      ],
    ],
  },
}
