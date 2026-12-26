import test from 'node:test'
import assert from 'node:assert/strict'
import release from '@jitl/quickjs-wasmfile-release-sync'
import { newQuickJSWASMModuleFromVariant } from 'quickjs-emscripten-core'
import { courses } from '../src/catalog.js'
import { challenges, customArguments } from '../src/challenges.js'
import { evaluate, matches, runExamples } from '../src/evaluator.js'

const vm = await newQuickJSWASMModuleFromVariant(release)

test('Every course has a coding exercise with an unfinished starter and a tested reference solution', () => {
  assert.deepEqual(
    Object.keys(challenges),
    courses.map((c) => c.id),
  )
  let count = 0
  for (const [id, c] of Object.entries(challenges)) {
    assert.ok(c.cases.length >= 4 && c.task && c.reasoning && c.hint, id)
    assert.ok(
      c.cases.every(
        ([args]) => args.length === c.signature.slice(c.name.length + 1, -1).split(',').length,
      ),
      id,
    )
    assert.equal(new Set(c.cases.map(([a]) => JSON.stringify(a))).size, c.cases.length)
    const results = runExamples(vm, { ...c, code: c.solution })
    assert.ok(
      results.every((row) => row.ok),
      id + ' ' + JSON.stringify(results),
    )
    assert.equal(results.length, c.cases.length)
    const start = runExamples(vm, { ...c, code: c.starter })
    assert.ok(start.every((row) => !row.error) && start.some((row) => !row.ok), id)
    count += results.length
  }
  console.log(count + ' reference cases passed')
})
test('Run twice in isolation, interrupt an infinite loop and report errors without losing the engine', () => {
  const run = (source) => evaluate(vm, 'function run() { ' + source + ' }', 'run', [])
  assert.deepEqual(
    run(
      'return [typeof document,typeof localStorage,typeof fetch,typeof process,typeof postMessage,typeof WebAssembly] ',
    ).value,
    Array(6).fill('undefined'),
  )
  assert.equal(run('globalThis.saved=8; return saved').value, 8)
  assert.equal(run('return typeof saved').value, 'undefined')
  assert.match(run('for (;;) {}').error, /Time limit/)
  assert.match(run('return run()').error, /Stack limit/)
  assert.match(run('return [;').error, /SyntaxError/)
  assert.match(run('return NaN').error, /NaN/)
  assert.match(run('throw new Error("test")').error, /test/)
  assert.equal(run('console.log("ok", 1); return 4').logs[0], 'ok 1')
  assert.equal(run('return 2 + 2').value, 4)
})
test('Inputs are argument lists, output checks are typed and tolerate ordinary floating point error', () => {
  assert.deepEqual(customArguments('[1,"hi",null]'), [1, 'hi', null])
  for (const input of ['3', '{}', 'console.log(4)', '[' + '0,'.repeat(4500) + '0]'])
    assert.throws(() => customArguments(input))
  assert.ok(matches([0.3, [1]], [0.1 + 0.2, [1]]))
  for (const pair of [
    [null, 0],
    [false, 0],
    ['1', 1],
    [undefined, null],
    [[1], 1],
    [[], [1]],
  ])
    assert.equal(matches(...pair), false)
})

test('Cold-start time does not consume a case budget and the next poll enforces its deadline', (t) => {
  let time = 10
  t.mock.method(performance, 'now', () => time)
  const engine = {
    evalCode(source, options) {
      time += 1000
      assert.equal(options.shouldInterrupt(), false)
      time += 299
      assert.equal(options.shouldInterrupt(), false)
      time += 1
      assert.equal(options.shouldInterrupt(), true)
      return JSON.stringify({ value: true })
    },
  }
  assert.equal(evaluate(engine, 'function yes(){return true}', 'yes', []).value, true)
})
