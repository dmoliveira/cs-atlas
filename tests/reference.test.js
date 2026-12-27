import test from 'node:test'
import assert from 'node:assert/strict'
import { readingIndex, applicationTitles } from '../scripts/reading-index.js'
import { sectionResults, sectionKind } from '../src/reference.js'
import { parts, applicationParts } from '../src/chapters.js'
import { reading } from './readings.js'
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

test('Every chapter section is searchable by text and targets a valid reading location', () => {
  const results = sectionResults(readingIndex())
  const titles = applicationTitles()
  assert.equal(results.length, lessons.length * 6 + Object.values(titles).flat().length)
  const keys = new Set(results.map((i) => i.key))
  assert.equal(keys.size, results.length)
  for (const l of lessons) {
    for (const part of parts.slice(1, 7)) assert.ok(keys.has('lesson/' + l.slug + '?part=' + part))
    for (const part of applicationParts.slice(0, titles[l.slug].length))
      assert.ok(keys.has('lesson/' + l.slug + '?part=' + part))
    assert.deepEqual(
      titles[l.slug],
      reading(l).application.sections.map((s) => s.title),
    )
  }
  const find = prepareSearch([...glossary, ...results])
  assert.equal(find('rider pay on the fifth trip', sectionKind)[0].key, 'lesson/values?part=case')
  assert.equal(
    find('reconstruct queue statistics from ordered events', sectionKind)[0].key,
    'lesson/communication?part=implementation',
  )
  assert.equal(
    find('price at which the receipt stops growing', sectionKind)[0].key,
    'lesson/values?part=experiment',
  )
  assert.equal(find('adjusted edge weights')[0].key, 'lesson/heuristics?part=method')
  assert.equal(find('weighted progress', sectionKind)[0].key, 'lesson/heuristics?part=challenge')
  assert.equal(find('KNAPSACK forbidden second copy')[0].key, 'lesson/knapsack?part=method')
  assert.equal(find('debounce trace')[0].key.startsWith('lesson/debounce?part='), true)
  assert.equal(find('binary search tree')[0].kind, 'Glossary')
  assert.ok(find('bay depot').length > 1)
  assert.equal(find('bay depot', 'Glossary').length, 0)
})
