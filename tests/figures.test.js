import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { lessons } from '../src/catalog.js'
import { figures } from '../src/figures/index.js'
import { figureNotes } from '../src/figures/model.js'

function* combinations(controls, values = []) {
  if (values.length === controls.length) {
    yield values
    return
  }
  const control = controls[values.length]
  for (let i = control.min; i <= control.max; i += control.step)
    yield* combinations(controls, [...values, i])
}
test('Each diagram has an accessible, finite result over all permitted inputs', () => {
  let cases = 0
  const titles = new Set()
  const tones = new Set(['mint', 'gray', 'purple', 'pink', 'gold'])
  for (const [id, model] of Object.entries(figures)) {
    assert.ok(
      lessons.some((l) => l.slug === id),
      id,
    )
    assert.ok(!titles.has(model.title), id)
    titles.add(model.title)
    assert.ok(model.question.length > 30, id)
    assert.ok(figureNotes(model).includes(model.title))
    const distinct = new Set()
    for (const c of model.controls) {
      assert.ok(
        c.min <= c.start && c.start <= c.max && c.step > 0 && (c.start - c.min) % c.step === 0,
        id,
      )
      assert.equal((c.max - c.min) % c.step, 0, id)
    }
    for (const args of combinations(model.controls)) {
      const here = id + ' ' + args
      const { headline, explanation, chart } = model.compute(...args)
      assert.ok(headline && explanation && chart.alt, here)
      const text = headline + explanation + chart.alt
      assert.ok(!/NaN|Infinity|undefined|\[object Object\]/.test(text), here + ' ' + text)
      distinct.add(text)
      if (chart.type === 'grid') {
        assert.ok(chart.rows.length > 0)
        for (const [name, ...cells] of chart.rows) {
          assert.ok(name && cells.length > 0, here)
          for (const [cell, color = 'gray'] of cells)
            assert.ok(String(cell).length && tones.has(color), here)
        }
      } else if (chart.type === 'network') {
        for (const [name, x, y, color = 'purple'] of chart.nodes)
          assert.ok(name && x >= 22 && x <= 338 && y >= 22 && y <= 168 && tones.has(color), here)
        for (const [a, b, color = 'gray'] of chart.edges) {
          assert.ok(a !== b && chart.nodes[a] && chart.nodes[b] && tones.has(color), here)
        }
      } else if (chart.type === 'bars') {
        assert.ok(chart.max > 0, here)
        for (const [label, value, color = 'purple'] of chart.rows)
          assert.ok(
            label && value >= 0 && value <= chart.max + 1e-9 && tones.has(color),
            here + ' ' + label + ' ' + value,
          )
      } else if (chart.type === 'plot') {
        const [[x0, x1], [y0, y1]] = [chart.x, chart.y]
        assert.ok(x0 <= 0 && x1 > 0 && y0 <= 0 && y1 > 0, here)
        for (const [x, y] of [...chart.dots, ...chart.lines.flatMap(([points]) => points)])
          assert.ok(
            x >= x0 - 1e-8 && x <= x1 + 1e-8 && y >= y0 - 1e-8 && y <= y1 + 1e-8,
            here + ' (' + x + ',' + y + ')',
          )
        for (const [, , color = 'mint'] of chart.dots) assert.ok(tones.has(color), here)
        for (const [, color = 'purple'] of chart.lines) assert.ok(tones.has(color), here)
      } else assert.equal(chart.type, 'overlap')
      cases++
    }
    assert.ok(distinct.size > 1, id)
  }
  console.log(titles.size, 'interactive diagrams,', cases, 'input combinations')
})

