import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { courses, lessons } from '../src/catalog.js'
import { labs, search, bfs, cache, insert, schedule, mse, project } from '../src/models.js'

test('Every lesson and project has a stable link and complete study material', () => {
  assert.equal(courses.length, 24)
  assert.equal(lessons.length, 144)
  assert.equal(
    new Set([...courses.map((c) => c.id), ...lessons.map((l) => l.slug)]).size,
    lessons.length + courses.length,
  )
  for (const c of courses) {
    assert.equal(c.lessons.length, 6)
    for (const key of ['title', 'build', 'verify', 'extend']) assert.ok(c.project[key])
  }
  for (const l of lessons) {
    for (const key of ['idea', 'example', 'question', 'why', 'task'])
      assert.ok(l[key].length > 24, l.slug + ' ' + key)
    assert.ok(Number.isFinite(l.answer))
    assert.ok(!l.lab || labs.some((a) => a.id === l.lab))
    assert.ok(readFileSync('public/audio/' + l.slug + '.mp3').length > 16000)
  }
  for (const { id } of labs) {
    assert.ok(
      lessons.some((l) => l.lab === id),
      id,
    )
    assert.equal(readFileSync('public/video/' + id + '.mp4').toString('ascii', 4, 8), 'ftyp')
  }
})
test('Search decides every present and absent target within four comparisons', () => {
  for (let i = 1; i <= 30; i++) {
    const result = search(i, 4)
    assert.equal(result.found, !!(i % 2))
    assert.equal(result.absent, !(i % 2))
  }
})
test('Insertion sort counts shifts and maintains a sorted prefix', () => {
  for (let m = 0; m < 3; m++)
    for (let p = 0; p <= 6; p++) {
      const { a, shifts } = insert(p, m)
      assert.deepEqual(
        a.slice(0, p + 1),
        a.slice(0, p + 1).sort((x, y) => x - y),
      )
      if (m === 1) assert.equal(shifts, 0)
      if (m === 2) assert.equal(shifts, (p * (p + 1)) / 2)
    }
})
test('Graph distances change with the shortcut', () => {
  assert.deepEqual(bfs(false).dist, [0, 1, 1, 2, 2, 3, 4])
  assert.deepEqual(bfs(true).dist, [0, 1, 1, 2, 1, 2, 3])
})
test('Cache locality, round-robin completion and regression error', () => {
  assert.equal(cache(12, 1).hits, 9)
  assert.equal(cache(12, 16).hits, 0)
  assert.deepEqual(schedule(2, 7), [0, 0, 1, 1, 0, 0, 1, 0, 0, 0])
  assert.ok(mse(1.5, 0) < mse(1, 0))
})
test('Both camera models keep vertices on screen and sort faces by depth', () => {
  for (const ortho of [0, 1])
    for (let a = 0; a <= 360; a += 10)
      for (let b = -80; b <= 80; b += 10) {
        const faces = project(a, b, labs.find((l) => l.id === 'cube').controls[2][1], ortho)
        for (const [i, f] of faces.entries()) {
          if (i) assert.ok(f.z <= faces[i - 1].z)
          for (const [x, y] of f.vertices) assert.ok(x > 0 && x < 800 && y > 0 && y < 320)
        }
      }
})
