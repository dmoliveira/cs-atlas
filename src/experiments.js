// A lab declares its controls and one question to investigate. Values are integers.
// Pure models below are shared between the live lab, tests and the video renderer.
export const experiments = [
  [
    'tree',
    'Binary search trees',
    'Insert the same seven keys in different orders and compare tree height.',
    'How many comparisons does a search for seven need in each tree?',
    [
      ['Inserted keys', 0, 7, 7],
      ['Insertion order', 0, 1, 0, ['Balanced', 'Increasing']],
    ],
  ],
  [
    'layout',
    'Responsive grid',
    'Fit six cards in a fluid container. Gaps count toward the required width.',
    'Find the narrowest container that fits three 160 px cards with 16 px gaps.',
    [
      ['Width (px)', 240, 840, 512],
      ['Minimum card width (px)', 120, 220, 160],
      ['Gap (px)', 0, 32, 16],
    ],
  ],
  [
    'pipeline',
    'Instruction pipeline',
    'Overlap four instructions across fetch, decode, execute, memory and writeback.',
    'Compare the ideal timeline with one delayed input. Which instructions finish later?',
    [
      ['Cycle', 1, 9, 5],
      ['Dependency', 0, 1, 1, ['No stall', 'One cycle stall']],
    ],
  ],
  [
    'endian',
    'Byte order',
    'Decode two consecutive bytes as one unsigned 16-bit integer.',
    'Which byte pairs have the same value in both orders?',
    [
      ['First byte', 0, 255, 1],
      ['Second byte', 0, 255, 2],
      ['Byte order', 0, 1, 0, ['Little endian', 'Big endian']],
    ],
  ],
  [
    'pages',
    'Virtual memory',
    'Translate a virtual byte address using a page table and 16-byte pages.',
    'Which offsets change when you cross a page boundary? Find a missing page.',
    [['Virtual address', 0, 127, 19]],
  ],
  [
    'packet',
    'Packet in flight',
    'Send eight kilobits over a link with separate transmission and propagation delays.',
    'Double the send rate. Which part of the delivery time stays fixed?',
    [
      ['Elapsed time (ms)', 0, 20, 6],
      ['Rate (kb/ms)', 1, 4, 2],
      ['Propagation (ms)', 2, 12, 6],
    ],
  ],
  [
    'join',
    'Relational joins',
    'Match library loans to readers. Observe how matching pairs become output rows.',
    'Can a join return more rows than either input? Compare both join types.',
    [
      ['Loan rows', 0, 4, 3],
      ['Operation', 0, 1, 1, ['Inner join', 'Left join']],
    ],
  ],
  [
    'interval',
    'Calendar conflicts',
    'Test when two half-open bookings share time on a calendar.',
    'Find two ways to touch a fixed booking without overlapping it.',
    [
      ['Start time', 0, 10, 6],
      ['Duration', 1, 6, 5],
    ],
  ],
  [
    'transform',
    'Matrix transformations',
    'Scale, shear and then rotate a triangle. Follow the basis vectors and its area.',
    'Make the determinant negative, then zero. What happens to orientation and area?',
    [
      ['Rotation (degrees)', -180, 180, 30],
      ['Horizontal scale', -2, 2, 1],
      ['Shear', -2, 2, 1],
    ],
  ],
  [
    'dice',
    'Distribution of sums',
    'Enumerate ordered pairs from two fair, independent dice and plot the sum frequencies.',
    'Predict the most likely sum for each number of sides. Explain the symmetry.',
    [
      ['Target sum', 2, 12, 7],
      ['Sides per die', 2, 6, 6],
    ],
  ],
  [
    'expression',
    'Expression trees',
    'Trace multiplication and addition with or without parentheses.',
    'Which operator runs first? Find a multiplier where both trees produce the same result.',
    [
      ['Operations completed', 0, 2, 1],
      ['Multiplier', 1, 9, 4],
      ['Grouping', 0, 1, 0, ['Multiply first', 'Add first']],
    ],
  ],
  [
    'race',
    'Shared counter',
    'Interleave two reads and two writes on a shared counter initially set to zero.',
    'Find the first step at which a worker reads an outdated count. Can two increments produce one?',
    [
      ['Instructions run', 0, 4, 4],
      ['Order', 0, 2, 1, ['One at a time', 'Overlapping', 'Reverse writes']],
    ],
  ],
  [
    'descent3d',
    '3D gradient descent',
    'Follow a point down a quadratic loss surface with two different curvatures.',
    'Find a step size that overshoots along one axis but still approaches the minimum.',
    [
      ['Updates', 0, 12, 4],
      ['Learning rate', 0, 4, 1, ['0.1', '0.25', '0.5', '0.8', '1.0']],
      ['View angle (degrees)', 0, 360, 35],
    ],
  ],
  [
    'triangle',
    'Triangle interpolation',
    'Mix vertex colors at a point using its three barycentric weights.',
    'Move the sample along an edge. Which color disappears and why?',
    [
      ['Sample x', 0, 10, 5],
      ['Sample y', 0, 10, 4],
    ],
  ],
  [
    'fan',
    'Thermostat hysteresis',
    'Replay a noisy sensor trace and compare one threshold with two.',
    'How many times does the fan change state? Widen the gap and compare again.',
    [
      ['Readings', 0, 12, 9],
      ['Upper threshold (°C)', 22, 26, 24],
      ['Gap (°C)', 0, 5, 3],
    ],
  ],
  [
    'speed',
    'Parallel speedup',
    'Estimate speedup as worker count grows under Amdahl’s law.',
    'When does adding a worker make the program slower? Adjust startup cost.',
    [
      ['Workers', 1, 32, 8],
      ['Parallel work (%)', 0, 100, 80],
      ['Extra cost per worker (%)', 0, 5, 0],
    ],
  ],
  [
    'route',
    'Weighted routes',
    'Run Dijkstra’s algorithm from A and watch tentative travel times become final.',
    'Change the cost of the direct link. When does the shortest route stop using it?',
    [
      ['Settled vertices', 0, 6, 5],
      ['Direct cost', 1, 16, 12],
    ],
  ],
  [
    'path',
    'Grid pathfinding',
    'Compare breadth-first search and A star on a grid with a movable opening.',
    'Can a heuristic save work without changing the shortest distance? Move the gap to the bottom.',
    [
      ['Expansion budget', 1, 54, 22],
      ['Search', 0, 1, 1, ['Breadth first', 'A star']],
      ['Gap row', 0, 5, 2],
    ],
  ],
  [
    'pack',
    'Knapsack table',
    'Fill a table of optimal value under a weight budget. Take at most one copy of each item.',
    'Find a budget where taking the single most valuable item loses to a combination.',
    [
      ['Weight budget', 0, 10, 7],
      ['Items considered', 0, 4, 4],
    ],
  ],
  [
    'shuttle',
    'Campus shuttle',
    'Simulate a queue at a shuttle stop. Riders arrive before each scheduled departure.',
    'Choose a capacity and departure interval that clear the waiting line after the rush.',
    [
      ['Minutes', 0, 12, 8],
      ['Seats', 1, 12, 6],
      ['Departure interval (min)', 1, 4, 3],
    ],
  ],
]

