import test from 'node:test'
import assert from 'node:assert/strict'
import { labs } from '../src/models.js'
import { subjects, labSettings, labLink } from '../src/labSettings.js'
import demos from '../src/data/demos.json' with { type: 'json' }
test('Every lab belongs to one collection and its four presets survive a link round trip', () => {
  assert.deepEqual(Object.values(subjects).flat().sort(), labs.map((l) => l.id).sort())
  for (const a of labs) {
    for (const { values } of demos[a.id]) {
      const [path, query] = labLink(a.id, values).split('?')
      assert.equal(path, '#/lab/' + a.id)
      assert.deepEqual(labSettings(a, query), values)
    }
    for (const text of [
      'set=',
      'set=oops',
      'set=1e2',
      'set=90000',
      'set=2.5',
      'set=3,,4',
      'set=',
      'set=1,1,1,1,1',
      'set=__proto__',
    ]) {
      assert.deepEqual(labSettings(a, text), a.initial)
    }
  }
})
