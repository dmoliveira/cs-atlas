import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { volume, sourceVersion } from '../scripts/books/data.js'
import editions from '../scripts/books/editions.json' with { type: 'json' }
import { bookLink, fileFor } from '../src/editions.js'

test('The four downloadable editions match the source readings, models, projects and answer keys', () => {
  assert.deepEqual(
    editions.map((b) => b.year),
    [1, 2, 3, 4],
  )
  for (const record of editions) {
    const book = volume(record.year)
    const pdf = readFileSync('public/output/pdf/' + fileFor(book.year))
    assert.equal(book.subjects.length, 6)
    assert.equal(record.source, sourceVersion(book), 'Rebuild the printed edition for year ' + book.year)
    assert.equal(record.hash, createHash('sha256').update(pdf).digest('hex'))
    assert.equal(record.size, pdf.length)
    assert.equal(pdf.toString('ascii', 0, 5), '%PDF-')
    assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length, 192)
    const pages = [1, 2, 155, 192, ...book.cases.map((t) => t.page)]
    for (const course of book.subjects) {
      pages.push(course.page)
      assert.ok(bookLink(course).endsWith('#page=' + course.page))
      for (const [i, l] of course.lessons.entries()) {
        assert.ok(bookLink(course, { number: i + 1 }).endsWith('#page=' + l.page))
        pages.push(l.page, l.page + 1, l.page + 2, l.page + 3, l.keyPage)
      }
    }
    assert.deepEqual(
      pages.sort((a, b) => a - b),
      Array.from({ length: 192 }, (_, i) => i + 1),
    )
  }
})
