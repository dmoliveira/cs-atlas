import test from 'node:test'
import assert from 'node:assert/strict'
import { lessons, courses } from '../src/catalog.js'
import { blank, parseBackup, merge } from '../src/study.js'
import { guides, pick, pool, attempt } from '../src/practice.js'

test('Every lesson has a separate concept question, three distinct choices, reasoning and a worked solution', () => {
  assert.deepEqual(Object.keys(guides).sort(), lessons.map((l) => l.slug).sort())
  assert.equal(new Set(Object.values(guides).map((g) => g.ask)).size, lessons.length)
  for (const l of lessons) {
    const g = guides[l.slug]
    assert.ok(g.ask.length > 20 && g.ask !== l.question, l.slug)
    assert.equal(g.choices.length, 3)
    assert.equal(new Set(g.choices).size, 3)
    assert.ok(g.choices.every((c) => c.trim()))
    assert.ok(g.choices[g.correct])
    assert.ok(g.explain.length >= 40 && g.walkthrough.length > 70, l.slug)
    const s = attempt(blank(), l.slug, g.correct)
    assert.equal(s.concepts[l.slug].correct, true)
    assert.deepEqual(s.completed, {})
  }
})

test('Practice keeps the latest answer, never erases completion and understands older backups', () => {
  const s = blank()
  delete s.concepts
  const older = parseBackup(JSON.stringify(s))
  const a = attempt(older, 'values', (guides.values.correct + 1) % 3, 100)
  const b = attempt(a, 'values', guides.values.correct, 101)
  assert.equal(pool(a, 'missed').length, 1)
  assert.equal(pool(b, 'missed').length, 0)
  assert.deepEqual(merge(a, b), b)
  assert.deepEqual(merge(b, a), b)
  assert.deepEqual(parseBackup(JSON.stringify(a)), a)
  for (const concepts of [
    null,
    [],
    { x: 1 },
    { values: { at: 1, correct: 'yes' } },
    { values: { at: -1, correct: false } },
  ])
    assert.throws(() => parseBackup(JSON.stringify({ ...s, concepts })))
})

test('Rounds include only the chosen topics and use each question at most once', () => {
  const s = blank()
  const c = courses[0]
  s.saved = ['course/' + c.id, 'lesson/' + c.lessons[0].slug, 'project/' + c.id]
  const saved = pool(s, 'saved')
  assert.equal(saved.length, c.lessons.length)
  assert.deepEqual(saved, pool(s, c.id))
  assert.equal(pool(s, 'all').length, lessons.length)
  assert.equal(pool(s, '1').length, 36)
  assert.equal(pool(s, 'studied').length, 0)
  const names = saved.map((l) => l.slug)
  const concepts = { [names[0]]: { correct: true }, [names[1]]: { correct: false } }
  const round = pick(saved, concepts, 6, () => 0)
  assert.equal(new Set(round).size, 6)
  assert.deepEqual(
    round.slice(-2).map((l) => l.slug),
    [names[1], names[0]],
  )
  assert.equal(pick(saved, concepts, 3).length, 3)
})
