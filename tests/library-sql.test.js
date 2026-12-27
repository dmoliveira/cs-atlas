import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import test from 'node:test'

function statements(slug) {
  const text = readFileSync('lessons/databases/applications/' + slug + '.md', 'utf8')
  return [...text.matchAll(/^~~~sql\n([\s\S]*?)\n~~~$/gm)].map((m) => m[1])
}

test('The lending cases run against SQLite with history, missing matches and a repeated return', (t) => {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  const query = (sql, ...params) =>
    db
      .prepare(sql)
      .all(...params)
      .map((row) => Object.values(row))
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE Books(book_id INTEGER PRIMARY KEY, title TEXT NOT NULL);
    CREATE TABLE Copies(copy_id INTEGER PRIMARY KEY, book_id INTEGER NOT NULL REFERENCES Books);
    CREATE TABLE Readers(reader_id INTEGER PRIMARY KEY, email TEXT NOT NULL);
    CREATE TABLE Loans(
      loan_id INTEGER PRIMARY KEY,
      copy_id INTEGER NOT NULL REFERENCES Copies,
      reader_id INTEGER NOT NULL REFERENCES Readers,
      due_day INTEGER NOT NULL,
      returned_at TEXT
    );
    INSERT INTO Books VALUES (42, 'River Maps'), (55, 'Echo');
    INSERT INTO Copies VALUES (101, 42), (102, 42), (103, 55), (104, 55);
    INSERT INTO Readers VALUES (1,'a'), (2,'b'), (3,'c'), (4,'d');
  `)
  db.exec(statements('keys')[0])
  const insert = db.prepare('INSERT INTO Loans VALUES (?,?,?,?,?)')
  insert.run(61, 101, 1, 10, null)
  insert.run(62, 102, 3, 5, 'returned')
  insert.run(63, 102, 3, 8, 'returned')
  assert.throws(() => insert.run(64, 101, 2, 15, null), /UNIQUE/)
  assert.throws(() => insert.run(64, 999, 2, 15, null), /FOREIGN KEY/)
  const [left, exists] = statements('joins')
  for (const sql of [left, exists]) assert.deepEqual(query(sql), [[102], [103], [104]])
  const [overdue, totals] = statements('grouping')
  insert.run(64, 102, 1, 19, null)
  insert.run(65, 104, 4, 20, null)
  assert.deepEqual(query(overdue), [[1, 2]])
  assert.deepEqual(query(totals), [
    [1, 2],
    [2, 0],
    [3, 0],
    [4, 1],
  ])
  const [report, index] = statements('indexes')
  db.exec(index)
  assert.deepEqual(query(report), [
    [10, 61],
    [19, 64],
  ])
  const [titles] = statements('normalization')
  assert.deepEqual(query(titles), [
    [61, 'River Maps', 'a', 10],
    [62, 'River Maps', 'c', 5],
    [63, 'River Maps', 'c', 8],
    [64, 'River Maps', 'a', 19],
    [65, 'Echo', 'd', 20],
  ])
  const [closeLoan] = statements('transactions')
  db.exec('BEGIN')
  assert.deepEqual(query(closeLoan, 'today', 61), [[101]])
  db.exec('ROLLBACK')
  assert.deepEqual(query(left), [[103]])
  assert.deepEqual(query(closeLoan, 'today', 61), [[101]])
  insert.run(66, 101, 4, 22, null)
  assert.deepEqual(query(closeLoan, 'tomorrow', 61), [])
  assert.deepEqual(query(exists), [[103]])
})
