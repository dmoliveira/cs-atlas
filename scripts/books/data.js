import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { bookPage } from '../../src/editions.js'
import { courses, years } from '../../src/catalog.js'
import { parseChapter } from '../../src/chapters.js'
import { guides } from '../../src/practice.js'
import { terms } from '../../src/data/terms.js'
import { figures } from '../../src/figures/index.js'
import { snapshot } from '../../src/figures/model.js'
import readings from '../../src/data/reading.json' with { type: 'json' }

export const home = 'https://dmoliveira.github.io/cs-atlas/'
export const url = (path) => home + '#/' + path
export const pad = (n) => String(n).padStart(2, '0')
export { fileFor } from '../../src/editions.js'

// Readers contain only the same public data as the website. Keep code and
// diagram starting positions independent of any learner's current attempt.
export function volume(year) {
  const subjects = courses
    .filter((c) => c.year === year)
    .map((c, j) => {
      const checks = JSON.parse(readFileSync('lessons/' + c.id + '/checks.json', 'utf8'))
      return {
        ...c,
        page: bookPage(c),
        reading: readings[c.id],
        lessons: c.lessons.map((l, k) => {
          const chapter = parseChapter(readFileSync('lessons/' + c.id + '/' + l.slug + '.md', 'utf8'))
          const f = figures[l.slug]
          const trial = f && { title: f.title, question: f.question, ...snapshot(f) }
          const number = j * 6 + k + 1
          return {
            ...l,
            number,
            page: bookPage(c, k + 1),
            keyPage: 155 + number,
            followUp: checks[l.slug].followUp,
            explanation: checks[l.slug].explanation,
            chapter,
            trial,
            guide: guides[l.slug],
          }
        }),
      }
    })
  const cases = terms
    .slice(2 * (year - 1), 2 * year)
    .map((t, i) => ({ ...t, number: year * 2 - 1 + i, page: 78 + 76 * i }))
  return { year, name: years[year - 1], subjects, cases }
}

// The normal JavaScript test run detects stale material without requiring
// Python, a headless browser or font installation to rebuild every volume.
export function sourceVersion(book) {
  return createHash('sha256').update(JSON.stringify(book)).digest('hex')
}
