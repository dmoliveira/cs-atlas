import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import test from 'node:test'

function examples(slug) {
  const source = readFileSync('lessons/databases/' + slug + '.md', 'utf8')
  return [...source.matchAll(/^~~~sql\n([\s\S]*?)\n~~~$/gm)].map((m) => m[1])
}

const [schema] = examples('keys')
const [roster, equipment] = examples('joins')
const [indexed] = examples('indexes')
const [inventory, begin, book] = examples('transactions')
const [summary, half, repeat] = examples('grouping')
function setup(t, sessions, bookings) {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec(schema)
  db.exec("INSERT INTO students VALUES (7,'Noor'),(8,'Noor'),(9,'Leo'),(10,'May');")
  for (const [id, title, capacity] of sessions)
    db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(id, title, capacity)
  for (const [s, id] of bookings) db.prepare('INSERT INTO bookings VALUES (?,?)').run(s, id)
  const query = (sql) =>
    db
      .prepare(sql)
      .all()
      .map((row) => Object.values(row))
  return { db, query }
}

test('Required parent keys, duplicate pairs and the roster index use identity rather than names', (t) => {
  const { db, query } = setup(
    t,
    [
      [21, 'Soldering', 3],
      [22, 'Soldering', 3],
    ],
    [
      [7, 21],
      [8, 21],
    ],
  )
  const insert = db.prepare('INSERT INTO bookings VALUES (?,?)')
  assert.throws(() => insert.run(7, 21), /UNIQUE/)
  insert.run(7, 22)
  assert.throws(() => insert.run(16, 22), /FOREIGN KEY/)
  assert.throws(() => insert.run(9, 23), /FOREIGN KEY/)
  assert.throws(() => db.exec("INSERT INTO sessions VALUES (24,'Invalid',0)"), /CHECK/)
  const end = indexed.indexOf(';') + 1
  db.exec(indexed.slice(0, end))
  assert.deepEqual(query(indexed.slice(end)), [[7], [8]])
})

test('Roster keeps an empty session and independent counts avoid the two by three join', (t) => {
  const { db, query } = setup(
    t,
    [
      [21, 'Soldering', 4],
      [22, 'Robotics', 3],
      [23, 'Design', 5],
    ],
    [
      [7, 21],
      [8, 21],
      [9, 23],
    ],
  )
  assert.deepEqual(query(roster), [
    [21, 'Soldering', 7, 'Noor'],
    [21, 'Soldering', 8, 'Noor'],
    [22, 'Robotics', null, null],
    [23, 'Design', 9, 'Leo'],
  ])
  db.exec(
    'CREATE TABLE equipment(id INTEGER PRIMARY KEY,session_id INTEGER); INSERT INTO equipment VALUES (1,21),(2,21),(3,21);',
  )
  assert.deepEqual(query(equipment), [
    [21, 2, 3],
    [22, 0, 0],
    [23, 1, 0],
  ])
})

test('A duplicate rolls back the seat, the second booking commits and zero changed rows block admission', (t) => {
  const { db, query } = setup(t, [[21, 'Soldering', 3]], [[7, 21]])
  db.exec(inventory)
  db.exec('INSERT INTO inventory VALUES (21,2);')
  const check = () => query('SELECT remaining,(SELECT COUNT(*) FROM bookings) FROM inventory')
  db.exec(begin)
  assert.equal(query('SELECT changes()')[0][0], 1)
  assert.throws(() => db.exec(book.replace('(8, 21)', '(7, 21)')), /UNIQUE/)
  db.exec('ROLLBACK;')
  assert.deepEqual(check(), [[2, 1]])
  db.exec(begin)
  db.exec(book)
  assert.deepEqual(check(), [[1, 2]])
  db.exec(begin)
  db.exec(book.replace('(8, 21)', '(9, 21)'))
  db.exec(begin)
  assert.equal(query('SELECT changes()')[0][0], 0)
  db.exec('ROLLBACK;')
  assert.deepEqual(check(), [[0, 3]])
})

test('Grouped results respect capacity, zero matches, different student identities and weighting', (t) => {
  const { db, query } = setup(
    t,
    [
      [21, 'Lab', 4],
      [22, 'Empty', 3],
      [23, 'Lab', 5],
      [24, 'Full', 2],
    ],
    [
      [7, 21],
      [8, 21],
      [7, 23],
      [9, 23],
      [9, 24],
      [10, 24],
    ],
  )
  assert.deepEqual(query(summary), [
    [21, 'Lab', 4, 2, 2],
    [22, 'Empty', 3, 0, 3],
    [23, 'Lab', 5, 2, 3],
    [24, 'Full', 2, 2, 0],
  ])
  assert.deepEqual(query(half), [
    [21, 2],
    [24, 2],
  ])
  assert.deepEqual(query(repeat), [
    [7, 2],
    [9, 2],
  ])
  db.exec('UPDATE sessions SET capacity = 10 WHERE session_id = 21;')
  const rows = query(summary).filter(([id]) => id === 21 || id === 24)
  const mean = rows.reduce((s, [, , n, used]) => s + used / n, 0) / rows.length
  const seatShare = rows.reduce((s, [, , , used]) => s + used, 0) / rows.reduce((s, [, , n]) => s + n, 0)
  assert.equal(mean, 0.6)
  assert.equal(seatShare, 1 / 3)
})
