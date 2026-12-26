import test from 'node:test'
import assert from 'node:assert/strict'
import { createProgressStore, readProgress, itemPrefix } from '../src/progressStore.js'
import { blank, parseBackup, storageKey, toggle, merge, record } from '../src/study.js'

function session(raw = null) {
  const data = new Map([['unrelated', 'unrelated']])
  if (raw !== null) data.set(storageKey, raw)
  const storage = {
    get length() {
      return data.size
    },
    key(i) {
      return [...data.keys()].reverse()[i]
    },
    getItem(key) {
      return data.get(key) ?? null
    },
    setItem(key, value) {
      data.set(key, value)
    },
  }
  function tab() {
    const host = new EventTarget()
    host.localStorage = storage
    let queued
    host.requestAnimationFrame = (fn) => {
      queued = fn
      return 1
    }
    host.cancelAnimationFrame = () => {
      queued = undefined
    }
    const store = createProgressStore(host)
    const unsubscribe = store.subscribe(() => {})
    return {
      ...store,
      unsubscribe,
      event: (key, newValue) =>
        host.dispatchEvent(Object.assign(new Event('storage'), { key, newValue })),
      render: () => {
        const fn = queued
        queued = undefined
        fn?.()
      },
    }
  }
  return { tab, storage, data, read: () => readProgress(storage) }
}
const note = (id, text) => (s) => ({ ...s, notes: { ...s.notes, [id]: text } })
const bookmark = (id) => (s) => ({ ...s, saved: toggle(s.saved, 'lesson/' + id) })

test('Tabs editing distinct lessons, bookmarks and report fields never overwrite each other', () => {
  const db = session()
  const a = db.tab()
  const b = db.tab()
  a.update(note('values', 'a'))
  b.update(note('branches', 'b'))
  a.update(note('values', 'apple'))
  b.update(note('branches', 'berry'))
  a.update(bookmark('values'))
  b.update(bookmark('branches'))
  a.update((s) => ({ ...s, journals: { web: { reflection: 'Works' } } }))
  b.update((s) => ({ ...s, journals: { web: { evidence: 'Tested' } } }))
  assert.equal(b.snapshot().s.notes.branches, 'berry')
  assert.deepEqual(db.read().notes, { values: 'apple', branches: 'berry' })
  assert.deepEqual(new Set(db.read().saved), new Set(['lesson/values', 'lesson/branches']))
  assert.deepEqual(db.read().journals, { web: { reflection: 'Works', evidence: 'Tested' } })
  const before = new Map(db.data)
  a.event(itemPrefix + 'notes/branches', 'an older value')
  a.event('unrelated', 'ignored')
  a.render()
  assert.deepEqual(a.snapshot().s, db.read())
  assert.deepEqual(db.data, before)
  a.update(bookmark('values'))
  b.event(itemPrefix + 'saved/lesson/values', 'null')
  b.render()
  assert.deepEqual(b.snapshot().s.saved, ['lesson/branches'])
  assert.equal(db.storage.getItem('unrelated'), 'unrelated')
  b.unsubscribe()
})

test('A single-record save remains readable after removing a bookmark, clearing a report and importing progress', () => {
  const legacy = JSON.stringify({
    ...blank(),
    notes: { values: 'first note' },
    journals: { web: { prediction: 'Keep', reflection: 'Remove' } },
    saved: ['lesson/values', 'code/programming'],
  })
  const db = session(legacy)
  const a = db.tab()
  a.update(bookmark('values'))
  a.update((s) => ({ ...s, journals: { web: { prediction: 'Keep' } } }))
  a.update(note('values', 'edited'))
  a.update((s) =>
    merge(
      s,
      record(
        {
          ...blank(),
          saved: ['lab/cube', 'lesson/branches'],
          year: 3,
          notes: { values: 'older' },
          drafts: { programming: 'test' },
        },
        'values',
        75,
      ),
    ),
  )
  a.update((s) => ({ ...s, last: 'values', year: 2 }))
  const expected = a.snapshot().s
  assert.deepEqual(db.read(), expected)
  assert.deepEqual(db.tab().snapshot().s.saved, ['code/programming', 'lab/cube', 'lesson/branches'])
  assert.deepEqual(expected.journals, { web: { prediction: 'Keep' } })
  assert.equal(expected.notes.values, 'edited')
  assert.equal(db.storage.getItem(storageKey), legacy)
  assert.deepEqual(parseBackup(JSON.stringify(expected)), expected)
})

test('Invalid or full storage preserves the previous save and unsaved writing for export', () => {
  const broken = session('{')
  const a = broken.tab()
  a.update(note('values', 'export this'))
  assert.ok(a.snapshot().error)
  assert.equal(a.snapshot().s.notes.values, 'export this')
  assert.equal(broken.storage.getItem(storageKey), '{')
  const full = session(JSON.stringify(blank()))
  const b = full.tab()
  full.storage.setItem = () => {
    throw new Error('quota')
  }
  b.update(note('branches', 'keep'))
  b.event(storageKey, JSON.stringify(blank()))
  b.render()
  b.update(note('values', 'also keep'))
  assert.ok(b.snapshot().error)
  assert.deepEqual(b.snapshot().s.notes, { branches: 'keep', values: 'also keep' })
  assert.deepEqual(full.read().notes, {})
})
