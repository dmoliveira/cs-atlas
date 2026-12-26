import { experiments } from './experiments.js'
export const labs = [
  [
    'trace',
    'Loop tracer',
    'Watch a running total change after each instruction.',
    'Double the increment. Does the sum double at every step?',
    [
      ['Completed passes', 0, 8, 4],
      ['Increment', 1, 5, 2],
      ['Starting value', 0, 8, 1],
    ],
  ],
  [
    'bits',
    'Binary counter',
    'Read the weights behind an eight-bit number.',
    'Compare 127 and 128. Which interpretation changes sign?',
    [['Unsigned value', 0, 255, 42]],
  ],
  [
    'gates',
    'Logic bench',
    'Compare three gates with the same two inputs.',
    'Can the carry and the sum of a half adder both be 1?',
    [['Input pair', 0, 3, 2, ['00', '01', '10', '11']]],
  ],
  [
    'buffer',
    'Stack or queue',
    'Remove one item at a time from a row of arrivals.',
    'Which policy serves the oldest item first? Try changing the line length.',
    [
      ['Removals', 0, 6, 2],
      ['Policy', 0, 1, 0, ['Queue', 'Stack']],
      ['Arrivals', 1, 6, 6],
    ],
  ],
  [
    'sort',
    'Insertion sort',
    'Grow a sorted prefix, one insertion at a time.',
    'Compare the shift counts for increasing and decreasing input.',
    [
      ['Insertions', 0, 6, 2],
      ['Input', 0, 2, 0, ['Mixed', 'Ascending', 'Descending']],
    ],
  ],
  [
    'search',
    'Binary search',
    'Follow the comparisons that shrink a sorted interval.',
    'Try even targets. How does the algorithm establish absence?',
    [
      ['Comparison', 1, 4, 2],
      ['Target', 1, 30, 27],
    ],
  ],
  [
    'graph',
    'Graph traversal',
    'Discover vertices in order of distance from A.',
    'Add the shortcut. Which distances change and which stay fixed?',
    [
      ['Hops from A', 0, 4, 2],
      ['A to E link', 0, 1, 0, ['Off', 'On']],
    ],
  ],
  [
    'cache',
    'Cache simulator',
    'Trace a direct-mapped cache with four slots and four bytes per block.',
    'Try strides 1, 4 and 16. Follow the block stored in slot zero.',
    [
      ['Reads', 0, 12, 5],
      ['Stride in bytes', 1, 16, 1],
    ],
  ],
  [
    'schedule',
    'CPU scheduler',
    'Run two ready tasks in round-robin order with no switching cost.',
    'Find a time slice that minimizes the completion time of the shorter task.',
    [
      ['Elapsed ticks', 0, 10, 4],
      ['Time slice', 1, 7, 2],
      ['Work for A', 1, 9, 7],
    ],
  ],
  [
    'wave',
    'Signal sampler',
    'Sample a cosine over one second and look for aliases.',
    'Set the sample rate to 10 Hz. Compare the dots at 2 and 8 Hz.',
    [
      ['Frequency (Hz)', 1, 15, 3],
      ['Sample rate (Hz)', 2, 30, 10],
    ],
  ],
  [
    'cube',
    '3D projection',
    'Rotate a solid cube and compare two projection models.',
    'Drag the cube. What happens to parallel edges as the camera approaches?',
    [
      ['Yaw (degrees)', 0, 360, 32],
      ['Pitch (degrees)', -80, 80, 24],
      ['Camera distance', 4, 10, 5],
      ['Projection', 0, 1, 0, ['Perspective', 'Orthographic']],
    ],
  ],
  [
    'fit',
    'Line fitting',
    'Fit a line to six observations and inspect its residuals.',
    'Try to minimize the mean squared error. Does a line through one point always help?',
    [
      ['Slope × 10', 0, 24, 10],
      ['Intercept', -3, 5, 1],
    ],
  ],
  ...experiments,
].map(([id, title, summary, challenge, controls]) => ({
  id,
  title,
  summary,
  challenge,
  is3D: ['cube', 'descent3d'].includes(id),
  controls,
  initial: controls.map((c) => c[3]),
}))

