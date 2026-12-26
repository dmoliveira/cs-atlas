import { lessonById } from './catalog.js'

// Keep route metadata small. The full investigations load only on the path pages.
export const paths = [
  {
    id: 'weather',
    title: 'Build a weather station',
    art: 24,
    summary: 'Follow a temperature reading from its first line of code to a fan controller.',
    steps: [
      ['Update a sensor reading', 'values', 'loops', 'trace'],
      ['Decode the wire format', 'bytes', 'endian', 'endian'],
      ['Sample a moving signal', 'period', 'alias', 'wave'],
      ['Control the fan', 'calibration', 'hysteresis', 'fan'],
    ],
  },
  {
    id: 'computer',
    title: 'Design a tiny computer',
    art: 25,
    summary:
      'Send a calculation through an adder, a processor and a stack machine. Find the speed limit.',
    steps: [
      ['Fit a result in four bits', 'binary', 'adder', 'bits'],
      ['Overlap instructions', 'instructions', 'pipelines', 'pipeline'],
      ['Compile an expression', 'parsing', 'bytecode', 'expression'],
      ['Test a faster design', 'throughput', 'speedup', 'speed'],
    ],
  },
  {
    id: 'viewer',
    title: 'Create a 3D viewer',
    art: 26,
    summary:
      'Fit a gallery to a screen, decide which panel received a click and project a model into it.',
    steps: [
      ['Size the gallery', 'layout', 'events', 'layout'],
      ['Test hit boundaries', 'contracts', 'tests', 'interval'],
      ['Transform a vertex', 'matrices', 'composition', 'transform'],
      ['Project onto the screen', 'spaces', 'perspective', 'cube'],
    ],
  },
  {
    id: 'bikes',
    title: 'Forecast bike rentals',
    art: 27,
    summary:
      'Turn rental events into a demand estimate. Test how often a station would run out of bikes.',
    steps: [
      ['Reconstruct a station queue', 'queues', 'maps', 'buffer'],
      ['Include quiet stations', 'joins', 'grouping', 'join'],
      ['Fit a demand model', 'prediction', 'loss', 'fit'],
      ['Test a refill policy', 'experiments', 'tradeoffs', 'shuttle'],
    ],
  },
  {
    id: 'delivery',
    title: 'Plan a delivery route',
    art: 28,
    summary:
      'Compare shortcuts, travel times and uncertain delays before planning a route through a city.',
    steps: [
      ['Draw the road network', 'graphs', 'relations', 'graph'],
      ['Price the shortcuts', 'paths', 'delay', 'route'],
      ['Estimate delay risk', 'conditional', 'expectation', 'dice'],
      ['Guide a grid search', 'state', 'heuristics', 'path'],
    ],
  },
  {
    id: 'print',
    title: 'Run a print queue',
    art: 29,
    summary: 'Sort incoming jobs, divide time fairly and choose what to finish before a deadline.',
    steps: [
      ['Order arriving jobs', 'sorting', 'merge', 'sort'],
      ['Give each job a turn', 'scheduling', 'io-wait', 'schedule'],
      ['Protect the job counter', 'interleave', 'deadlock', 'race'],
      ['Allocate a print budget', 'greedy', 'knapsack', 'pack'],
    ],
  },
].map((p) => ({
  ...p,
  steps: p.steps.map(([title, first, second, lab], i) => ({
    number: i + 1,
    title,
    lab,
    key: p.id + '/' + (i + 1),
    course: lessonById[first].course,
    lessons: [lessonById[first], lessonById[second]],
  })),
}))

export function stepCount(s, step) {
  return step.lessons.filter((l) => s.completed[l.slug]).length + Number(s.pathChecks.includes(step.key))
}
export function pathCount(s, p) {
  return p.steps.reduce((sum, step) => sum + stepCount(s, step), 0)
}
export function resumeStep(s, p) {
  return p.steps.find((step) => stepCount(s, step) < 3) || p.steps[0]
}
// Only link back to a path if this lesson or lab really belongs to it.
export function pathContext(query, kind, id) {
  const pathId = new URLSearchParams(query).get('path')
  const path = paths.find((p) => p.id === pathId)
  const step = path?.steps.find((step) =>
    kind === 'lab' ? step.lab === id : step.lessons.some((l) => l.slug === id),
  )
  return step ? { path, step } : null
}
