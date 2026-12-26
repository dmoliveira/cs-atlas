// Each case pairs a list of arguments with the expected return value.
export default {
  programming: {
    title: 'Cap a day’s fares',
    task: 'Charge 3 credits per trip, with a daily cap of 12. Return null if the trip count is negative or not a whole number. A zero-trip day is valid.',
    signature: 'fare(trips)',
    starter:
      '  const price = 3\n  const cap = 12\n  // Check trips before calculating the total.\n  return trips * price',
    hint: 'Number.isInteger(trips) checks for a whole number. Math.min(a, b) returns the smaller of two values.',
    solution:
      '  if (!Number.isInteger(trips) || trips < 0) return null\n  return Math.min(trips * 3, 12)',
    reasoning:
      'Reject invalid counts before applying the price. At four trips the uncapped cost first reaches 12. Any larger count costs exactly the same.',
    cases: [
      [[0], 0],
      [[2], 6],
      [[4], 12],
      [[7], 12],
      [[-1], null],
      [[1.5], null],
      [['3'], null],
    ],
  },
  discrete: {
    title: 'Check a shuttle connection',
    task: 'Given pairs of stops joined by two-way links, can a passenger reach the destination with at most two links? Starting at the destination counts as success. Return a boolean.',
    signature: 'reachable(links, start, end)',
    starter:
      '  if (start === end) return true\n  // Collect the neighbors of each endpoint.\n  return false',
    hint: 'A direct link is enough. For a trip with one change, look for a common neighbor of the start and the end.',
    solution:
      '  function neighbors(stop) {\n    const found = new Set()\n    for (const [a, b] of links) {\n      if (a === stop) found.add(b)\n      if (b === stop) found.add(a)\n    }\n    return found\n  }\n  const first = neighbors(start)\n  if (start === end || first.has(end)) return true\n  for (const v of neighbors(end)) {\n    if (first.has(v)) return true\n  }\n  return false',
    reasoning:
      'Each two-link route has a middle stop in both neighbor sets. Scanning the links twice takes linear time and handles either orientation of a pair.',
    cases: [
      [[[], 'A', 'A'], true],
      [[[['B', 'A']], 'A', 'B'], true],
      [
        [
          [
            ['A', 'B'],
            ['C', 'B'],
          ],
          'A',
          'C',
        ],
        true,
      ],
      [
        [
          [
            ['A', 'B'],
            ['B', 'C'],
            ['C', 'D'],
          ],
          'A',
          'D',
        ],
        false,
      ],
      [
        [
          [
            ['A', 'B'],
            ['C', 'D'],
          ],
          'A',
          'C',
        ],
        false,
      ],
    ],
  },
  'logic-design': {
    title: 'Wire a full adder',
    task: 'Add three single bits. Return a two-element array with the sum bit first and the carry bit second. Each input is either 0 or 1.',
    signature: 'fullAdder(a, b, carryIn)',
    starter:
      '  // Compute the low bit and the carry separately.\n  const sum = 0\n  const carry = 0\n  return [sum, carry]',
    hint: 'The low bit flips with each one. The carry is set when at least two inputs are one. Try a truth table for all eight combinations.',
    solution:
      '  const pair = a ^ b\n  const sum = pair ^ carryIn\n  const carry = (a & b) | (pair & carryIn)\n  return [sum, carry]',
    reasoning:
      'The first pair generates a carry if both bits are one. If exactly one is set, it propagates an incoming carry. A chain of four of these units can add four-bit numbers.',
    cases: [
      [
        [0, 0, 0],
        [0, 0],
      ],
      [
        [0, 0, 1],
        [1, 0],
      ],
      [
        [0, 1, 0],
        [1, 0],
      ],
      [
        [0, 1, 1],
        [0, 1],
      ],
      [
        [1, 0, 0],
        [1, 0],
      ],
      [
        [1, 0, 1],
        [0, 1],
      ],
      [
        [1, 1, 0],
        [0, 1],
      ],
      [
        [1, 1, 1],
        [1, 1],
      ],
    ],
  },
  structures: {
    title: 'Replay browser history',
    task: 'Start on the page "home". A string other than "back" or "forward" visits a new page and clears the forward history. Ignore unavailable moves. Return the final page name.',
    signature: 'currentPage(actions)',
    starter:
      '  const back = [], forward = []\n  let page = "home"\n  for (const action of actions) {\n    // Save the page you are leaving.\n  }\n  return page',
    hint: 'Use push and pop on two stacks. After a fresh visit, set forward.length to zero.',
    solution:
      '  const back = [], forward = []\n  let page = "home"\n  for (const a of actions) {\n    if (a === "back") {\n      if (!back.length) continue\n      forward.push(page)\n      page = back.pop()\n    } else if (a === "forward") {\n      if (!forward.length) continue\n      back.push(page)\n      page = forward.pop()\n    } else {\n      back.push(page)\n      page = a\n      forward.length = 0\n    }\n  }\n  return page',
    reasoning:
      'Moving back and forward swaps the role of the stacks. A visit branches away from the earlier path, so the old forward stack no longer describes valid navigation.',
    cases: [
      [[[]], 'home'],
      [[['back', 'forward']], 'home'],
      [[['lab', 'book', 'back']], 'lab'],
      [[['lab', 'book', 'back', 'forward']], 'book'],
      [[['lab', 'back', 'notes', 'forward']], 'notes'],
      [[['a', 'b', 'c', 'back', 'back', 'forward']], 'b'],
    ],
  },
  algorithms: {
    title: 'Find the first match',
    task: 'Given an ascending array of numbers, return the first index containing the target, or −1 when absent. Equal neighbors are allowed. Aim to halve the remaining interval with every comparison.',
    signature: 'firstIndex(values, target)',
    starter:
      '  let low = 0, high = values.length\n  // Search the half-open interval [low, high).\n  return -1',
    hint: 'If the middle value equals the target, the first match might be earlier. Move high to the middle and keep going.',
    solution:
      '  let low = 0, high = values.length\n  while (low < high) {\n    const mid = Math.floor((low + high) / 2)\n    if (values[mid] < target) low = mid + 1\n    else high = mid\n  }\n  return values[low] === target ? low : -1',
    reasoning:
      'Values before low are too small. Values at or after high are at least the target. When the bounds meet, the first possible match needs one final equality check. This uses logarithmically many inspections.',
    cases: [
      [[[], 1], -1],
      [[[4], 4], 0],
      [[[1, 3, 3, 3, 5], 3], 1],
      [[[1, 3, 5], 4], -1],
      [[[-2, 0, 4, 5], 5], 3],
      [[[1, 1, 1, 1], 1], 0],
      [[[2, 3], 7], -1],
    ],
  },
  web: {
    title: 'Filter a study list',
    task: 'Each task has a title string and a done boolean. Return the titles of unfinished tasks containing the search text, ignoring case and spaces around the search text. Keep the input order. An empty search matches every pending task.',
    signature: 'pending(tasks, query)',
    starter:
      '  const term = query.trim().toLowerCase()\n  // Filter first, then return just the titles.\n  return []',
    hint: 'Use filter to keep matching task objects. Then map each survivor to its title.',
    solution:
      '  const term = query.trim().toLowerCase()\n  return tasks\n    .filter(t => !t.done && t.title.toLowerCase().includes(term))\n    .map(t => t.title)',
    reasoning:
      'Normalizing both sides gives a case-insensitive comparison. The output preserves the original spelling because the final map reads the original title.',
    cases: [
      [[[], ''], []],
      [
        [
          [
            { title: 'Read', done: true },
            { title: 'Draw', done: false },
          ],
          '',
        ],
        ['Draw'],
      ],
      [
        [
          [
            { title: 'Lab 1', done: false },
            { title: 'Lab 2', done: true },
            { title: 'Plan lab', done: false },
          ],
          ' LaB ',
        ],
        ['Lab 1', 'Plan lab'],
      ],
      [[[{ title: 'Compile', done: false }], 'graphs'], []],
      [
        [
          [
            { title: 'B', done: false },
            { title: 'A', done: false },
          ],
          '  ',
        ],
        ['B', 'A'],
      ],
    ],
  },
}
