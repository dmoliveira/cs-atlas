import test from 'node:test'
import assert from 'node:assert/strict'
import { courses } from '../src/catalog.js'
import { blank, day, parseBackup, record, dueLessons, matchAnswer, merge } from '../src/study.js'
import reading from '../src/data/reading.json' with { type: 'json' }

test('Answer checks handle negative numbers and reject empty or non-decimal input', () => {
  assert.ok(matchAnswer(' −2 ', -2))
  assert.ok(matchAnswer('1.50', 1.5))
  for (const v of ['', ' ', '0x0', 'Infinity', '-', '1+2', '0a']) assert.ok(!matchAnswer(v, 0))
})
test('A due review advances once, even if a learner submits twice', () => {
  let s = blank(),
    now = 1
  for (const delay of [1, 3, 7, 14, 30, 30]) {
    s = record(s, 'values', now)
    assert.equal(record(s, 'values', now + 1), s)
    assert.equal(dueLessons(s, now).length, 0)
    now += delay * day
    assert.equal(s.completed.values.due, now)
    assert.equal(dueLessons(s, now)[0].slug, 'values')
  }
})
test('Portable progress merges without erasing local notes or unrelated work', () => {
  const local = { ...record(blank(), 'values', 1), notes: { values: 'private' }, saved: ['course/web'] }
  const remote = {
    ...record(blank(), 'loops', 2),
    notes: { values: 'other', loops: 'second' },
    saved: ['project/web'],
    milestones: ['web/build'],
  }
  const parsed = parseBackup(JSON.stringify(remote))
  assert.deepEqual(parsed, remote)
  const result = merge(local, parsed)
  assert.deepEqual(result.notes, { values: 'private', loops: 'second' })
  assert.equal(result.saved.length, 2)
  assert.equal(Object.keys(result.completed).length, 2)
  assert.deepEqual(merge(result, parsed), result)
})
test('Case predictions and lesson code survive backups without changing course results', () => {
  const prior = blank()
  delete prior.lessonDrafts
  delete prior.predictions
  delete prior.implemented
  assert.deepEqual(parseBackup(JSON.stringify(prior)), blank())
  const local = { ...blank(), lessonDrafts: { values: 'first draft' }, predictions: ['values/case'] }
  const backup = {
    ...blank(),
    lessonDrafts: { values: 'another draft', loops: 'loop' },
    predictions: ['values/variation', 'values/experiment'],
    implemented: ['values'],
  }
  const merged = merge(local, parseBackup(JSON.stringify(backup)))
  assert.deepEqual(merged.lessonDrafts, { values: 'first draft', loops: 'loop' })
  assert.deepEqual(merged.predictions, ['values/case', 'values/variation', 'values/experiment'])
  assert.deepEqual(merged.implemented, ['values'])
  assert.deepEqual(merged.solved, [])
  assert.deepEqual(merged.completed, {})
  for (const bad of [
    { predictions: ['values/other'] },
    { implemented: ['fake'] },
    { lessonDrafts: { values: 123 } },
  ])
    assert.throws(() => parseBackup(JSON.stringify({ ...blank(), ...bad })))
})
test('Reject malformed imports and unknown identifiers before making changes', () => {
  for (const part of [
    { version: 2 },
    { saved: ['__proto__'] },
    { completed: { bad: {} } },
    { milestones: ['fake/build'] },
    { last: 'constructor' },
    { notes: { values: 23 } },
    { notes: { values: 'a'.repeat(8001) } },
  ])
    assert.throws(() => parseBackup(JSON.stringify({ ...blank(), ...part })))
})
test('Every course includes a reading and a concrete activity', () => {
  for (const course of courses) {
    const book = reading[course.id]
    assert.equal(new URL(book.url).protocol, 'https:')
    assert.ok(book.task && book.title)
  }
})

test('Drafts, passed exercises, lab and code bookmarks survive old backups and import conflicts', () => {
  const s = blank()
  delete s.drafts
  delete s.solved
  const old = parseBackup(JSON.stringify(s))
  assert.deepEqual(old, blank())
  const local = { ...old, drafts: { programming: 'keep me' }, solved: ['planning'] }
  const other = {
    ...blank(),
    drafts: { programming: 'older', web: 'draft' },
    solved: ['web', 'planning'],
    saved: ['lab/cube', 'code/web'],
  }
  const m = merge(local, parseBackup(JSON.stringify(other)))
  assert.deepEqual(m.drafts, { programming: 'keep me', web: 'draft' })
  assert.deepEqual(m.solved, ['planning', 'web'])
  assert.deepEqual(m.saved, other.saved)
  for (const bad of [
    { solved: ['constructor'] },
    { drafts: { unknown: 'test' } },
    { drafts: { web: 3 } },
    { drafts: { web: 'x'.repeat(16001) } },
    { saved: ['lab/fake'] },
  ])
    assert.throws(() => parseBackup(JSON.stringify({ ...s, ...bad })))
})

test('Journal fields combine without displacing current work and old backups stay readable', () => {
  const earlier = blank()
  delete earlier.journals
  assert.deepEqual(parseBackup(JSON.stringify(earlier)), blank())
  const journals = {
    ml: { prediction: 'I expect a large error on the busiest route.', evidence: '5/3' },
  }
  const stored = parseBackup(JSON.stringify({ ...blank(), journals }))
  assert.deepEqual(stored.journals, journals)
  const incoming = {
    ...blank(),
    journals: { ml: { evidence: 'older', reflection: 'More stops' }, web: { evidence: 'Reloaded' } },
  }
  assert.deepEqual(merge(stored, incoming).journals, {
    ml: { ...journals.ml, reflection: 'More stops' },
    web: { evidence: 'Reloaded' },
  })
  for (const bad of [
    { unknown: {} },
    { ml: null },
    { web: { prediction: true } },
    { web: { other: 'x' } },
    { web: { evidence: 'A'.repeat(4001) } },
  ])
    assert.throws(() => parseBackup(JSON.stringify({ ...blank(), journals: bad })))
})
