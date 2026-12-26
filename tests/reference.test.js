import test from 'node:test'
import assert from 'node:assert/strict'
import { courses, lessons } from '../src/catalog.js'
import { glossary, lookup, prepareSearch, filterEntries, drawCards } from '../src/reference.js'
import { blank, parseBackup } from '../src/study.js'

test('Every lesson has one searchable term, worked example and study card', () => {
  assert.equal(new Set(glossary.map((item) => item.key)).size, lessons.length)
  assert.equal(new Set(glossary.map((item) => item.title)).size, lessons.length)
  for (const course of courses)
    assert.deepEqual(
      filterEntries('', course.id, [])
        .map((g) => g.lesson.slug)
        .sort(),
      course.lessons.map((l) => l.slug).sort(),
      course.id,
    )
  for (const g of glossary) {
    assert.ok(g.definition.length > 30 && g.example.length > 25, g.title)
    assert.equal(lookup(g.title)[0], g)
    assert.equal(g.key, 'glossary/' + g.lesson.slug)
  }
})
test('Reference search handles punctuation, prefixes, plurals and result types', () => {
  assert.equal(lookup(' breadth first  BFS ')[0].title, 'Breadth-first search (BFS)')
  assert.equal(lookup('QUÉUES')[0].title, 'Queue')
  assert.equal(lookup('conditional prob')[0].title, 'Conditional probability')
  assert.equal(lookup('Pareto-dominance')[0].title, 'Pareto dominance')
  const query = prepareSearch([
    ...glossary,
    { title: '3D projection', kind: 'Lab', body: 'Perspective' },
  ])
  assert.equal(query('3D projection')[0].kind, 'Lab')
  assert.deepEqual(
    query('projection', 'Lab').map((i) => i.title),
    ['3D projection'],
  )
  assert.equal(query('perspective', 'Glossary')[0].title, 'Perspective projection')
  assert.deepEqual(query('unrelatedxyz'), [])
})
test('Saved and filtered decks do not change the alphabetical list or repeat a card', () => {
  const saved = ['glossary/values', 'course/programming']
  assert.deepEqual(
    filterEntries('', 'saved', saved).map((i) => i.title),
    ['Variable'],
  )
  assert.equal(filterEntries('', '4', saved).length, 36)
  assert.equal(filterEntries('', 'all', saved).length, lessons.length)
  assert.deepEqual(parseBackup(JSON.stringify({ ...blank(), saved })).saved, saved)
  const order = glossary.slice()
  const cards = drawCards(glossary, 12, () => 0.45)
  assert.equal(new Set(cards).size, 12)
  assert.deepEqual(glossary, order)
  assert.deepEqual(drawCards([cards[0]]), [cards[0]])
})