export function search(target, step) {
  let lo = 0,
    hi = 14,
    mid,
    n = 0
  while (lo <= hi) {
    mid = Math.floor((lo + hi) / 2)
    const value = 2 * mid + 1
    const found = value === target
    const left = value > target
    const absent = !found && (left ? mid === lo : mid === hi)
    if (++n === step || found || absent) return { lo, hi, mid, value, n, found, absent, left }
    if (left) hi = mid - 1
    else lo = mid + 1
  }
}
export function insert(passes, mode) {
  const a = [5, 3, 7, 1, 6, 2, 4]
  if (mode) a.sort((x, y) => (mode === 1 ? x - y : y - x))
  let shifts = 0
  for (let i = 1; i <= passes; i++) {
    let v = a[i],
      j = i
    while (j > 0 && a[j - 1] > v) {
      a[j] = a[j - 1]
      j--
      shifts++
    }
    a[j] = v
  }
  return { a, shifts }
}
export function bfs(shortcut) {
  const edges = [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 3],
    [2, 4],
    [3, 5],
    [4, 5],
    [5, 6],
  ]
  if (shortcut) edges.push([0, 4])
  const dist = [0],
    q = [0],
    parent = []
  for (const v of q) {
    for (const [a, b] of edges) {
      const w = a === v ? b : b === v ? a : -1
      if (w >= 0 && dist[w] === undefined) {
        dist[w] = dist[v] + 1
        parent[w] = v
        q.push(w)
      }
    }
  }
  return { edges, dist, parent }
}
export function cache(reads, stride) {
  const slots = Array(4).fill(null)
  let hits = 0,
    slot,
    address,
    hit
  for (let i = 0; i < reads; i++) {
    address = i * stride
    const block = Math.floor(address / 4)
    slot = block % 4
    hit = slots[slot] === block
    if (hit) hits++
    slots[slot] = block
  }
  return { slots, hits, slot, address, hit }
}
export function schedule(quantum, a) {
  const remain = [a, 10 - a],
    timeline = []
  while (remain.some(Boolean)) {
    for (const job of [0, 1]) {
      const duration = Math.min(quantum, remain[job])
      remain[job] -= duration
      for (let i = 0; i < duration; i++) timeline.push(job)
    }
  }
  return timeline
}
export const samples = [2, 4, 4, 7, 7, 10]
export function mse(slope, b) {
  return samples.reduce((sum, y, i) => sum + (y - slope * (i + 1) - b) ** 2, 0) / samples.length
}
export function project(yaw, pitch, distance, ortho) {
  const a = (yaw * Math.PI) / 180,
    b = (pitch * Math.PI) / 180
  const points = Array.from({ length: 8 }, (_, i) => {
    const x = i & 1 ? 1 : -1,
      y = i & 2 ? 1 : -1,
      z = i & 4 ? 1 : -1
    const X = x * Math.cos(a) + z * Math.sin(a),
      Z = z * Math.cos(a) - x * Math.sin(a)
    const Y = y * Math.cos(b) - Z * Math.sin(b),
      depth = Z * Math.cos(b) + y * Math.sin(b)
    const scale = ortho ? 85 : 310 / (distance + depth)
    return [400 + scale * X, 158 + scale * Y, depth]
  })
  const faces = [
    [0, 1, 3, 2],
    [4, 5, 7, 6],
    [0, 2, 6, 4],
    [1, 3, 7, 5],
    [0, 1, 5, 4],
    [2, 3, 7, 6],
  ]
  return faces
    .map((f, i) => ({
      vertices: f.map((k) => points[k]),
      i,
      z: f.reduce((s, k) => s + points[k][2], 0),
    }))
    .sort((a, b) => b.z - a.z)
}
