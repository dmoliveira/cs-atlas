import assert from 'node:assert/strict'
import test from 'node:test'
import { lessons, lessonById } from '../src/catalog.js'
import { drills } from '../src/drills.js'
import { blank, drillLink, drillCount, matchAnswer, parseBackup, variants, merge } from '../src/study.js'

// Expected values worked separately from the generator expressions, in variation order.
const keys = {
  values: [8, 10, 12, 14],
  branches: [25, 28, 27, 30],
  loops: [4, 8, 16, 32],
  functions: [13, 22, 31, 40],
  types: [35, 45, 55, 65],
  debugging: [8, 10, 12, 14],
  sets: [1, 2, 3, 4],
  logic: [1, 2, 3, 4],
  counting: [10, 15, 21, 28],
  graphs: [6, 10, 15, 21],
  relations: [9, 27, 81, 243],
  induction: [21, 26, 31, 36],
  binary: [17, 20, 23, 26],
  boolean: [3, 7, 15, 31],
  adder: [1, 2, 3, 4],
  registers: [3, 7, 8, 12],
  multiplexers: [4, 8, 16, 32],
  'state-circuit': [3, 4, 5, 6],
  arrays: [5, 7, 9, 11],
  stacks: [40, 30, 20, 10],
  queues: [0, 1, 2, 3],
  trees: [2, 4, 8, 16],
  links: [4, 5, 6, 7],
  maps: [2, 3, 4, 5],
  growth: [18, 32, 50, 72],
  bisection: [4, 5, 6, 7],
  sorting: [5, 4, 3, 2],
  bfs: [9, 8, 7, 6],
  recursion: [4, 5, 6, 7],
  merge: [7, 9, 11, 13],
  markup: [8, 10, 12, 14],
  layout: [384, 516, 648, 780],
  events: [4, 8, 16, 32],
  async: [65, 70, 75, 80],
  http: [72, 84, 96, 108],
  forms: [2, 3, 4, 5],
  instructions: [112, 116, 120, 124],
  signed: [-7, -6, -5, -4],
  'cache-lines': [2, 3, 4, 5],
  pipelines: [11, 12, 13, 14],
  'branches-cpu': [76, 72, 68, 64],
  cycles: [6, 8, 10, 12],
  bytes: [9, 10, 11, 12],
  endian: [266, 522, 778, 1034],
  lifetime: [4, 5, 6, 7],
  streams: [1, 2, 3, 4],
  alignment: [1, 3, 7, 15],
  ownership: [2, 3, 4, 5],
  scheduling: [4, 7, 10, 13],
  virtual: [3, 4, 5, 6],
  replacement: [6, 9, 12, 15],
  storage: [502, 492, 482, 472],
  processes: [7, 9, 11, 13],
  'io-wait': [4, 3, 2, 1],
  delay: [5, 6, 7, 8],
  paths: [6, 5, 4, 3],
  sequence: [13, 23, 33, 43],
  windows: [1000, 2000, 3000, 4000],
  framing: [32, 48, 64, 80],
  'queues-network': [6, 12, 20, 30],
  keys: [9, 12, 15, 18],
  joins: [8, 11, 14, 17],
  indexes: [2, 3, 4, 5],
  transactions: [46, 45, 44, 43],
  normalization: [12, 16, 20, 24],
  grouping: [5, 4, 3, 2],
  contracts: [2, 3, 4, 5],
  tests: [9, 12, 15, 18],
  cohesion: [8, 9, 10, 11],
  delivery: [12, 13, 14, 15],
  invariants: [4, 8, 16, 32],
  dependencies: [4, 5, 6, 7],
  vectors: [4, 6, 8, 10],
  dot: [-6, -3, 0, 3],
  matrices: [7, 8, 9, 10],
  composition: [12, 15, 18, 21],
  inverse: [3, 4, 5, 6],
  projection: [3, 4, 5, 6],
  outcomes: [6, 10, 15, 21],
  conditional: [10, 20, 30, 40],
  expectation: [10, 8, 6, 4],
  sampling: [2, 3, 4, 5],
  variance: [1, 4, 9, 16],
  bayes: [20, 40, 60, 80],
  period: [16, 20, 24, 28],
  alias: [1, 2, 3, 4],
  quantize: [32, 16, 8, 4],
  filter: [5, 6, 7, 8],
  convolution: [-1, 1, 3, 5],
  spectra: [8, 12, 16, 20],
  automata: [4, 6, 8, 10],
  tokens: [7, 9, 11, 13],
  parsing: [2, 4, 6, 8],
  scope: [6, 8, 10, 12],
  'types-language': [2, 3, 4, 5],
  bytecode: [14, 11, 8, 5],
  interleave: [2, 3, 4, 5],
  deadlock: [6, 7, 8, 9],
  clocks: [8, 9, 10, 11],
  retries: [8, 10, 12, 14],
  quorum: [3, 4, 5, 6],
  backpressure: [15, 30, 45, 60],
  prediction: [5, 7, 9, 11],
  loss: [2, 3, 4, 5],
  descent: [9, 8, 7, 6],
  evaluation: [45, 40, 35, 30],
  classification: [20, 40, 60, 80],
  regularization: [6, 11, 18, 27],
  greedy: [3, 4, 5, 6],
  dynamic: [5, 8, 13, 21],
  shortest: [11, 10, 9, 8],
  amortized: [3, 7, 15, 31],
  knapsack: [8, 9, 10, 11],
  dag: [8, 9, 10, 11],
  spaces: [0, 1, 2, 3],
  perspective: [40, 60, 80, 100],
  raster: [2, 3, 4, 5],
  lighting: [20, 40, 60, 80],
  barycentric: [7, 9, 11, 13],
  clipping: [2, 4, 6, 8],
  timers: [15, 20, 25, 30],
  debounce: [5, 6, 7, 8],
  duty: [20, 30, 40, 50],
  hysteresis: [4, 6, 8, 10],
  interrupts: [39, 34, 29, 24],
  calibration: [14, 18, 22, 26],
  throughput: [300, 400, 500, 600],
  tails: [19, 38, 57, 76],
  speedup: [3, 4, 5, 6],
  capacity: [1, 2, 3, 4],
  warmup: [5, 10, 15, 20],
  batching: [14, 10, 8, 6],
  state: [40, 48, 56, 64],
  heuristics: [11, 12, 13, 14],
  minimax: [3, 4, 5, 6],
  returns: [6, 8, 10, 12],
  uncertainty: [18, 16, 14, 12],
  bellman: [6, 7, 8, 9],
  requirements: [1, 2, 3, 4],
  model: [14, 15, 16, 17],
  experiments: [1, 2, 3, 4],
  communication: [24, 36, 48, 60],
  tradeoffs: [1, 2, 3, 4],
  'user-study': [55, 60, 65, 70],
}
test('Every drill has four distinct explained variations with checked answer keys', () => {
  const questions = new Set()
  assert.deepEqual(
    Object.keys(drills),
    lessons.map((l) => l.slug),
  )
  for (const l of lessons) {
    for (const n of variants) {
      const [q, answer, why] = drills[l.slug](n)
      assert.ok(
        q.length > 35 && why.length > 30 && !/undefined|NaN|Infinity|%\{/.test(q + why),
        l.slug + ' ' + n,
      )
      assert.equal(answer, keys[l.slug][n - 1], q)
      assert.ok(matchAnswer(String(answer), answer))
      questions.add(q)
    }
    assert.equal(new Set(keys[l.slug]).size, 4)
  }
  assert.equal(questions.size, 576)
})
test('Drill progress resumes at the first unfinished variation and merges with older backups', () => {
  const old = blank()
  delete old.drills
  const state = parseBackup(JSON.stringify(old))
  const l = lessonById.values
  assert.equal(drillLink(state, l), 'drill/values/1')
  const a = { ...state, saved: ['drill/values'], drills: ['values/1', 'values/3'] }
  const b = { ...state, drills: ['values/3', 'values/4'] }
  const merged = merge(a, parseBackup(JSON.stringify(b)))
  assert.equal(drillLink(merged, l), 'drill/values/2')
  assert.equal(drillCount(merged, l), 3)
  assert.deepEqual(merged.completed, {})
  assert.deepEqual(parseBackup(JSON.stringify(merged)).saved, ['drill/values'])
  for (const drills of [null, {}, ['x/1'], ['values/0'], ['values/10']])
    assert.throws(() => parseBackup(JSON.stringify({ ...state, drills })))
})