test('First year figures distinguish overlap, implication, graph cycles, signal edges and grid boundaries', () => {
  for (let n = 0; n <= 14; n++) assert.equal(figures.sets.compute(n).chart.left, 17 - n)
  for (let p = 0; p < 2; p++)
    for (let q = 0; q < 2; q++)
      assert.equal(figures.logic.compute(p, q).headline.includes('fails'), !!p && !q)
  assert.equal(figures.counting.compute(1, 1).headline, '6 tags out of 9')
  assert.ok(figures.graphs.compute(4).headline.startsWith('2 connected groups'))
  assert.ok(figures.relations.compute(3).headline.startsWith('Bijective'))
  for (let n = 0; n < 32; n++) assert.equal(parseInt(figures.binary.compute(n).headline, 2), n)
  assert.equal(figures['state-circuit'].compute(5).headline, '1 rising edge')
  assert.match(figures.markup.compute(0).headline, /8 descendants/)
  assert.match(figures.layout.compute(979, 1).headline, /^2 columns/)
  assert.match(figures.layout.compute(980, 1).headline, /^3 columns/)
  assert.equal(figures.http.compute(1).headline, 'Show an empty schedule')
})

test('Instruction, memory, scheduling and resource diagrams honor the worked boundaries', () => {
  const run = (id, ...args) => figures[id].compute(...args)
  assert.match(run('instructions', 3, 5).headline, /memory\[80\] = 12/)
  assert.match(run('instructions', 4, 5).headline, /memory\[80\] = 17/)
  assert.deepEqual(
    run('cache-lines', 22)
      .chart.rows.at(-1)
      .slice(1)
      .map((t) => t[0]),
    ['M', 'H', 'M', 'M', 'M', 'H'],
  )
  assert.equal(run('pipelines', 1).chart.rows[2][7][0], 'W')
  assert.match(run('branches-cpu', -3, 1).headline, /104/)
  assert.match(run('branches-cpu', -3, 0).headline, /116/)
  assert.deepEqual(
    run('cycles', 6).chart.rows.map((r) => r[1]),
    [8.8, 7.6],
  )
  assert.deepEqual(
    run('bytes', 2, 4)
      .chart.rows[1].slice(1)
      .map((t) => t[0]),
    ['41', 'C3', 'A9', 'E6', 'B0', 'B4'],
  )
  for (let path = 0; path < 4; path++) assert.match(run('ownership', path, 1).headline, /Zero/)
  assert.equal(
    run('scheduling', 2)
      .chart.rows.at(-1)
      .slice(1)
      .map((t) => t[0])
      .join(''),
    'AABBCAABA',
  )
  assert.deepEqual(
    run('virtual', 30)
      .chart.rows.at(-1)
      .slice(1)
      .map((t) => t[0]),
    [126, 127, 48, 49],
  )
  assert.equal(run('storage', 40, 0).chart.rows[1][1], 1)
  assert.equal(run('storage', 41, 0).chart.rows[1][1], 2)
  assert.match(run('processes', 1, 6).headline, /Shared = 1/)
  assert.match(run('processes', 0, 6).headline, /Shared = 2/)
  assert.match(run('io-wait', 5).headline, /8 ms · save 4/)
})

test('Network delays, queue outcomes, joined rows and release routing match independent cases', () => {
  const run = (id, ...args) => figures[id].compute(...args)
  assert.match(run('delay', 1500).headline, /9\.5 ms/)
  assert.equal(run('paths', 5).headline, 'Both routes · 7 ms')
  assert.equal(run('windows', 10, 40).chart.rows[1][1], 2)
  assert.deepEqual(
    run('queues-network', 2)
      .chart.rows.at(-1)
      .slice(1)
      .map((t) => t[0]),
    [0, 2, 3, '×', 4, 0],
  )
  assert.match(run('keys', 0, 0).headline, /duplicate/)
  assert.match(run('keys', 1, 1).headline, /Accept/)
  assert.match(run('keys', 2, 0).headline, /parent/)
  for (const [mode, count] of [3, 4, 3, 1].entries())
    assert.equal(parseInt(run('joins', mode).headline), count)
  assert.equal(run('indexes', 80, 230).headline, '5 cold reads')
  assert.match(run('transactions', 0, 1).headline, /1 remaining \+ 2 booked = 3/)
  assert.equal(run('normalization', 0, 1).chart.rows[2][1][0], 'Old')
  assert.match(run('grouping', 0, 50).headline, /2 of 4/)
  assert.match(run('grouping', 1, 30).explanation, /NULL/)
  assert.match(run('delivery', 0, 1).headline, /missing/)
  assert.match(run('delivery', 1, 1).headline, /found/)
})