const range = (n) => Array.from({ length: n }, (_, i) => i)

export function tree(count, order) {
  const keys = (order ? [1, 2, 3, 4, 5, 6, 7] : [4, 2, 6, 1, 3, 5, 7]).slice(0, count)
  const nodes = []
  for (const key of keys) {
    let parent = null,
      node = nodes[0]
    while (node) {
      parent = node
      node = key < node.key ? node.left : node.right
    }
    const entry = { key, depth: parent ? parent.depth + 1 : 0, parent: parent?.key }
    if (parent) parent[key < parent.key ? 'left' : 'right'] = entry
    nodes.push(entry)
  }
  return { nodes, levels: Math.max(0, ...nodes.map((n) => n.depth + 1)) }
}
export function layout(width, min, gap) {
  const columns = Math.min(6, Math.floor((width + gap) / (min + gap)))
  return { columns, rows: Math.ceil(6 / columns), size: (width - (columns - 1) * gap) / columns }
}
export function pipeline(cycle, stall) {
  const sequence = ['F', 'D', 'E', 'M', 'W']
  const rows = range(4).map((i) => {
    const stages = [...Array(i).fill(''), ...sequence]
    if (stall && i > 0) stages.splice(3, 0, '–')
    return stages
  })
  return { rows, finished: rows.filter((r) => r.length <= cycle).length, total: 8 + stall }
}
export function endian(a, b, big) {
  const weights = big ? [256, 1] : [1, 256]
  return { weights, value: weights[0] * a + weights[1] * b }
}
export function pages(address) {
  const table = [3, 0, null, 2, 1, null, null, null]
  const page = Math.floor(address / 16),
    offset = address % 16,
    frame = table[page]
  return { table, page, offset, frame, physical: frame === null ? null : 16 * frame + offset }
}
export function packet(elapsed, rate, propagation) {
  const progress = range(8).map((i) =>
    Math.max(0, Math.min(1, (elapsed - (i + 1) / rate) / propagation)),
  )
  return {
    progress,
    sent: Math.min(8, elapsed * rate),
    received: progress.filter((n) => n === 1).length,
    time: 8 / rate + propagation,
  }
}
export function join(count, left) {
  const readers = ['Ada', 'Bo', 'Cy']
  const loans = [
    [2, 'Art'],
    [2, 'CS'],
    [1, 'Math'],
    [3, 'Web'],
  ].slice(0, count)
  const rows = readers.flatMap((name, i) => {
    const matches = loans.filter(([id]) => id === i + 1).map(([, book]) => [name, book])
    return left && !matches.length ? [[name, null]] : matches
  })
  return { readers, loans, rows }
}
export function interval(start, duration) {
  const end = start + duration
  const from = Math.max(4, start),
    until = Math.min(8, end)
  return { end, from, until, overlap: Math.max(0, until - from) }
}
export function transform(angle, sx, shear) {
  const radians = (angle * Math.PI) / 180,
    cos = Math.cos(radians),
    sin = Math.sin(radians)
  const matrix = [
    [sx * cos, shear * cos - sin],
    [sx * sin, shear * sin + cos],
  ]
  const apply = ([x, y]) => matrix.map(([a, b]) => a * x + b * y)
  const original = [
    [0, 0],
    [2, 0],
    [0, 2],
  ]
  return { matrix, original, points: original.map(apply), area: Math.abs(2 * sx), det: sx }
}
export function dice(target, sides) {
  const totals = Array(13).fill(0)
  for (let a = 1; a <= sides; a++) for (let b = 1; b <= sides; b++) totals[a + b]++
  return { totals, matches: totals[target], outcomes: sides * sides }
}

