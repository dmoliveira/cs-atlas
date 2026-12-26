import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import { lessons } from '../src/catalog.js'

// Execute only the repository's own teaching examples. No student input is read.
// Each listing gets a new scope, even if a previous example used the same names.
const blocks = new Map()
const exercised = new Set()
for (const l of lessons.slice(0, 36)) {
  const md = readFileSync('lessons/' + l.course.id + '/' + l.slug + '.md', 'utf8')
  for (const [i, m] of [...md.matchAll(/^~~~js\n([\s\S]*?)\n~~~$/gm)].entries())
    blocks.set(l.slug + (i + 1), m[1])
}
function example(id, expression, helpers = {}, transform = (s) => s) {
  assert.ok(blocks.has(id), id)
  const source = transform(blocks.get(id))
  const value = runInNewContext(
    source + '\n;(' + expression + ')',
    { ...helpers },
    { filename: id + '.js', timeout: 1500 },
  )
  exercised.add(id)
  return value
}
function expect(id, expression, result) {
  assert.deepEqual(structuredClone(example(id, expression)), result, id)
}

test('Foundations listings match the traces, including the deliberate off-by-one bug', () => {
  expect('values1', '[opening,available,missing]', [12, 10, 2])
  expect('values2', '[home,away]', [9, 14])
  expect('branches1', 'price', 0)
  expect('branches2', 'fee', 5)
  expect('loops1', 'total', 9)
  expect('loops2', '[riders,stop]', [9, 3])
  expect('functions1', '[boxesFor(0),boxesFor(6),shipment]', [0, 1, 3])
  expect('functions2', '[14,15,16,75,76].map(charge)', [0, 0, 3, 3, 6])
  expect('types1', '[joined,charged]', ['123', 15])
  expect('types2', '[" 2 ","0","12","13","2.0",""].map(tickets)', [2, null, 12, null, null, null])
  expect('types3', '[order("0007","3"),order("7","3")]', [['0007', 21], null])
  expect('debugging1', '[total(1),total(4)]', [0, 6])
  expect('debugging2', 'maximum([-4,-1,-8])', -1)
  expect('induction1', '[total([]),total([2,3,4])]', [0, 9])
})

test('Boolean and arithmetic listings satisfy the complete bit tables', () => {
  const lamps = example('boolean1', 'printerLamps')
  const add = example('adder1', 'column')
  const choose = example('multiplexers1', 'select4')
  for (const a of [0, 1])
    for (const b of [0, 1]) {
      const { yellow, green } = lamps(Boolean(a), Boolean(b))
      assert.equal(yellow, a + b === 2)
      assert.equal(green, a + b === 1)
      assert.equal(choose(3, 12, 5, 10, a, b), [3, 12, 5, 10][2 * a + b])
      for (const c of [0, 1]) {
        const { bit, carry } = add(a, b, c)
        assert.equal(bit, (a + b + c) % 2)
        assert.equal(carry, Math.floor((a + b + c) / 2))
      }
    }
  expect('registers1', 'tick(tick({current:6,previous:4},9,true),12,false)', { current: 9, previous: 6 })
})

test('Data structure listings preserve identity, insertion order and membership', () => {
  const insert = example('arrays1', 'insert')
  const buffer = ['A', 'B', 'C', 'D', null]
  assert.equal(insert(buffer, 4, 1, 'X'), 5)
  assert.deepEqual(buffer, ['A', 'X', 'B', 'C', 'D'])
  assert.throws(() => insert(buffer, 5, 0, 'Y'), /No slot/)
  const { recordEdit, undo } = example('stacks1', '{recordEdit,undo}')
  const history = { done: [], redo: [] }
  const pic = []
  const draw = (v) =>
    recordEdit(history, {
      apply() {
        pic.push(v)
      },
      reverse() {
        pic.pop()
      },
    })
  draw(1)
  draw(2)
  undo(history)
  draw(3)
  assert.deepEqual(pic, [1, 3])
  assert.deepEqual(history.redo, [])
  const { enqueue, dequeue } = example('queues1', '{enqueue,dequeue}')
  const q = { slots: [undefined, undefined, 'A', 'B'], head: 2, count: 2 }
  enqueue(q, 'C')
  assert.equal(dequeue(q), 'A')
  enqueue(q, 'D')
  enqueue(q, 'E')
  assert.equal(enqueue(q, 'F'), false)
  assert.deepEqual(
    Array.from({ length: 4 }, () => dequeue(q)),
    ['B', 'C', 'D', 'E'],
  )
  assert.throws(() => dequeue(q), /Empty queue/)
  const lookup = example('trees1', 'lookup')
  const root = { key: 50, left: { key: 30, right: { key: 40, left: { key: 35 } } } }
  assert.equal(lookup(root, 35), root.left.right.left)
  assert.equal(lookup(root, 37), null)
  const reverse = example('links1', 'reverse')
  const remove = example('links2', 'withoutTwos')
  const list = [2, 2, 5, 2, 7, 2].reduceRight((next, value) => ({ next, value }), null)
  const five = list.next.next,
    seven = five.next.next
  assert.equal(reverse(reverse(list)), list)
  assert.equal(remove(list), five)
  assert.equal(five.next, seven)
  assert.equal(seven.next, null)
  expect('maps1', 'gradebook[0]', [
    { id: 12, score: 83 },
    { id: 52, score: 94 },
  ])
})