test('A projection minimizes distance, both composite triangles preserve relative area and the aliased samples coincide', () => {
  const run = (id, ...args) => figures[id].compute(...args)
  for (const order of [0, 1])
    for (const s of [1, 2, 3]) {
      const [a, b] = run('composition', order, s).chart.dots
      assert.equal((a[0] * b[1] - a[1] * b[0]) / 2, s)
    }
  assert.match(run('inverse', 3, 1).headline, /30$/)
  const distances = Array.from({ length: 31 }, (_, i) => run('projection', i).chart.dots[1]).map(
    ([x, y]) => Math.hypot(x - 6, y - 2),
  )
  assert.equal(distances.indexOf(Math.min(...distances)), 20)
  assert.match(run('period', 4, 25).headline, /1200 rpm/)
  assert.match(run('alias', 8).headline, /5 of 5/)
  assert.match(run('alias', 10).headline, /2 of 6/)
})

test('Conditioning, expectation, variance, independent repeats and base rates use their own denominators', () => {
  const run = (id, ...args) => figures[id].compute(...args)
  for (const [d, count] of [3, 4, 2].entries())
    assert.match(run('outcomes', d).headline, new RegExp(count + '/9'))
  assert.match(run('conditional', 0, 36).headline, /40%/)
  assert.match(run('conditional', 1, 36).headline, /60%/)
  assert.match(run('expectation', 60).headline, /2\.5 ms/)
  assert.equal(run('sampling', 3, 0).chart.rows[0][1], 2)
  assert.match(run('variance', 10, 0).headline, /9 s²/)
  assert.match(run('variance', 10, 1).headline, /12 s²/)
  assert.deepEqual(
    run('bayes', 1, 3).chart.rows.map((row) => row[1]),
    [90, 297],
  )
})

test('Every reservation schedule, wait cycle, quorum boundary, pause, fit and penalty crossover agree with the exercises', () => {
  const run = (id, ...args) => figures[id].compute(...args)
  assert.match(run('parsing', 1).headline, /20$/)
  const oversold = (mode) =>
    Array.from({ length: 6 }, (_, i) => run('interleave', i, mode)).filter((r) =>
      r.headline.endsWith('= 2'),
    )
  assert.equal(oversold(0).length, 4)
  assert.equal(oversold(1).length, 0)
  assert.match(run('deadlock', 3).headline, /Circular wait/)
  assert.match(run('retries', 2, 0).headline, /1 print job/)
  assert.match(run('retries', 2, 1).headline, /3 print jobs/)
  for (let w = 1; w <= 5; w++)
    for (let r = 1; r <= 5; r++) {
      const shared = run('quorum', w, r)
        .chart.rows[3].slice(1)
        .filter((c) => c[0] === 'Yes').length
      assert.equal(shared, Math.max(0, w + r - 5))
    }
  assert.deepEqual(
    run('backpressure', 0, 7)
      .chart.rows[2].slice(1)
      .map((c) => c[0]),
    [4, 8, 12, 4, 8, 12, 4],
  )
  assert.match(run('prediction', 5, 25).headline, /1\.5$/)
  assert.deepEqual(
    run('regularization', 3).chart.rows.map((r) => r[1]),
    [1.75, 1.75],
  )
})

test('Every reading has its own editable example or adjustable diagram', () => {
  for (const l of lessons) {
    const content = readFileSync('lessons/' + l.course.id + '/' + l.slug + '.md', 'utf8')
    assert.equal(!!figures[l.slug], !content.split('### Solution')[0].includes('~~~try'), l.slug)
  }
  assert.equal(Object.keys(figures).length, 68)
})

