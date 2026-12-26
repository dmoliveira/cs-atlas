import test from 'node:test'
import assert from 'node:assert/strict'
import release from '@jitl/quickjs-wasmfile-release-sync'
import { newQuickJSWASMModuleFromVariant } from 'quickjs-emscripten-core'
import { evaluate, matches } from '../src/evaluator.js'
import { courses } from '../src/catalog.js'
import { challenges } from '../src/challenges.js'
import { workshops, starterFile, projectData, reportFile } from '../src/workshops.js'
const vm = await newQuickJSWASMModuleFromVariant(release)

test('Every project has tabular evidence and a working example linked to its course exercise', () => {
  assert.deepEqual(
    Object.keys(workshops),
    courses.map((c) => c.id),
  )
  for (const c of courses) {
    const w = workshops[c.id]
    const exercise = challenges[c.id]
    assert.ok(w.rows.length >= 3 && w.rows.every((row) => row.length === w.columns.length), c.id)
    for (const field of ['title', 'concept', 'explain', 'pitfall', 'experiment', 'prompt'])
      assert.ok(w[field].length > 16, c.id + ' ' + field)
    const file = JSON.parse(projectData(c))
    assert.deepEqual(file.inputs, w.data)
    const result = evaluate(vm, exercise.solution, exercise.name, file.exercise.arguments)
    assert.ok(
      !result.error && matches(result.value, file.exercise.expected),
      c.id + ' ' + JSON.stringify(result),
    )
  }
})

test('All offline starter files expose missing cases and pass after adding the reference function', () => {
  for (const course of courses) {
    const c = challenges[course.id]
    const script = starterFile(course)
    const verify = (source) =>
      evaluate(
        vm,
        'function run(){\nconst process={exitCode:0}\n' + source + '\nreturn process.exitCode\n}',
        'run',
        [],
      )
    const initial = verify(script)
    assert.equal(initial.value, 1, course.id + ' ' + initial.error)
    const completed = verify(script.replace(c.starter, () => c.solution))
    assert.equal(completed.value, 0, course.id + ' ' + JSON.stringify(completed))
    assert.match(completed.logs.at(-1), /checks passed/)
  }
})

test('A project report contains only selected milestones, that project’s prompts and literal notes', () => {
  const report = reportFile(courses[0], { prediction: 'abc\n# note', reflection: 'two trips' }, [
    'programming/build',
    'other/extend',
  ])
  assert.match(report, /    abc\n    # note/)
  assert.match(report, /two trips/)
  assert.equal((report.match(/\[x\]/g) || []).length, 1)
  assert.equal((report.match(/\[ \]/g) || []).length, 2)
  assert.ok(report.includes(workshops.programming.prompt))
  assert.ok(!report.includes(workshops.capstone.prompt))
})
