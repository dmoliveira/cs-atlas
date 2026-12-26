import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import { lessons } from '../src/catalog.js'

// Execute only the repository's own teaching examples. No student input is read.
// Each listing gets a new scope, even if a previous example used the same names.
const blocks = new Map()
const exercised = new Set()
for (const l of lessons) {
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
  expect('events2', "[afterClick(['add','log']),afterClick(['add','add']),afterClick([])]", [1, 2, 0])
  const saved = new Set(),
    toggle = example('events3', 'toggle')
  assert.deepEqual(
    ['A', 'B', 'A', 'A'].map((id) => toggle(saved, id)),
    [1, 2, 1, 2],
  )
})

test('Only the current search can show a result or an error, including the clear-query extension', async () => {
  const visible = example('async2', 'visible')
  assert.equal(
    visible(3, [
      [2, 'old'],
      [3, 'current'],
      [1, 'error'],
    ]),
    'current',
  )
  assert.equal(
    visible(3, [
      [2, 'error'],
      [1, 'stale'],
    ]),
    'loading',
  )
  assert.equal(
    visible(3, [
      [3, 'error'],
      [2, 'stale'],
    ]),
    'error',
  )
  const clearIfEmpty = example('async3', 'clearIfEmpty')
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

test('All byte values, UTF-8 boundaries, record layout and stream splits use the stated units', () => {
  const signed = example('signed1', 'signedByte')
  for (let i = 0; i <= 255; i++) assert.equal(signed(i), new Int8Array([i])[0])
  assert.throws(() => signed(256), /byte/)
  const record = example('bytes1', '[bytesNeeded,roundTrip,...payload]', { TextEncoder, TextDecoder })
  assert.deepEqual([...record], [6, 'Aé水', 65, 195, 169, 230, 176, 180])
  expect('endian1', '[kind,countLE,countBE,labelByte]', [9, 513, 258, 65])
  expect('lifetime1', '[left===right,left[0]]', [true, 'gold'])
  expect('lifetime2', 'readings', [1, 2, 1, 3])
  const saved = [{ name: 'Ink', rgb: [1, 2, 3] }]
  const draft = example('lifetime3', 'draftOf')(saved)
  draft[0].rgb[0] = 99
  draft[0].name = 'New'
  assert.deepEqual(saved, [{ name: 'Ink', rgb: [1, 2, 3] }])
  const reader = example('streams1', 'makeReader')
  example('streams2', 'testCuts')(reader)
  const short = reader()
  assert.equal(short.add(new Uint8Array(9)).length, 1)
  assert.throws(() => short.finish(), /Truncated/)
  const align = example('alignment1', 'alignUp')
  for (const [sizes, size] of [
    [[1, 8, 2, 4, 1], 32],
    [[8, 4, 2, 1, 1], 16],
    [[1, 4, 1, 2], 12],
  ]) {
    assert.equal(
      align(
        sizes.reduce((n, width) => align(n, width) + width, 0),
        Math.max(...sizes),
      ),
      size,
    )
  }
})

test('Reader and converter release only acquired resources, in reverse order even on failure', async () => {
  const read = example('ownership1', 'importOne')
  for (const result of ['ok', 'invalid', 'read', 'open']) {
    let closes = 0
    const job = read(async () => {
      if (result === 'open') throw Error('open')
      return {
        header: () => (result === 'invalid' ? 'OTHER' : 'ATLAS'),
        read() {
          if (result === 'read') throw Error('read')
          return 1
        },
        close: () => closes++,
      }
    }, 'sample')
    if (result === 'ok' || result === 'invalid') assert.equal((await job).ok, result === 'ok')
    else await assert.rejects(job, new RegExp(result))
    assert.equal(closes, result === 'open' ? 0 : 1)
  }
  const convert = example('ownership2', 'convert')
  for (const failure of ['source', 'dest', 'transfer', 'close', 'none']) {
    const order = []
    const open = (name) => async () => {
      if (failure === name) throw Error(name)
      return {
        async close() {
          order.push(name)
          if (name === 'dest' && failure === 'close') throw Error('close')
        },
      }
    }
    const job = convert(open('source'), open('dest'), async () => {
      if (failure === 'transfer') throw Error('transfer')
    })
    if (failure === 'none') await job
    else await assert.rejects(job, new RegExp(failure))
    assert.deepEqual(
      order,
      failure === 'source' ? [] : failure === 'dest' ? ['source'] : ['dest', 'source'],
    )
  }
})

test('Page reuse, overlap, cumulative delivery and framing traces reproduce the stated outcomes', () => {
  expect('replacement1', 'lru("ABCADAB",3)', { misses: 5, order: ['D', 'A', 'B'] })
  expect('replacement1', '[3,4].map(n=>lru("ABCD".repeat(10),n).misses)', [40, 4])
  const accept = example('sequence1', 'accept')
  const state = { next: 0, waiting: new Map() }
  let joined = ''
  for (const [pos, letters, ack] of [
    [0, 'ABCD', 4],
    [8, 'IJKL', 4],
    [0, 'ABCD', 4],
    [6, 'GHIJ', 4],
    [4, 'EF', 12],
  ]) {
    joined += accept(state, pos, letters).join('')
    assert.equal(state.next, ack)
  }
  assert.equal(joined, 'ABCDEFGHIJKL')
  assert.equal(state.waiting.size, 0)
  expect('framing1', '[0,2000,2001].map(n=>packetCost(n,1000,40).sent)', [0, 2080, 2121])
})

test('Reservations preserve stock on failures, rental prices respect the boundaries and reports have one send', async () => {
  const desk = example('contracts1', 'cameraDesk')(1)
  assert.deepEqual(
    [
      desk.reserve('A'),
      desk.reserve('A'),
      desk.reserve('B'),
      desk.release('A'),
      desk.release('A'),
      desk.reserve('B'),
    ],
    ['reserved', 'already reserved', 'full', 'released', 'absent', 'reserved'],
  )
  assert.equal(desk.available(), 0)
  const team = example('contracts2', 'reserveTeam'),
    holders = new Set(['A'])
  assert.deepEqual(
    [['B', 'B', 'C'], ['A', 'D'], ['D']].map((ids) => team(holders, 3, ids)),
    ['reserved', 'already reserved', 'full'],
  )
  assert.deepEqual([...holders], ['A', 'B', 'C'])
  const fee = example('tests1', 'rentalFee')
  for (let i = 0; i <= 200; i++) assert.equal(fee(i), [15, 45, 75, 105].filter((d) => i > d).length * 2)
  for (const i of [-1, 15.5]) assert.throws(() => fee(i), /whole minutes/)
  const { overdue, formatReport } = example('cohesion1', '{overdue,formatReport}')
  const produce = example('cohesion2', 'produceReport')
  const withGrace = example('cohesion3', 'withGrace')
  const loan = { tool: 'Drill', dueDay: 10, returned: false }
  const sent = []
  for (const [select, day] of [
    [overdue, 10],
    [overdue, 11],
    [withGrace, 12],
    [withGrace, 13],
  ]) {
    await produce(
      async () => [loan, { ...loan, returned: true }],
      () => day,
      (v) => sent.push(v),
      select,
      formatReport,
    )
  }
  assert.deepEqual(sent, ['', 'Drill', '', 'Drill'])
})

test('Property checker preserves multiplicity and dependency reachability handles diamonds and cycles', () => {
  const valid = example('invariants1', 'validOrder')
  assert.deepEqual(
    [[], [1, 2, 3], [1, 3, 2, 3], [1, 2, 3, 3]].map((a) => valid([3, 1, 3, 2], a)),
    [false, false, false, true],
  )
  const affected = example('dependencies1', 'affected')
  const needs = {
    calendar: ['planner', 'formatter'],
    planner: ['dates'],
    formatter: ['dates'],
    export: ['formatter'],
    search: ['tokenizer'],
  }
  const expected = ['dates', 'planner', 'formatter', 'calendar', 'export']
  assert.deepEqual([...affected(needs, 'dates')], expected)
  needs.planner.push('formatter')
  needs.formatter.push('planner')
  assert.deepEqual([...affected(needs, 'dates')], expected)
})

test('Geometry and acquisition examples agree with the worked measurements', () => {
  expect('vectors1', 'advance([2,1],[.3,.4],60)', [20, 25])
  const dot = example('dot1', 'dot')
  assert.equal(dot([8, -1], [6, 8]), 40)
  assert.equal(dot([1, -2], [2, 1]), 0)
  assert.throws(() => dot([1], [1, 2]), /dimension/)
  expect('matrices1', 'apply2([[2,-1],[1,3]],[-2,3])', [-7, 7])
  const quantize = example('quantize1', 'quantize')
  for (const [x, code, estimate, clipped] of [
    [-4, 0, -3.5, false],
    [-0.1, 3, -0.5, false],
    [0, 4, 0.5, false],
    [3.9, 7, 3.5, false],
    [5, 7, 3.5, true],
  ]) {
    assert.deepEqual({ ...quantize(x, -4, 4, 3) }, { code, estimate, clipped })
  }
  const avg = example('filter1', 'rollingMean')(4)
  assert.deepEqual([4, 4, 4, 4, 12, 12, 12, 12].map(avg), [1, 2, 3, 4, 6, 8, 10, 12])
  const conv = example('convolution1', 'convolve')
  assert.deepEqual([...conv([3, 1, 2], [2, 1, -1])], [6, 5, 2, 1, -2])
  assert.deepEqual([...conv(conv([2, 4, 8], [0.5, 0.5]), [1, -1])], [1, 2, 3, -2, -4])
  const bin = example('spectra1', 'bin')
  for (let k = 0; k < 4; k++)
    assert.ok(Math.abs(bin([1, 0, -1, 0], k).magnitude - (k % 2 ? 2 : 0)) < 1e-9)
  const tone = Array.from({ length: 100 }, (_, n) => Math.cos((2 * Math.PI * n * 10) / 200))
  for (let k = 0; k <= 50; k++) assert.ok(Math.abs(bin(tone, k).magnitude - (k === 5 ? 50 : 0)) < 1e-8)
})

test('Recognizer, scanner, closures, validator and instruction stack have independent expected results', () => {
  const accepts = example('automata1', 'endsIn01')
  for (let i = 1; i < 2048; i++) {
    const bits = i.toString(2).slice(1)
    assert.equal(accepts(bits), bits.endsWith('01'))
  }
  assert.ok(!accepts('a01'))
  const scan = example('tokens1', 'tokens')
  assert.deepEqual(
    Array.from(scan('a9 >= 120+7'), (v) => [v.text, v.start, v.end]),
    [
      ['a9', 0, 2],
      ['>=', 3, 5],
      ['120', 6, 9],
      ['+', 9, 10],
      ['7', 10, 11],
    ],
  )
  assert.throws(() => scan('a9 >= 120+@'), /10/)
  expect('scope1', 'totals', [11, 16])
  const player = example('scope2', 'player')
  const a = player(2),
    b = player(5)
  a.increase(3)
  b.increase(2)
  assert.equal(a.score(10), 15)
  assert.equal(b.score(1), 8)
  expect('scope3', '[captured,manufactured].map(xs=>xs.map(f=>f()))', [
    [0, 1, 2],
    [0, 1, 2],
  ])
  expect(
    'types-language1',
    "[{kind:'reserved',id:8},{kind:'full'},{kind:'unavailable'}].map(showBooking)",
    ['Booking 8', 'No places available', 'Unknown outcome'],
  )
  const valid = example('types-language2', 'isBooking')
  assert.deepEqual(
    [
      { kind: 'full' },
      { kind: 'full', id: 2 },
      { kind: 'reserved', id: 7 },
      { kind: 'reserved', id: '7' },
      null,
      [],
    ].map(valid),
    [true, false, true, false, false, false],
  )
  const evaluate = example('bytecode1', 'evaluate')
  assert.equal(
    evaluate([['PUSH', 12], ['PUSH', 2], ['PUSH', 3], ['ADD'], ['PUSH', 2], ['MUL'], ['SUB']]),
    2,
  )
  assert.throws(() => evaluate([['PUSH', 4], ['ADD'], ['PUSH', 9]]), /operand/)
  assert.throws(
    () =>
      evaluate([
        ['PUSH', 1],
        ['PUSH', 2],
      ]),
    /one answer/,
  )
  assert.throws(() => evaluate([['TEST']]), /Unknown op/)
  const receive = example('clocks1', 'receive')
  assert.equal(receive(receive(0, 2), 2), 4)
})

test('Model measurements, descent iterates, grouped splits and threshold sweep agree with the reader', () => {
  const error = example('loss1', 'errors')
  for (const [residuals, bias, mae, mse] of [
    [[0, 0, 0, 0, 10], 2, 2, 20],
    [[3, -3, 3, -3, 3], 0.6, 3, 9],
  ]) {
    assert.deepEqual({ ...error(residuals, Array(5).fill(0)) }, { bias, mae, mse, rmse: Math.sqrt(mse) })
  }
  expect('descent1', 'train(1,.75,5)', [1, 4, 2.5, 3.25, 2.875, 3.0625])
  expect('descent1', 'train(0,1,4)', [0, 6, 0, 6, 0])
  const separate = example('evaluation1', 'checkGroups')
  assert.ok(separate([{ device: 1 }], [{ device: 2 }], [{ device: 3 }]))
  assert.ok(!separate([{ device: 1 }], [{ device: 2 }], [{ device: 1 }]))
  const metrics = example('classification1', 'metrics')
  const rows = [0.95, 0.9, 0.8, 0.7, 0.65, 0.5, 0.4, 0.2].map((score, i) => ({
    score,
    fault: [0, 2, 3, 5].includes(i),
  }))
  const costs = [1, ...rows.map((r) => r.score)]
    .map((t) => metrics(rows, t))
    .map((r) => 2 * r.fp + 5 * r.fn)
  assert.deepEqual(costs, [20, 15, 17, 12, 7, 9, 4, 6, 8])
  assert.equal(metrics(rows, 1).precision, null)
  assert.equal(metrics(rows, 0.7).recall, 0.75)
})

test('Optimization choices return feasible schedules, paths and single-use items', () => {
  const schedule = example('greedy1', 'schedule')
  const talks = [
    [1, 9],
    [4, 6],
    [1, 2],
    [2, 4],
    [2, 7],
    [5, 8],
  ].map(([start, end]) => ({ start, end }))
  assert.deepEqual(structuredClone(schedule(talks)), [talks[2], talks[3], talks[1]])
  assert.equal(talks[0].end, 9)
  expect('dynamic1', 'shuttle([0,4,2,7,3,1,6])', { total: 11, path: [0, 2, 4, 6] })
  expect('dynamic1', 'shuttle([0])', { total: 0, path: [0] })
  const best = example('knapsack1', 'bestScore')
  const items = [
    [2, 3],
    [3, 5],
    [4, 7],
    [5, 8],
  ]
  assert.equal(best(items, 7), 12)
  for (let capacity = 0; capacity <= 15; capacity++) {
    const subsets = Array.from({ length: 1 << items.length }, (_, mask) =>
      items.filter((_, i) => mask & (1 << i)),
    )
    const sum = (rows, j) => rows.reduce((s, r) => s + r[j], 0)
    const optimal = Math.max(
      ...subsets.filter((rows) => sum(rows, 0) <= capacity).map((rows) => sum(rows, 1)),
    )
    assert.equal(best(items, capacity), optimal)
  }
})

test('Rendering examples respect homogeneous directions, visibility and geometry', () => {
  const place = example('spaces1', 'place2')
  const point = place([2, 1], Math.PI / 2, [5, 3])
  const vector = place([2, 1], Math.PI / 2, [5, 3], 0)
  assert.ok(Math.hypot(point[0] - 4, point[1] - 5) < 1e-12)
  assert.ok(Math.hypot(vector[0] + 1, vector[1] - 2) < 1e-12)
  expect('perspective1', 'project([1,.5,4],800,600,400,.1)', [500, 250])
  expect('perspective1', 'project([0,0,.01],800,600,400,.1)', null)
  const shade = example('raster1', 'shadeOpaque')
  const front = { color: 'blue', depth: 2 },
    back = { color: 'red', depth: 3 }
  assert.equal(shade(front, back), front)
  assert.equal(shade(front, { ...back, depth: 2 }), front)
  assert.deepEqual(structuredClone(shade(back, front)), front)
  const diffuse = example('lighting1', 'diffuse')
  assert.equal(diffuse([0, 0, 2], [0, 4, 3]), 0.6)
  assert.equal(diffuse([0, 0, 2], [0, 0, -1]), 0)
  assert.throws(() => diffuse([0, 0, 0], [0, 0, 1]), /Direction/)
  expect('barycentric1', 'barycentric([1,1],[5,1],[1,3],[2,2])', [0.25, 0.25, 0.5])
  assert.throws(
    () => example('barycentric1', 'barycentric')([1, 1], [2, 2], [3, 3], [1, 1]),
    /Degenerate/,
  )
  expect('clipping1', 'crossing([0,0,1],[8,0,5],2)', [2, 0, 2])
  expect('clipping1', 'crossing([8,0,5],[0,0,1],2)', [2, 0, 2])
})

test('Embedded listings distinguish press events from levels and preserve thresholds and units', () => {
  const sample = example('debounce1', 'button')(3)
  const events = Array.from('010111101000111', (v, i) =>
    sample(v === '1').press ? i + 1 : null,
  ).filter(Boolean)
  assert.deepEqual(events, [6, 15])
  expect('duty1', 'pwm(100000,100,.3)', { high: 30, actual: 0.3, frequency: 1000 })
  expect('duty1', '[-1,0.75,2].map(x=>pwm(100,10,x).high)', [0, 8, 10])
  const fan = example('hysteresis1', 'updateFan')
  let running = false
  assert.deepEqual(
    [28, 30, 29, 28, 26, 28, 31].map((t) => (running = fan(running, t))),
    [false, true, true, true, false, false, true],
  )
  const calibration = example('calibration1', 'calibration')
  const temp = calibration(320, 10, 1120, 50)
  assert.deepEqual([320, 720, 1120].map(temp), [10, 30, 50])
  assert.throws(() => calibration(320, 10, 320, 50), /Distinct/)
})

test('Performance and decision examples match tails, discounted costs and fixed points', () => {
  const percentile = example('tails1', 'percentile')
  const times = [18, 11, 10, 10, 11, 9, 12, 12, 14]
  assert.deepEqual(
    [0.01, 0.5, 0.95, 1].map((p) => percentile(times, p)),
    [9, 11, 18, 18],
  )
  assert.throws(() => percentile(times, 0), /fraction/)
  assert.equal(times[0], 18)
  const speedup = example('speedup1', 'speedup')
  assert.ok(Math.abs(speedup(0.8, 4, 0.05) - 1 / 0.45) < 1e-12)
  expect('minimax1', 'minimax([[3,9],[4,5]],true)', 4)
  expect('minimax1', 'minimax([[3,9],[4,5]],false)', 5)
  expect('returns1', '[0,.5,1].map(gamma=>discounted([-2,-1,4,8],gamma))', [-2, -0.5, 9])
  const sweep = example('bellman1', 'sweep')
  let state = { depot: 0, bay: 0 }
  for (const [depot, bay] of [
    [4, 10],
    [7, 11.6],
    [8.28, 12.8],
    [9.24, 13.312],
  ]) {
    state = sweep(state)
    assert.ok(Math.abs(state.depot - depot) < 1e-12 && Math.abs(state.bay - bay) < 1e-12)
  }
  for (let i = 0; i < 80; i++) state = sweep(state)
  assert.ok(Math.abs(state.depot - 175 / 17) < 1e-12 && Math.abs(state.bay - 240 / 17) < 1e-12)
})

test('The capstone retains unserved riders, regressions and ties in its reference calculations', () => {
  expect('model1', 'waits([0,1,1,3,5],[2,5],3)', [2, 1, 1, 2, 0])
  expect('model1', 'waits([0,0,0,0,1],[2],3)', [2, 2, 2, null, null])
  expect('communication1', "report([['A',8,6],['B',10,11],['C',12,9],['D',14,8],['E',6,6]])", {
    trips: 5,
    saved: 2,
    worse: ['B'],
  })
  const report = example('communication1', 'report')
  assert.throws(() => report([]), /Empty trial/)
  assert.throws(
    () =>
      report([
        ['A', 1, 1],
        ['A', 1, 1],
      ]),
    /ID/,
  )
  assert.throws(() => report([['A', 1, null]]), /wait/)
})

test('Every JavaScript listing in 144 lessons has a behavior check', () => {
  assert.deepEqual(
    [...blocks.keys()].filter((id) => !exercised.has(id)),
    [],
  )
})
