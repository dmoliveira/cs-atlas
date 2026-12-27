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
test('Every applied exercise and investigation agrees with the reference program in Node and QuickJS', () => {
  const seen = new Set()
  let count = 0
  let trials = 0
  let predictions = 0
  for (const l of lessons) {
    const a = reading(l).application
    const [one, two, program, experiment] = a.sections
    for (const item of a.sections) {
      assert.ok(item.content.length && item.hint, l.slug)
      assert.ok(!seen.has(item.title), item.title)
      seen.add(item.title)
    }
    for (const question of [one, two, experiment]) {
      predictions++
      assert.ok(question.explanation && question.prompt, l.slug)
      if (Array.isArray(question.expected)) {
        assert.ok(question.expected.length > 0)
        for (const n of question.expected) assert.equal(numericAnswer(String(n)), n)
      }
    }
    const { name, starter, solution, cases, signature } = program
    assert.ok(cases.length >= 4, l.slug)
    const arity = signature.slice(name.length + 1, -1).split(',').length
    const extra = experiment.trials.map(({ args, expected }) => [args, expected])
    const all = [...cases, ...extra]
    for (const group of [cases, extra]) {
      assert.equal(new Set(group.map(([args]) => JSON.stringify(args))).size, group.length, l.slug)
    }
    assert.ok(experiment.transfer && experiment.worked.length, l.slug)
    assert.equal(new Set(experiment.trials.map((t) => t.label)).size, 4, l.slug)
    assert.equal(new Set(experiment.trials.map((t) => t.observation)).size, 4, l.slug)
    assert.ok(!experiment.question.includes(experiment.answer), l.slug)
    assert.ok(!experiment.question.includes(experiment.trials[0].observation), l.slug)
    trials += extra.length
    for (const [args, expected] of all) {
      assert.equal(args.length, arity, l.slug)
      const value = runInNewContext(
        solution + '\n' + name + '(...' + JSON.stringify(args) + ')',
        {},
        { timeout: 1000 },
      )
      assert.ok(matches(value, expected), l.slug + ' ' + JSON.stringify([args, expected, value]))
    }
    const results = runExamples(vm, { code: solution, name, cases: all })
    assert.ok(
      results.length === all.length && results.every((r) => r.ok),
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
  assert.equal(files.length, lessons.length)
  assert.equal(predictions, lessons.length * 3)
  assert.equal(trials, lessons.length * 4)
  console.log(
    lessons.length,
    'applications,',
    predictions,
    'predictions,',
    count,
    'implementation tests and',
    trials,
    'investigation trials passed',
  )
})
