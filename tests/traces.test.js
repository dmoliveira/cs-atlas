import test from 'node:test'
import assert from 'node:assert/strict'
import release from '@jitl/quickjs-wasmfile-release-sync'
import { newQuickJSWASMModuleFromVariant } from 'quickjs-emscripten-core'
import { courses } from '../src/catalog.js'
import { evaluate } from '../src/evaluator.js'
import { scenarios, trace } from '../src/traces.js'

test('Every introductory trace agrees with its JavaScript under all selectable inputs', async () => {
  const vm = await newQuickJSWASMModuleFromVariant(release)
  const expected = {
    values: [2, 1, 0],
    branches: [20, 23, 21],
    loops: [6, 1, 15],
    functions: [7, 1, -3],
    types: [6, 2, 14, 2],
    debugging: [3, 6],
  }
  assert.deepEqual(
    Object.keys(scenarios),
    courses[0].lessons.map((l) => l.slug),
  )
  for (const [id, [, values]] of Object.entries(scenarios)) {
    for (const k of values.keys()) {
      const { lines, steps, output } = trace(id, k)
      assert.ok(steps.length >= 3 && steps.every((s) => s.note.length > 15 && lines[s.line - 1]), id)
      const result = evaluate(
        vm,
        'function example(){\n' + lines.join('\n') + '\nreturn ' + output + '\n}',
        'example',
        [],
      )
      assert.equal(result.value, expected[id][k], id + ' ' + k + ': ' + result.error)
      assert.equal(steps.at(-1).vars[output], result.value, id + ' ' + k)
    }
  }
  assert.equal(
    trace('branches', 1).steps.some((s) => s.line === 4),
    false,
  )
  assert.equal(trace('types', 0).steps.at(-1).vars.joined, '42')
  assert.equal(trace('loops', 2).steps.filter((s) => s.line === 5).length, 5)
  assert.throws(() => trace('loops', 5))
})
