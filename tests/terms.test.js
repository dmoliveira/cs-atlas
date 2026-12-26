import test from 'node:test'
import assert from 'node:assert/strict'
import { courses, lessonById } from '../src/catalog.js'
import { terms } from '../src/data/terms.js'
import { labs } from '../src/models.js'
import { blank, parseBackup, merge } from '../src/study.js'

test('Each term uses exactly the three associated courses and a structured dataset', () => {
  assert.equal(terms.length, 8)
  for (const [index, t] of terms.entries()) {
    assert.equal(t.checks.length, 3)
    assert.ok(t.rows.length > 0 && t.rows.every((r) => r.length === t.table.length))
    assert.ok(t.deliver && t.extension && labs.some((a) => a.id === t.lab))
    for (const [i, [slug, q, hint, answer, why]] of t.checks.entries()) {
      assert.equal(lessonById[slug].course.id, courses[index * 3 + i].id)
      assert.ok(q.length > 30 && hint && why.length > 40 && Number.isFinite(answer))
    }
  }
})
test('Check case study answers against the actual tables', () => {
  const results = (n) => terms[n - 1].checks.map((q) => q[3])
  const fares = terms[0].rows[0].slice(1).map((n) => Math.min(12, n * 3))
  const routes = ['AB', 'BC', 'AD', 'DC', 'CE', 'DF', 'FE'].flatMap((edge) => [edge, edge[1] + edge[0]])
  let destinations = ['A']
  while (!destinations.includes('E'))
    destinations = destinations.flatMap((from) =>
      routes.filter((edge) => edge[0] === from).map((edge) => edge[1]),
    )
  assert.deepEqual(results(1), [
    fares.reduce((a, b) => a + b),
    destinations.filter((d) => d === 'E').length,
    (fares[4] + fares[5]).toString(2).length,
  ])
  const tasks = terms[1].rows
  let lo = 0,
    hi = tasks.length,
    steps = 0
  while (lo < hi) {
    const j = (lo + hi) >> 1
    steps++
    if (tasks[j][1] < 6) lo = j + 1
    else hi = j
  }
  assert.deepEqual(results(2), [
    ['Home', 'A'].length,
    steps,
    tasks.filter(([, d, done]) => d >= 6 && d <= 10 && !done).length,
  ])
  const bytes = terms[2].rows[0].slice(1)
  let cursor = 0,
    total = 0
  const offsets = [],
    jobs = []
  while (cursor < bytes.length) {
    offsets.push(cursor)
    const length = bytes[cursor] + 256 * bytes[cursor + 1]
    cursor += 2
    jobs.push(length)
    for (let i = 0; i < length; i++) total += bytes[cursor++]
  }
  assert.equal(cursor, bytes.length)
  assert.deepEqual(results(3), [total, offsets[2], jobs.findIndex((_, i) => i === 2) + 1])
  const requests = terms[3].rows
    .map(([id, copy, sent, delay, start, end]) => ({ id, copy, time: sent + delay, start, end }))
    .sort((a, b) => a.time - b.time)
  const seen = new Set(),
    accepted = []
  for (const r of requests) {
    if (seen.has(r.id)) continue
    seen.add(r.id)
    if (!accepted.some((b) => b.copy === r.copy && b.start < r.end && r.start < b.end)) accepted.push(r)
  }
  assert.deepEqual(results(4), [requests.find((r) => r.id === 'R2').time, seen.size, accepted.length])
  const [x, y] = terms[4].rows.map((a) => a.slice(1))
  const aliases = [5, 6, 7].filter((f) =>
    x.every((v, n) => Math.abs(3 * Math.cos((2 * Math.PI * f * n) / 8) - v) < 1e-6),
  )
  assert.deepEqual(results(5), [
    -y[0],
    (x.filter((v, i) => v > 0 && y[i] === 4).length * 100) / x.length,
    ...aliases,
  ])
  const first = terms[5].rows.filter(([id], i, a) => a.findIndex((r) => r[0] === id) === i)
  const predict = ([, d, h]) => 2 * d + h + 1
  assert.deepEqual(results(6), [
    predict(first[1]),
    first.length,
    first.reduce((sum, r) => sum + Math.abs(r[3] - predict(r)), 0) / first.length,
  ])
  let optimum = 0
  for (let mask = 0; mask < 16; mask++) {
    const selected = terms[6].rows.filter((_, i) => mask & (2 ** i))
    if (selected.reduce((s, r) => s + r[1], 0) <= 6)
      optimum = Math.max(
        optimum,
        selected.reduce((s, r) => s + r[2], 0),
      )
  }
  let changes = 0,
    on = false
  for (const v of [21, 24, 23, 25, 22, 21, 24]) {
    if ((on && v <= 21) || (!on && v >= 24)) {
      changes++
      on = !on
    }
  }
  assert.deepEqual(results(7), [optimum, (4 * 3) / 6, changes])
  const waits = terms[7].rows.map((r) => r[2]).sort((a, b) => a - b)
  assert.deepEqual(results(8), [
    waits[Math.ceil(0.8 * waits.length) - 1],
    8 + 2 + 2,
    (waits.filter((n) => n <= 9).length * 100) / waits.length,
  ])
})
test('Term check progress validates identifiers, merges and accepts earlier study files', () => {
  const old = blank()
  delete old.termChecks
  assert.deepEqual(parseBackup(JSON.stringify(old)), blank())
  const s = parseBackup(JSON.stringify({ ...old, saved: ['term/2'], termChecks: ['1/0', '8/2'] }))
  assert.deepEqual(merge({ ...blank(), termChecks: ['1/0', '2/0'] }, s).termChecks, [
    '1/0',
    '2/0',
    '8/2',
  ])
  for (const keys of [['1/4'], ['9/0'], ['unknown'], {}, null])
    assert.throws(() => parseBackup(JSON.stringify({ ...old, termChecks: keys })))
})
