// Recreate the numerical lesson checks from their stated inputs. Do not read
// answers, computed lab outputs or explanations when deriving the reference.
import test from 'node:test'
import assert from 'node:assert/strict'
import { lessonById } from '../src/catalog.js'

const sum = (xs) => xs.reduce((total, x) => total + x, 0)
const mean = (xs) => sum(xs) / xs.length
const indices = (n) => Array.from({ length: n }, (_, i) => i)
const count = (xs, predicate) => xs.filter(predicate).length
const distinct = (xs) => new Set(xs).size
const dot = (a, b) => sum(a.map((v, i) => v * b[i]))
const steps = (n) => (n === 0 ? 1 : n < 0 ? 0 : steps(n - 1) + steps(n - 2))

function gate(events) {
  let ready = false,
    opened = 0
  for (const event of events) {
    if (event === 'coin') ready = true
    else if (ready) {
      opened++
      ready = false
    }
  }
  return opened
}

function misses(requests, capacity) {
  const recent = []
  let total = 0
  for (const page of requests) {
    const i = recent.indexOf(page)
    if (i < 0) total++
    else recent.splice(i, 1)
    recent.push(page)
    if (recent.length > capacity) recent.shift()
  }
  return total
}

function toggles(readings) {
  let on = false,
    switches = 0
  for (const x of readings) {
    const next = on ? x > 26 : x >= 30
    if (next !== on) switches++
    on = next
  }
  return switches
}

// Exhaustive checks avoid relying on a particular scheduling or packing algorithm.
function subsets(items) {
  return items.reduce((all, item) => [...all, ...all.map((xs) => [...xs, item])], [[]])
}
const feasible = subsets([
  [0, 3],
  [1, 2],
  [2, 4],
  [4, 5],
]).filter((talks) => talks.every(([start], i) => !i || start >= talks[i - 1][1]))
const affordable = subsets([
  [4, 7],
  [3, 5],
  [3, 5],
]).filter((items) => sum(items.map((pair) => pair[0])) <= 6)
const depths = [0.8, 0.6, 0.6, 0.9, 0.2]
const readings = [1, 1, 5, 5]
const dice = [1, 2, 3, 4, 5, 6]
const double = (x) => 2 * x
const maker = (x) => (y) => x + y

