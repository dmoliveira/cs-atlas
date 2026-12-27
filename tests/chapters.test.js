import { reading } from './readings.js'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import test from 'node:test'
import { courses, lessons, lessonById } from '../src/catalog.js'
import { chapterFile, courseFile, parseChapter } from '../src/chapters.js'
import { guides } from '../src/practice.js'
import { blank, merge, parseBackup } from '../src/study.js'
import { Script } from 'node:vm'

const chapters = new Map()
for (const lesson of lessons) {
  const file = 'lessons/' + lesson.course.id + '/' + lesson.slug + '.md'
  try {
    chapters.set(lesson.slug, reading(lesson))
  } catch (e) {
    throw new Error('Cannot parse ' + file, { cause: e })
  }
}

test('Every course contains six distinct full chapters with practice and a solution', () => {
  const texts = new Set()
  let words = 0,
    rows = 0,
    examples = 0
  const checkText = (value, id) => {
    assert.ok(value.trim(), id)
    assert.ok(!/[§]|\b(?:TODO|FIXME|TBD)\b/.test(value), id)
    assert.equal((value.match(/`/g) || []).length % 2, 0, id + ' unmatched code marker')
    assert.equal((value.match(/\*\*/g) || []).length % 2, 0, id + ' unmatched emphasis')
  }
  assert.equal(chapters.size, lessons.length)
  assert.equal(
    readdirSync('lessons', { recursive: true }).filter(
      (n) => n.endsWith('.md') && !n.includes('/applications/'),
    ).length,
    chapters.size,
  )
  for (const course of courses) {
    assert.equal(course.lessons.length, 6, course.id)
  }
  for (const [slug, c] of chapters) {
    const l = lessonById[slug]
    const { walk, diagnosis, challenge } = c
    assert.ok(c.words >= 600, slug + ' needs a full reading')
    words += c.words
    rows += walk.rows.length
    assert.ok(!texts.has(c.question), slug)
    texts.add(c.question)
    assert.ok(walk.rows.length >= 3)
    const sections = [
      c.intro,
      ...c.topics.map((t) => t.content),
      walk.before,
      walk.after,
      diagnosis.prompt,
      challenge.task,
      challenge.hint,
      challenge.solution,
    ]
    for (const group of sections) {
      assert.ok(group.length, slug)
      for (const block of group) {
        if (typeof block === 'string') {
          checkText(block, slug)
          continue
        }
        assert.ok(block.language && block.code.trim(), slug)
        if (block.language === 'js') {
          new Script(block.code, { filename: slug + '.js' })
          examples++
        }
      }
    }
    for (const value of [...walk.rows.flat(), ...diagnosis.statements, ...diagnosis.feedback])
      checkText(value, slug)
    assert.equal(new Set(diagnosis.statements).size, 3, slug)
    assert.equal(new Set(diagnosis.feedback).size, 3, slug)
    assert.ok([0, 1, 2].includes(diagnosis.correct), slug)
    const notes = chapterFile(l, c, guides[slug])
    for (const item of [
      l.title,
      l.idea,
      ...c.application.sections.map((section) => section.title),
      c.application.sections[2].solution,
      l.example,
      l.question,
      c.check.followUp,
      c.check.explanation,
      l.why,
      l.task,
      diagnosis.feedback[diagnosis.correct],
      guides[slug].walkthrough,
    ])
      assert.ok(notes.includes(item), slug)
  }
  console.log(
    chapters.size,
    'chapters,',
    words,
    'words,',
    rows,
    'walkthrough rows,',
    examples,
    'JavaScript blocks',
  )
})

test('Every course reader places the original questions before its separate answer key', () => {
  for (const c of courses) {
    const readings = c.lessons.map((l) => chapters.get(l.slug))
    const notes = courseFile(c, readings, guides)
    const [questions, answers] = notes.split('\n## Answer key\n')
    assert.ok(questions.includes(c.project.verify), c.id)
    assert.ok(!questions.includes('**First error.**'), c.id)
    assert.equal(answers.match(/^### Answers /gm)?.length, 6)
    assert.equal(answers.match(/\*\*First error\.\*\*/g)?.length, 6)
    for (const [i, l] of c.lessons.entries()) {
      const reading = readings[i]
      const solution = reading.markdown.split('### Solution\n')[1].trim()
      for (const value of [
        reading.question,
        reading.walk.title,
        reading.challenge.title,
        l.question,
        reading.check.followUp,
        guides[l.slug].ask,
        l.task,
        '#/lesson/' + l.slug,
        '(#lesson-' + (i + 1) + ')',
        '(#answers-' + (i + 1) + ')',
      ]) {
        assert.ok(questions.includes(value), l.slug + ' ' + value)
      }
      for (const value of [
        solution,
        reading.check.explanation,
        reading.diagnosis.feedback[reading.diagnosis.correct],
        guides[l.slug].walkthrough,
        l.why,
      ]) {
        assert.ok(answers.includes(value), l.slug + ' ' + value)
      }
      for (const item of reading.application.sections) {
        assert.ok(questions.includes(item.question.replace(/^### /gm, '##### ')), l.slug)
        const solution = item.reference || item.answer
        assert.ok(answers.includes(solution), l.slug)
        assert.ok(!questions.includes(solution), l.slug)
      }
      assert.ok(!questions.includes(solution), l.slug)
      assert.ok(!questions.includes(reading.check.explanation), l.slug)
    }
    assert.throws(() => courseFile(c, readings.slice(1), guides), /Missing reading/)
  }
})

test('Chapter parser rejects ambiguous answers and incomplete tables', () => {
  const { markdown } = chapters.get('values')
  for (const damaged of [
    markdown.replace('**First error.** ', ''),
    markdown.replace('1. The literal', '1. **First error.** The literal'),
    markdown.replace('| 9 | 4 |', '| 9 |'),
    markdown.replace('### Hint', '### Guess'),
    markdown.replace('~~~js', '~~~'),
  ])
    assert.throws(() => parseChapter(damaged))
})

test('An error diagnosis is portable and independent of scheduled lesson reviews', () => {
  const prior = blank()
  delete prior.diagnosed
  const loaded = parseBackup(JSON.stringify(prior))
  assert.deepEqual(loaded.diagnosed, [])
  const remote = parseBackup(JSON.stringify({ ...loaded, diagnosed: ['values', 'loops', 'loops'] }))
  const combined = merge({ ...loaded, diagnosed: ['branches', 'values'] }, remote)
  assert.deepEqual(combined.diagnosed, ['branches', 'values', 'loops'])
  assert.deepEqual(combined.completed, {})
  for (const diagnosed of [['bad-slug'], 'values', ['toString']])
    assert.throws(() => parseBackup(JSON.stringify({ ...blank(), diagnosed })))
})
