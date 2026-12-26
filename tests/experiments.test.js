import test from 'node:test'
import assert from 'node:assert/strict'
import { courses } from '../src/catalog.js'
import { labs } from '../src/models.js'
import * as m from '../src/experiments.js'
import demos from '../src/data/demos.json' with { type: 'json' }

test('Every course reaches a lab and every chapter has a reproducible set of controls', () => {
  for (const c of courses)
    assert.ok(
      c.lessons.some((l) => l.lab),
      c.name,
    )
  assert.equal(new Set(labs.map((l) => l.id)).size, 32)
  assert.equal(Object.keys(demos).length, labs.length)
  for (const lab of labs) {
    const steps = demos[lab.id]
    assert.equal(steps.length, 4)
    for (const step of steps) {
      assert.ok(step.title && step.lines.length === 2 && step.lines.every((t) => t.length > 12))
      assert.equal(step.values.length, lab.controls.length)
      lab.controls.forEach(([, min, max, initial, options], k) => {
        for (const n of [initial, step.values[k]])
          assert.ok(Number.isInteger(n) && n >= min && n <= max && (!options || options[n]), lab.id)
      })
    }
  }
})
test('Insertion retains the search tree invariant in every partial tree', () => {
  for (let order = 0; order <= 1; order++)
    for (let n = 0; n <= 7; n++) {
      const { nodes, levels } = m.tree(n, order)
      assert.equal(nodes.length, n)
      if (n === 7) assert.equal(levels, order ? 7 : 3)
      function check(node, low, hi) {
        if (!node) return
        assert.ok(node.key > low && node.key < hi)
        check(node.left, low, node.key)
        check(node.right, node.key, hi)
      }
      check(nodes[0], 0, 8)
    }
})
test('Grid breakpoints include gaps and calendar intervals never count touching endpoints', () => {
  for (let w = 240; w <= 840; w += 3)
    for (let gap = 0; gap <= 32; gap += 4) {
      const { size, columns, rows } = m.layout(w, 160, gap)
      assert.ok(size >= 160 && Math.abs(size * columns + gap * (columns - 1) - w) < 1e-8)
      assert.ok((columns + 1) * 160 + columns * gap > w)
      assert.ok(columns * rows >= 6)
    }
  for (let start = 0; start <= 10; start++)
    for (let duration = 1; duration <= 6; duration++) {
      const actual = [4, 5, 6, 7].filter((v) => v >= start && v < start + duration).length
      assert.equal(m.interval(start, duration).overlap, actual)
    }
})
test('Pipelines, page translations, byte order and serialization delays respect their boundaries', () => {
  for (const stall of [0, 1]) {
    const { total, rows } = m.pipeline(9, stall)
    assert.equal(total, 8 + stall)
    assert.equal(m.pipeline(total, stall).finished, 4)
    assert.equal(m.pipeline(total - 1, stall).finished, 3)
    for (const row of rows) assert.equal(row.filter((x) => x && x !== '–').join(''), 'FDEMW')
  }
  for (let address = 0; address < 128; address++) {
    const { physical, offset, frame } = m.pages(address)
    assert.equal(offset, address % 16)
    if (frame === null) assert.equal(physical, null)
    else assert.equal(physical % 16, offset)
  }
  assert.equal(m.pages(15).physical, 63)
  assert.equal(m.pages(16).physical, 0)
  assert.equal(m.pages(32).physical, null)
  for (const a of [0, 1, 2, 127, 128, 255])
    for (let b = 0; b < 256; b++) {
      const bytes = new DataView(Uint8Array.from([a, b]).buffer)
      for (const big of [false, true]) assert.equal(m.endian(a, b, big).value, bytes.getUint16(0, !big))
    }
  for (let t = 0; t <= 20; t++)
    for (let rate = 1; rate <= 4; rate++)
      for (let delay = 2; delay <= 12; delay++) {
        const s = m.packet(t, rate, delay)
        assert.equal(s.received, Math.max(0, Math.min(8, (t - delay) * rate)))
        assert.equal(s.received === 8, t >= s.time)
      }
})
test('Left joins keep unmatched rows, and grouped expressions change evaluation order', () => {
  assert.equal(m.join(0, 0).rows.length, 0)
  assert.equal(m.join(0, 1).rows.length, 3)
  assert.deepEqual(m.join(3, 1).rows, [
    ['Ada', 'Math'],
    ['Bo', 'Art'],
    ['Bo', 'CS'],
    ['Cy', null],
  ])
  assert.equal(m.expression(2, 4, 0).final, 14)
  assert.equal(m.expression(2, 4, 1).final, 20)
})
test('Transform area, color interpolation and the dice distribution have geometric invariants', () => {
  for (let a = -180; a <= 180; a += 5)
    for (let sx = -2; sx <= 2; sx++)
      for (let shear = -2; shear <= 2; shear++) {
        const { points, det } = m.transform(a, sx, shear)
        const [, [x, y], [u, v]] = points
        assert.ok(Math.abs(x * v - y * u - 4 * det) < 1e-8)
      }
  for (let i = 0; i <= 10; i++)
    for (let j = 0; j <= 10; j++) {
      const {
        weights: [a, b, c],
        inside,
      } = m.triangle(i, j)
      assert.equal(a + b + c, 1)
      assert.equal(a + 9 * b + 5 * c, i)
      assert.equal(a + b + 9 * c, j)
      assert.equal(inside, j >= 1 && j <= 9 && Math.abs(i - 5) <= (9 - j) / 2)
    }
  for (let sides = 2; sides <= 6; sides++) {
    let total = 0
    for (let t = 2; t <= 12; t++) {
      const { matches } = m.dice(t, sides)
      assert.equal(matches, Math.max(0, sides - Math.abs(t - sides - 1)))
      total += matches
    }
    assert.equal(total, sides * sides)
  }
})
test('Concurrent increments, hysteresis, numerical convergence and worker overhead', () => {
  assert.equal(m.race(4, 0).shared, 2)
  for (const order of [1, 2]) assert.equal(m.race(4, order).shared, 1)
  assert.equal(m.fan(12, 24, 0).changes, 8)
  assert.equal(m.fan(12, 24, 3).changes, 4)
  for (let i = 0; i < 4; i++)
    for (let n = 1; n <= 12; n++) {
      const step = m.descent(n, i)
      assert.ok(step.value < m.descent(n - 1, i).value)
      assert.ok(Math.abs(step.x - 2 * (1 - 2 * step.rate) ** n) < 1e-9)
    }
  assert.equal(m.descent(6, 4).value, 4)
  assert.equal(m.speed(32, 100, 0).speedup, 32)
  assert.ok(Math.abs(m.speed(4, 80, 0).speedup - 2.5) < 1e-9)
  assert.ok(m.speed(9, 80, 1).speedup > m.speed(32, 80, 1).speedup)
})
test('Shortest paths agree with direct bounds and both grid searches reach the same goal', () => {
  for (let cost = 1; cost <= 16; cost++) {
    const { dist, path, settled } = m.route(6, cost)
    assert.equal(dist[5], Math.min(cost, 7))
    assert.equal(path[0], 0)
    assert.equal(path.at(-1), 5)
    assert.deepEqual(
      settled.map((i) => dist[i]),
      [...dist].sort((a, b) => a - b),
    )
  }
  for (let gap = 0; gap < 6; gap++)
    for (let mode = 0; mode <= 1; mode++) {
      const { path, explored, blocked } = m.pathfinding(54, mode, gap)
      assert.equal(path.length - 1, 8 + 2 * gap)
      assert.ok(path.every((i) => !blocked.includes(i)))
      assert.equal(new Set(explored).size, explored.length)
      if (gap === 2) assert.equal(explored.length, mode ? 16 : 46)
    }
})
test('Knapsack matches exhaustive selection and the shuttle conserves every rider', () => {
  for (let n = 0; n <= 4; n++)
    for (let budget = 0; budget <= 10; budget++) {
      const { items, value, chosen } = m.pack(budget, n)
      let best = 0
      for (let bits = 0; bits < 2 ** n; bits++) {
        let weight = 0,
          gain = 0
        for (let i = 0; i < n; i++)
          if (bits & (2 ** i)) {
            weight += items[i][0]
            gain += items[i][1]
          }
        if (weight <= budget) best = Math.max(best, gain)
      }
      assert.equal(value, best)
      assert.equal(
        chosen.reduce((s, i) => s + items[i][1], 0),
        value,
      )
    }
  for (let t = 0; t <= 12; t++)
    for (let seats = 1; seats <= 12; seats++)
      for (let period = 1; period <= 4; period++) {
        const { served, waiting, arrivals } = m.shuttle(t, seats, period)
        assert.equal(
          served + waiting,
          arrivals.slice(0, t).reduce((a, b) => a + b, 0),
        )
        assert.ok(waiting >= 0 && served <= seats * Math.floor(t / period))
      }
})
