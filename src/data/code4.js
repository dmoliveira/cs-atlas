export default {
  optimization: {
    title: 'Choose the most valuable talks',
    task: 'Talks are [start, end, value] triples with positive durations, sorted by end time. You can attend back-to-back talks. Return the largest total value of a non-overlapping selection. Skipping every talk is allowed.',
    signature: 'bestSchedule(talks)',
    starter:
      '  const best = [0]\n  for (let i = 0; i < talks.length; i++) {\n    const [start, end, value] = talks[i]\n    // Compare skipping this talk with taking it.\n    best.push(best[i])\n  }\n  return best[talks.length]',
    hint: 'Let best[i] cover the first i talks. Walk backward from i until all talks in the remaining prefix end by the current start time.',
    solution:
      '  const best = [0]\n  for (let i = 0; i < talks.length; i++) {\n    const [start, , value] = talks[i]\n    let j = i\n    while (j > 0 && talks[j-1][1] > start) j--\n    best.push(Math.max(best[i], value + best[j]))\n  }\n  return best[talks.length]',
    reasoning:
      'An optimum either skips the final talk or combines it with the optimum over its compatible prefix. This implementation scans for that prefix in quadratic total time. Binary search can reduce the search cost.',
    cases: [
      [[[]], 0],
      [
        [
          [
            [1, 3, 4],
            [3, 4, 5],
            [1, 6, 8],
          ],
        ],
        9,
      ],
      [
        [
          [
            [0, 1, 1],
            [1, 2, 1],
            [0, 3, 7],
          ],
        ],
        7,
      ],
      [[[[0, 1, -1]]], 0],
      [
        [
          [
            [0, 3, 6],
            [1, 3, 8],
            [2, 4, 9],
            [3, 8, 5],
          ],
        ],
        13,
      ],
      [
        [
          [
            [1, 2, 2],
            [2, 4, 3],
            [1, 5, 6],
            [5, 6, 4],
          ],
        ],
        10,
      ],
    ],
  },
  graphics: {
    title: 'Project points onto a screen',
    task: 'The camera looks along positive z. For a point [x, y, z] at or beyond the near plane z = 1, return screen coordinates [f × x / z, f × y / z]. Return null for a point closer than the near plane. Keep one entry per point.',
    signature: 'project(points, f)',
    starter:
      '  return points.map(([x,y,z]) => {\n    // Check depth before dividing.\n    return [x, y]\n  })',
    hint: 'Reject a depth smaller than one, including zero and negative depths. A larger positive depth should shrink the apparent size.',
    solution:
      '  return points.map(([x,y,z]) => {\n    if (z < 1) return null\n    const scale = f / z\n    return [x * scale, y * scale]\n  })',
    reasoning:
      'Similar triangles give a scale of focal length divided by depth. This exercise clips individual points. A triangle that straddles the near plane needs edge intersections before projection.',
    cases: [
      [[[], 4], []],
      [
        [
          [
            [2, 3, 1],
            [2, 3, 2],
          ],
          4,
        ],
        [
          [8, 12],
          [4, 6],
        ],
      ],
      [
        [
          [
            [1, 0, 0],
            [-1, -1, -2],
            [0, 2, 0.5],
          ],
          5,
        ],
        [null, null, null],
      ],
      [
        [
          [
            [-3, 3, 6],
            [0, 0, 1],
          ],
          3,
        ],
        [
          [-1.5, 1.5],
          [0, 0],
        ],
      ],
      [[[[1, 2, 3]], 1], [[1 / 3, 2 / 3]]],
    ],
  },
  embedded: {
    title: 'Prevent fan chatter',
    task: 'A simulated fan starts off. Turn it on at or above high and off at or below low. Between the thresholds keep the prior state. Assume low < high. Return a boolean after each temperature reading.',
    signature: 'fanStates(readings, low, high)',
    starter:
      '  let on = false\n  return readings.map(t => {\n    // Update the previous state only at a threshold.\n    return on\n  })',
    hint: 'A reading halfway between the thresholds can mean on or off. Store the previous state outside the callback.',
    solution:
      '  let on = false\n  return readings.map(t => {\n    if (t >= high) on = true\n    else if (t <= low) on = false\n    return on\n  })',
    reasoning:
      'The interval between thresholds supplies hysteresis. Small changes around the upper threshold no longer make the fan alternate on every reading.',
    cases: [
      [[[], 18, 22], []],
      [
        [[20, 22, 20, 18, 20], 18, 22],
        [false, true, true, false, false],
      ],
      [
        [[30, 29, 30, 29], 25, 30],
        [true, true, true, true],
      ],
      [
        [[0, -1, -2, 0], -2, 0],
        [true, true, false, true],
      ],
      [
        [[19, 21, 18], 18, 22],
        [false, false, false],
      ],
    ],
  },
  performance: {
    title: 'Track the peak backlog',
    task: 'Each tick starts with new arrivals and ends after at most capacity jobs finish. The queue starts empty. Return the highest number still waiting at the end of any tick. Arrival counts and capacity are nonnegative integers.',
    signature: 'peakQueue(arrivals, capacity)',
    starter:
      '  let waiting = 0, peak = 0\n  for (const count of arrivals) {\n    // Add arrivals, serve jobs, then record the peak.\n  }\n  return peak',
    hint: 'Idle capacity cannot be saved for later. Clamp the queue length to zero before taking the maximum.',
    solution:
      '  let waiting = 0, peak = 0\n  for (const count of arrivals) {\n    waiting = Math.max(0, waiting + count - capacity)\n    peak = Math.max(peak, waiting)\n  }\n  return peak',
    reasoning:
      'Updating after service measures residual work. Two workloads with equal total arrivals can have very different peaks, so an average arrival rate alone is insufficient.',
    cases: [
      [[[], 3], 0],
      [[[2, 2, 2], 2], 0],
      [[[5, 4, 1, 0], 2], 5],
      [[[0, 0, 8], 3], 5],
      [[[1, 2, 3], 0], 6],
      [[[6, 0, 0, 5], 2], 4],
    ],
  },
  planning: {
    title: 'Route around a roadblock',
    task: 'Start in the upper-left cell and reach the lower-right cell of a nonempty rectangular grid of strings. Dots are open and # marks a blocked cell. Use four directions. Return the shortest number of moves or −1 if the route is impossible, including a blocked endpoint.',
    signature: 'shortest(grid)',
    starter:
      '  const h = grid.length, w = grid[0].length\n  const queue = [[0, 0, 0]]\n  const moves = [[1,0],[-1,0],[0,1],[0,-1]]\n  // Visit each open cell once, in distance order.\n  return -1',
    hint: 'Use breadth-first search. Store a distance alongside each row and column. Mark a cell seen when it enters the queue.',
    solution:
      '  const h = grid.length, w = grid[0].length\n  if (grid[0][0] === "#") return -1\n  const queue = [[0, 0, 0]]\n  const seen = new Set([0])\n  const moves = [[1,0],[-1,0],[0,1],[0,-1]]\n  for (const [r,c,d] of queue) {\n    if (r === h-1 && c === w-1) return d\n    for (const [dr,dc] of moves) {\n      const a = r+dr, b = c+dc, id = a*w+b\n      if (grid[a]?.[b] !== "." || seen.has(id)) continue\n      seen.add(id)\n      queue.push([a,b,d+1])\n    }\n  }\n  return -1',
    reasoning:
      'The array iterator visits appended items in arrival order. All cells at distance d are processed before those at d + 1. Boundaries and blocked cells both fail the open-cell check.',
    cases: [
      [[['.']], 0],
      [[['#']], -1],
      [[['...', '.#.', '...']], 4],
      [[['.#', '#.']], -1],
      [[['..#']], -1],
      [[['.', '.', '.']], 2],
      [[['....', '###.', '....', '.###', '....']], 13],
    ],
  },
  capstone: {
    title: 'Evaluate a transit trial',
    task: 'For matched arrays of baseline and candidate waits, return [mean saving, regressions]. Saving is baseline minus candidate. A regression is a strictly longer candidate wait. Return null for empty or unequal samples.',
    signature: 'compare(baseline, candidate)',
    starter:
      '  let saving = 0, worse = 0\n  // Check the pair count, then compare matching rows.\n  return [saving, worse]',
    hint: 'Subtract values with the same index. A negative saving indicates a regression. Ties are neutral.',
    solution:
      '  const n = baseline.length\n  if (!n || n !== candidate.length) return null\n  let saving = 0, worse = 0\n  for (let i = 0; i < n; i++) {\n    const delta = baseline[i] - candidate[i]\n    saving += delta\n    if (delta < 0) worse++\n  }\n  return [saving/n, worse]',
    reasoning:
      'A positive mean saving can hide worse outcomes for some riders. Retaining the paired count tells readers how widely the benefit was shared. Equal lengths alone cannot verify identity, so match rows by a stable trip identifier before calling this function.',
    cases: [
      [[[], []], null],
      [[[1], [1, 2]], null],
      [
        [
          [10, 20, 30],
          [8, 22, 24],
        ],
        [2, 1],
      ],
      [
        [
          [3, 5],
          [3, 5],
        ],
        [0, 0],
      ],
      [
        [
          [2, 4],
          [5, 6],
        ],
        [-2.5, 2],
      ],
      [
        [
          [9, 1, 3],
          [3, 6, 3],
        ],
        [1 / 3, 1],
      ],
    ],
  },
}