test('Search and sort listings match independent oracles on duplicates and empty inputs', () => {
  expect('growth1', '[[],[1,1],[2,3,1,5],[5,4,5]].map(duplicateSeat)', [false, true, false, true])
  const lower = example('bisection1', 'lowerBound')
  const order = example('sorting1', 'orderByPenalty')
  const merge = example('merge1', 'merge')
  for (let n = 0; n <= 20; n++) {
    const original = Array.from({ length: n }, (_, id) => ({
      time: (id * 17) % 7,
      score: (id * 17) % 7,
      id,
    }))
    const expected = [...original].sort((a, b) => a.time - b.time)
    assert.deepEqual(order([...original]), expected)
    const split = Math.floor(n / 2)
    const sorted = (items) => items.sort((a, b) => a.time - b.time)
    assert.deepEqual(
      [...merge(sorted(original.slice(0, split)), sorted(original.slice(split)))],
      expected,
    )
    const times = expected.map((r) => r.time)
    for (let x = -1; x <= 9; x++) assert.equal(lower(times, x), times.filter((t) => t < x).length)
  }
  const graph = new Map(
    ['AB', 'AC', 'BD', 'CD', 'CE', 'DF', 'EF'].reduce((rows, [a, b]) => {
      for (const [x, y] of [
        [a, b],
        [b, a],
      ])
        rows.set(x, [...(rows.get(x) || []), y])
      return rows
    }, new Map()),
  )
  const { distance, parent } = example('bfs1', 'routes')(graph, 'A')
  assert.equal(distance.get('F'), 3)
  assert.equal(parent.get('F'), 'D')
  assert.equal(distance.has('G'), false)
  const file = (size) => ({ kind: 'file', size })
  const root = { children: [file(3), { children: [file(4), file(5)] }, file(2)] }
  for (const sum of [example('recursion1', 'bytes'), example('recursion2', 'iterativeBytes')]) {
    assert.equal(sum(root), 14)
    assert.equal(sum({ children: [] }), 0)
  }
})

test('One activation causes one update even after additional renders', () => {
  const handlers = []
  const add = {
    addEventListener(name, fn) {
      assert.equal(name, 'click')
      handlers.push(fn)
    },
  }
  const count = {}
  const render = example('events1', 'render', {
    document: { querySelector: (s) => ({ '#add': add, '#count': count })[s] },
  })
  for (let i = 1; i <= 4; i++) {
    render()
    render()
    assert.equal(handlers.length, 1)
    handlers[0]()
    assert.equal(count.textContent, String(i))
  }
  const saved = new Set(),
    toggle = example('events2', 'toggle')
  assert.deepEqual(
    ['A', 'B', 'A', 'A'].map((id) => toggle(saved, id)),
    [1, 2, 1, 2],
  )
})

test('Only the current search can show a result or an error, including the clear-query extension', async () => {
  const clearIfEmpty = example('async2', 'clearIfEmpty')
  for (const clear of [false, true]) {
    const factory = example('async1', 'makeSearch', { clearIfEmpty }, (s) =>
      clear
        ? s.replace(
            'const ticket = ++latest',
            'const ticket = ++latest\n if (clearIfEmpty(query, show)) return',
          )
        : s,
    )
    const jobs = [],
      views = []
    const search = factory(
      () => new Promise((resolve, reject) => jobs.push({ resolve, reject })),
      (v) => views.push(v.phase),
    )
    const a = search('A'),
      b = search('B'),
      c = search(clear ? ' ' : 'C')
    jobs[1].reject(Error('late failure'))
    await b
    if (!clear) jobs[2].resolve(['result'])
    await c
    jobs[0].resolve(['stale'])
    await a
    assert.equal(jobs.length, clear ? 2 : 3)
    assert.deepEqual(
      views,
      clear ? ['loading', 'loading', 'empty'] : ['loading', 'loading', 'loading', 'ready'],
    )
    const retry = search('A')
    jobs.at(-1).reject(Error('current failure'))
    await retry
    assert.equal(views.at(-1), 'error')
  }
})

test('The timetable rejects invalid responses and a form correction clears the error', async () => {
  const books = example('http1', 'bookings', { fetch: async (response) => response })
  const json = (data) => Response.json(data)
  assert.deepEqual(await books(json([])), [])
  await assert.rejects(books(new Response('', { status: 404 })), /404/)
  await assert.rejects(books(new Response('hi')), /JSON schedule/)
  await assert.rejects(books(json({})), /booking names/)
  const check = example('forms1', 'checkSchedule')
  const date = {
    valueAsNumber: 11,
    setAttribute(k, v) {
      this[k] = v
    },
    removeAttribute(k) {
      delete this[k]
    },
  }
  const start = { valueAsNumber: 12 },
    message = {}
  assert.equal(check(start, date, message), false)
  assert.equal(date['aria-invalid'], 'true')
  assert.ok(message.textContent)
  date.valueAsNumber = 12
  assert.equal(check(start, date, message), true)
  assert.equal(date['aria-invalid'], undefined)
  assert.equal(message.textContent, '')
})

test('Every JavaScript listing in the first year has a behavior check', () => {
  assert.deepEqual(
    [...blocks.keys()].filter((id) => !exercised.has(id)),
    [],
  )
})