const answers = {
  // Year 1
  values: (6 + 4) * 2,
  branches: 20 > 20 ? 0 : 4,
  loops: sum(indices(5).slice(1)),
  functions: double(double(3) + 1),
  types: Number('12') + Number('3') * 2,
  debugging: sum(indices(8)) - sum(indices(7)),
  sets: 14 + 9 - 4,
  logic: count([2, 4, 6, 8, 10], (x) => x % 4 !== 0),
  counting: 6 * 5 * 4,
  graphs: sum([3, 3, 2, 2, 2]) / 2,
  relations: 2 ** 4,
  induction: 4 + 11 * 3,
  binary: 0b1101,
  boolean: count(indices(4), (x) => ((x >> 1) | (x & 1)) !== ((x >> 1) ^ (x & 1))),
  adder: (1 + 1 + 1) % 2,
  registers: (6 + 5) % 8,
  multiplexers: Math.ceil(Math.log2(8)),
  'state-circuit': gate(['coin', 'coin', 'push', 'push', 'coin', 'push']),
  arrays: 120 + 8 * 5,
  stacks: [3, 6, 9].reverse()[1],
  queues: (5 + 4) % 7,
  trees: [6, 3, 4].length, // root, left child, then its right child
  links: 7 - 1,
  maps: distinct([7, 12, 17, 4, 12].filter((k) => k % 5 === 2)),
  growth: 12 * 11,
  bisection: Math.floor((2 + 7) / 2),
  sorting: count([1, 3, 5, 7, 9], (n) => n > 4),
  bfs: ['A', 'C', 'E'].length - 1,
  recursion: indices(6).length, // 5 through 0 inclusive
  merge: count([1, 2, 3], (x) => x < 4),
  markup: 5 * 2,
  layout: (940 - 2 * 20) / 3,
  events: [2, 3, null, 4].reduce((v, x) => (x === null ? 0 : v + x), 0),
  async: 80 + 140,
  http: count([200, 404, 200, 503, 200], (x) => x === 200),
  forms: 5 - (4 - 1),

  // Year 2
  instructions: 40 + 5 * 4,
  signed: 0b1110 - 2 ** 4,
  'cache-lines': distinct([0, 3, 4, 7, 8].map((address) => Math.floor(address / 4))),
  pipelines: 4 + (10 - 1),
  'branches-cpu': 200 + 4 + 5 * 4,
  cycles: ((8e6 * 1.5) / 2e9) * 1000,
  bytes: Buffer.byteLength('éééAB', 'utf8'),
  endian: Buffer.from([9, 3]).readUInt16LE(),
  lifetime: 3 - 1,
  streams: (7 + 12) % 6,
  alignment: Math.ceil((4 + 1 + 1) / 4) * 4,
  ownership: 17 - 12,
  scheduling: 2 + 2 + 2, // A, B, A
  virtual: 390 % 128,
  replacement: misses('ABACB', 2),
  storage: Math.ceil(4097 / 1024),
  processes: 4 + 2,
  'io-wait': 2 + Math.max(5, 7) + 1,
  delay: ((2000 * 8) / 4e6) * 1000 + 5,
  paths: Math.min(3 + 8, 5 + 2 + 2, 10),
  sequence: indices(13).find((n) => n > 5 && n < 9),
  windows: 5000 / (50 / 1000),
  framing: 3001 + Math.ceil(3001 / 1000) * 20,
  'queues-network': (5 - 1) * 3,
  keys: 1 * 4,
  joins: sum([3, 0, 0, 2].map((n) => Math.max(1, n))),
  indexes: 8 * 16,
  transactions: 14 - 6 + (9 + 6),
  normalization: 17 - 1,
  grouping: count([0, 1, 2, 2, 5], (n) => n >= 2),
  contracts: Math.min(8, 5 + 4),
  tests: count([9, 10, 11, 19, 20, 21], (n) => n >= 10 && n <= 20),
  cohesion: 4 * 3,
  delivery: 3 + Math.max(4, 6),
  invariants: 3 ** 3,
  dependencies: distinct(['planner', 'formatter', 'view', 'view']),

  // Year 3
  vectors: 2 - 3 + 7,
  dot: dot([2, -1, 3], [4, 5, 2]),
  matrices: dot([2, 1], [2, 5]),
  composition: 6 * 3 * 2,
  inverse: (30 - 2) / 4,
  projection: dot([8, 4], [1, 1]) / dot([1, 1], [1, 1]),
  outcomes: sum(dice.map((a) => count(dice, (b) => a + b === 7))),
  conditional: (6 / 40) * 100,
  expectation: (80 * 1 + 20 * 11) / 100,
  sampling: 12 / Math.sqrt(144),
  variance: mean(readings.map((x) => (x - mean(readings)) ** 2)),
  bayes: (30 / (30 + 20)) * 100,
  period: 1000 / 50,
  alias: Math.abs(9 - 12),
  quantize: 2 ** 6,
  filter: mean([1, 3, 5, 7, 9].slice(-4)),
  convolution: dot([1, 2, 1], [4, 3, 2]),
  spectra: 1024 / 256,
  automata: count([...'1101011'], (x) => x === '1'),
  tokens: '(123 + 4) * 6'.match(/\d+|[()+*]/g).length,
  parsing: 7 + 2 * (5 - 1),
  scope: maker(5)(7),
  'types-language': count(
    [
      [1, 2],
      ['1', 2],
      [0, -3],
      [true, 2],
    ],
    (xs) => xs.every((x) => typeof x === 'number'),
  ),
  bytecode: 9 - 2 * 3,
  interleave: [10, 10, 10].map((x) => x + 1).at(-1),
  deadlock: ['A', 'B', 'C'].length, // D waits without a path back to D
  clocks: Math.max(11, 7) + 1,
  retries: distinct([4, 8, 4, 9, 8, 8]),
  quorum: Math.max(0, 5 + 4 - 7),
  backpressure: 90 / (50 - 35),
  prediction: 3 * 8 + 4,
  loss: mean([-2, 0, 4].map(Math.abs)),
  descent: 7 - 0.25 * 2 * (7 - 3),
  evaluation: (25 - 5) * 4,
  classification: (18 / (18 + 12)) * 100,
  regularization: 6 + 0.25 * 4 ** 2,

  // Year 4
  greedy: Math.max(...feasible.map((xs) => xs.length)),
  dynamic: steps(6),
  shortest: Math.min(9, 4 + 6, 3 + 4),
  amortized: sum([1, 2, 4, 8]),
  knapsack: Math.max(...affordable.map((xs) => sum(xs.map((pair) => pair[1])))),
  dag: 4 + Math.max(6, 8) + 3,
  spaces: -1 + 8 - 2,
  perspective: (200 * 3) / 12,
  raster: count(depths, (z, i) => z < Math.min(1, ...depths.slice(0, i))),
  lighting: 100 * dot([0, 1, 0], [0, 0.6, 0.8]),
  barycentric: dot([4, 8, 16], [0.25, 0.25, 0.5]),
  clipping: 2 + ((14 - 2) * (4 - 1)) / (7 - 1),
  timers: (20000 * 8) / 1000,
  debounce: '10110111'.indexOf('111') + 3,
  duty: (7 / 20) * 100,
  hysteresis: toggles([30, 29, 27, 26, 28, 31]),
  interrupts: 40 - 18 - 4 - 7,
  calibration: 10 + ((420 - 100) * (30 - 10)) / (500 - 100),
  throughput: 40 * 0.3,
  tails: Math.ceil(40 * 0.95),
  speedup: 1 / 0.25,
  capacity: 100 / (60 - 40),
  warmup: mean([100, 20, 20, 20, 20]),
  batching: (12 + 3 * 6) / 6,
  state: 15 * 2 * 2,
  heuristics: 6 + Math.abs(7 - 2) + Math.abs(6 - 4),
  minimax: Math.max(Math.min(8, 2), Math.min(4, 6)),
  returns: 4 + 2 * 0.5 + 12 * 0.5 ** 2,
  uncertainty: (5 * 60 + 15 * 40) / 100,
  bellman: Math.max(1 + 0.5 * 12, 5 + 0.5 * 6),
  requirements: 100 - 95,
  model: (45 * 8) / 60,
  experiments: mean([8, 15, 22].map((x, i) => x - [5, 12, 19][i])),
  communication: 2 * 3 * 5,
  tradeoffs: count([32, 48, 64, 80], (x) => x <= 64),
  'user-study': (5 / 8) * 100,
}

test('All 144 lesson checks match separately worked results from the stated inputs', () => {
  assert.deepEqual(Object.keys(answers).sort(), Object.keys(lessonById).sort())
  for (const [slug, expected] of Object.entries(answers)) {
    const lesson = lessonById[slug]
    assert.equal(lesson.answer, expected, slug + ' — ' + lesson.question)
  }
})