export function expression(done, k, group) {
  const partial = group ? 5 : 3 * k
  return {
    partial,
    final: group ? 5 * k : 2 + partial,
    formula: group ? '(2 + 3) × ' + k : '2 + 3 × ' + k,
    done,
  }
}
export function race(steps, mode) {
  const orders = [
    ['AR', 'AW', 'BR', 'BW'],
    ['AR', 'BR', 'AW', 'BW'],
    ['AR', 'BR', 'BW', 'AW'],
  ]
  let shared = 0
  const local = { A: null, B: null }
  const order = orders[mode]
  const snapshots = order.slice(0, steps).map((cmd) => {
    const [worker, op] = cmd
    if (op === 'R') local[worker] = shared
    else shared = local[worker] + 1
    return { ...local, shared, cmd }
  })
  return { order, local, shared, snapshots }
}
export const loss = (x, y) => x * x + (y * y) / 2
export function descent(count, index) {
  const rate = [0.1, 0.25, 0.5, 0.8, 1][index]
  let x = 2,
    y = 2
  const path = [[x, y, loss(x, y)]]
  for (let i = 0; i < count; i++) {
    x -= rate * 2 * x
    y -= rate * y
    path.push([x, y, loss(x, y)])
  }
  return { path, rate, x, y, value: loss(x, y) }
}
export function triangle(x, y) {
  // A=(1,1), B=(9,1), C=(5,9). Solve for the weights in the affine combination.
  const c = (y - 1) / 8,
    b = (x - 1 - 4 * c) / 8,
    a = 1 - b - c
  const weights = [a, b, c]
  const inside = weights.every((v) => v >= 0)
  const colors = [
    [245, 79, 108],
    [31, 171, 145],
    [78, 73, 227],
  ]
  const rgb = range(3).map((i) =>
    Math.round(colors.reduce((sum, color, j) => sum + color[i] * weights[j], 0)),
  )
  return { weights, inside, rgb }
}
export function fan(n, high, gap) {
  const readings = [21, 23, 24, 23, 24, 23, 25, 22, 21, 22, 24, 21]
  const low = high - gap
  let on = false,
    changes = 0
  const states = readings.slice(0, n).map((v) => {
    const next = v >= high ? true : v <= low ? false : on
    if (next !== on) changes++
    on = next
    return on
  })
  return { low, states, changes, on, readings }
}
export function speed(p, parallel, cost) {
  const f = parallel / 100
  const time = 1 - f + f / p + ((p - 1) * cost) / 100
  return { time, speedup: 1 / time }
}
export function route(count, direct) {
  const edges = [
    [0, 1, 2],
    [0, 2, 5],
    [1, 3, 3],
    [2, 4, 1],
    [3, 5, 2],
    [4, 5, 4],
    [0, 5, direct],
  ]
  const dist = [0, Infinity, Infinity, Infinity, Infinity, Infinity]
  const parent = Array(6).fill(null)
  const settled = []
  for (let step = 0; step < count; step++) {
    const v = range(6)
      .filter((i) => !settled.includes(i))
      .sort((a, b) => dist[a] - dist[b])[0]
    settled.push(v)
    for (const [a, b, cost] of edges) {
      if (a !== v && b !== v) continue
      const w = v === a ? b : a
      if (dist[v] + cost < dist[w]) {
        dist[w] = dist[v] + cost
        parent[w] = v
      }
    }
  }
  const path = []
  if (settled.includes(5)) {
    for (let n = 5; n !== null; n = parent[n]) path.unshift(n)
  }
  return { dist, parent, settled, edges, path }
}
export function pathfinding(budget, astar, gap) {
  const goal = 8
  const blocked = range(6)
    .filter((r) => r !== gap)
    .map((r) => r * 9 + 4)
  const h = (id) => (astar ? 8 - (id % 9) + Math.floor(id / 9) : 0)
  const frontier = [0],
    explored = [],
    dist = Array(54).fill(Infinity),
    parent = []
  dist[0] = 0
  while (frontier.length && explored.length < budget) {
    frontier.sort((a, b) => dist[a] + h(a) - (dist[b] + h(b)) || h(a) - h(b))
    const v = frontier.shift()
    explored.push(v)
    if (v === goal) break
    const row = Math.floor(v / 9),
      col = v % 9
    for (const [r, c] of [
      [row, col + 1],
      [row - 1, col],
      [row + 1, col],
      [row, col - 1],
    ]) {
      const w = 9 * r + c
      if (r < 0 || c < 0 || r >= 6 || c >= 9 || blocked.includes(w) || dist[w] <= dist[v] + 1) continue
      dist[w] = dist[v] + 1
      parent[w] = v
      if (!frontier.includes(w)) frontier.push(w)
    }
  }
  const path = []
  if (explored.includes(goal)) for (let v = goal; v !== undefined; v = parent[v]) path.unshift(v)
  return { blocked, explored, frontier, path }
}
export function pack(capacity, count) {
  const items = [
    [2, 3],
    [3, 4],
    [4, 6],
    [5, 8],
  ]
  const table = [Array(11).fill(0)]
  for (const [weight, value] of items) {
    const prev = table.at(-1)
    table.push(
      range(11).map((limit) =>
        limit < weight ? prev[limit] : Math.max(prev[limit], value + prev[limit - weight]),
      ),
    )
  }
  const chosen = []
  let remaining = capacity
  for (let i = count; i > 0; i--) {
    if (table[i][remaining] !== table[i - 1][remaining]) {
      chosen.unshift(i - 1)
      remaining -= items[i - 1][0]
    }
  }
  return { items, table, chosen, value: table[count][capacity] }
}
export function shuttle(t, seats, interval) {
  const arrivals = [1, 2, 2, 4, 5, 4, 2, 1, 1, 0, 1, 1]
  let waiting = 0,
    peak = 0,
    served = 0
  const timeline = arrivals.slice(0, t).map((n, i) => {
    waiting += n
    const departure = (i + 1) % interval === 0
    const boarded = departure ? Math.min(seats, waiting) : 0
    served += boarded
    waiting -= boarded
    peak = Math.max(waiting, peak)
    return { n, boarding: boarded, waiting, departure }
  })
  return { arrivals, timeline, waiting, peak, served }
}