test('Graph costs, aggregate writes and simulated timer intervals include the equality cases', () => {
  const run = (id, ...args) => figures[id].compute(...args)
  assert.match(run('shortest', -6).headline, /-1$/)
  assert.match(run('shortest', -3).explanation, /Both paths/)
  assert.match(run('shortest', -2).headline, /2$/)
  assert.deepEqual(
    run('amortized', 9).chart.rows.map((row) => row[1]),
    [24, 45],
  )
  assert.match(run('dag', 4, 3).headline, /day 9 · A → B/)
  assert.match(run('dag', 3, 3).headline, /two critical paths/)
  assert.match(run('dag', 1, 6).headline, /day 11 · A → C/)
  assert.match(run('timers', 1, 750).headline, /187 · period = 752/)
  assert.match(run('timers', 0, 750).headline, /Outside/)
  assert.match(run('interrupts', 12).headline, /30 µs · within/)
  assert.match(run('interrupts', 14).headline, /38 µs · within/)
  assert.match(run('interrupts', 16).headline, /40 µs · deadline unproven/)
})

test('Whole-session measurements, queue bounds, planning states and the value of information match the case data', () => {
  const run = (id, ...args) => figures[id].compute(...args)
  assert.deepEqual(
    run('throughput', 6)
      .chart.rows.at(-1)
      .slice(1)
      .map((x) => x[0]),
    [1, 2, 3, 2, 1, 1],
  )
  assert.match(run('throughput', 6).headline, /^10 job-seconds/)
  for (const [r, n] of [
    [30, 0],
    [50, 0],
    [60, 100],
    [70, 200],
  ])
    assert.equal(parseInt(run('capacity', r).headline), n)
  assert.match(run('warmup', 8).headline, /B saves 30/)
  assert.match(run('warmup', 9).headline, /Equal/)
  assert.match(run('warmup', 10).headline, /A saves 30/)
  assert.deepEqual(
    run('batching', 15)
      .chart.rows.at(-1)
      .slice(1)
      .map((c) => c[0]),
    [28, 24, 20, 16],
  )
  assert.match(run('batching', 10).explanation, /meets/)
  assert.match(run('batching', 11).explanation, /misses/)
  assert.match(run('state', 0, 5).headline, /pruned/)
  assert.match(run('state', 1, 5).headline, /Goal/)
  for (const [i, n] of [7, 3 + 2 * Math.SQRT2, 5].entries())
    assert.equal(run('heuristics', i).chart.rows[1][1], n)
  assert.match(run('uncertainty', 25, 90).headline, /saves 0.5/)
  assert.match(run('uncertainty', 25, 120).headline, /Equal/)
})

test('The capstone distinguishes paired effects, inclusive limits, assistance, stopping and timeouts', () => {
  const run = (id, ...args) => figures[id].compute(...args)
  for (let n = 90; n < 100; n++)
    for (let finding = 0; finding < 4; finding++)
      assert.equal(run('requirements', n, finding).headline.startsWith('Meets'), n >= 95 && !finding)
  assert.match(run('experiments', 11, 0).headline, /2 min · 1 negative/)
  assert.match(run('experiments', 11, 1).headline, /2 min · 0 negative/)
  for (const [limit, list] of [
    [32, 'P'],
    [40, 'P'],
    [48, 'P, R'],
    [64, 'P, R, S'],
    [80, 'P, R, S, T'],
  ])
    assert.equal(run('tradeoffs', limit).headline, 'Frontier · ' + list)
  assert.equal(run('user-study', 0, 64, 1).headline, 'Unassisted success')
  assert.equal(run('user-study', 0, 81, 1).headline, 'Assisted success')
  assert.equal(run('user-study', 0, 120, 0).headline, 'Unassisted success')
  assert.equal(run('user-study', 0, 121, 0).headline, 'Timeout')
  assert.equal(run('user-study', 1, 110, 1).headline, 'Incorrect selection')
  assert.equal(run('user-study', 2, 80, 0).headline, 'Voluntary stop')
})
