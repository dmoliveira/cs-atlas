import assert from 'node:assert/strict'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import { readdirSync } from 'node:fs'
import release from '@jitl/quickjs-wasmfile-release-sync'
import { newQuickJSWASMModuleFromVariant } from 'quickjs-emscripten-core'
import { lessons } from '../src/catalog.js'
import { runExamples, matches } from '../src/evaluator.js'
import { numericAnswer } from '../src/study.js'
import { reading } from './readings.js'

const vm = await newQuickJSWASMModuleFromVariant(release)
test('Applied examples give two checkable predictions and a runnable exercise with an incomplete starter', () => {
  const seen = new Set()
  let count = 0
  let exercises = 0
  for (const l of lessons) {
    const a = reading(l).application
    if (!a) continue
    exercises++
    const [one, two, program] = a.sections
    for (const item of a.sections) {
      assert.ok(item.content.length && item.hint, l.slug)
      assert.ok(!seen.has(item.title), item.title)
      seen.add(item.title)
    }
    for (const question of [one, two]) {
      assert.ok(question.explanation && question.prompt, l.slug)
      if (Array.isArray(question.expected)) {
        assert.ok(question.expected.length > 0)
        for (const n of question.expected) assert.equal(numericAnswer(String(n)), n)
      }
    }
    const { name, starter, solution, cases, signature } = program
    assert.ok(cases.length >= 4, l.slug)
    const arity = signature.slice(name.length + 1, -1).split(',').length
    assert.equal(new Set(cases.map(([args]) => JSON.stringify(args))).size, cases.length, l.slug)
    for (const [args, expected] of cases) {
      assert.equal(args.length, arity, l.slug)
      const value = runInNewContext(
        solution + '\n' + name + '(...' + JSON.stringify(args) + ')',
        {},
        { timeout: 1000 },
      )
      assert.ok(matches(value, expected), l.slug + ' ' + JSON.stringify([args, expected, value]))
    }
    const results = runExamples(vm, { code: solution, name, cases })
    assert.ok(
      results.length === cases.length && results.every((r) => r.ok),
      l.slug + ' ' + JSON.stringify(results),
    )
    const trial = runExamples(vm, { code: starter, name, cases })
    assert.ok(
      trial.every((r) => !r.error) && trial.some((r) => !r.ok),
      l.slug + ' ' + JSON.stringify(trial),
    )
    count += cases.length
  }
  const files = readdirSync('lessons', { recursive: true }).filter(
    (name) => name.includes('/applications/') && name.endsWith('.md'),
  )
  assert.equal(files.length, exercises)
  console.log(
    exercises,
    'applications,',
    exercises * 2,
    'predictions and',
    count,
    'implementation tests passed',
  )
})
