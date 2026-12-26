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
