import test from 'node:test'
import assert from 'node:assert/strict'
import { courses, lessons } from '../src/catalog.js'
import { numericAnswer, matchAnswer } from '../src/study.js'
import { byCourse, checks } from './feedback.js'

test('Each lesson has a distinct hint, two targeted retries and a separate worked follow-up', () => {
  const texts = new Set()
  assert.equal(Object.keys(checks).length, lessons.length)
  for (const course of courses) {
    assert.deepEqual(Object.keys(byCourse[course.id]).sort(), course.lessons.map((l) => l.slug).sort())
  }
  for (const l of lessons) {
    const { hint, retry, followUp, explanation } = checks[l.slug]
    assert.equal(Object.keys(retry).length, 2, l.slug)
    assert.ok(followUp.includes('?') || /[.!]$/.test(followUp), l.slug)
    for (const [guess, text] of Object.entries(retry)) {
      assert.equal(String(numericAnswer(guess)), guess, l.slug)
      assert.ok(!matchAnswer(guess, l.answer), l.slug)
      assert.equal(retry[numericAnswer(' ' + guess.replace('-', '−') + ' ')], text)
    }
    for (const value of [hint, ...Object.values(retry), followUp, explanation]) {
      assert.ok(value.trim().length > 20, l.slug)
      assert.ok(!texts.has(value), l.slug + ' repeated feedback')
      assert.ok(![l.question, l.why, l.example, l.task].includes(value), l.slug)
      assert.ok(!/\b(?:TODO|TBD|FIXME)\b/.test(value))
      texts.add(value)
    }
  }
  assert.equal(texts.size, 720)
})

test('Numeric replies use identical syntax for targeted feedback and for grading', () => {
  for (const [text, n] of [
    [' −3.0 ', -3],
    ['.625', 0.625],
    ['+12', 12],
    ['00', 0],
    ['.0', 0],
  ]) {
    assert.equal(numericAnswer(text), n)
    assert.ok(matchAnswer(text, n))
  }
  for (const text of [' ', '20%', '0x14', 'two', '2+3', 'Infinity', '9'.repeat(400)]) {
    assert.equal(numericAnswer(text), null)
    assert.ok(!matchAnswer(text, 0))
  }
})
