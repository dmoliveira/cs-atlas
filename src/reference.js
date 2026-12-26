import { lessonById } from './catalog.js'
import entries from './data/lexicon.js'

// Reuse the lesson slug as a stable identifier, even when a term is renamed.
export const glossary = entries
  .map(([title, id, definition, example]) => {
    const lesson = lessonById[id]
    return {
      key: 'glossary/' + id,
      kind: 'Glossary',
      title,
      lesson,
      definition,
      example,
      body: [lesson.course.name, lesson.title, definition, example].join(' '),
    }
  })
  .sort((a, b) => a.title.localeCompare(b.title, 'en'))

export const normalize = (value) =>
  value
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+#]+/gu, ' ')
    .trim()

export const sectionKind = 'Lesson section'

export function sectionResults(rows) {
  return rows.map(([slug, part, title, words]) => {
    const lesson = lessonById[slug]
    return {
      key: 'lesson/' + slug + '?part=' + part,
      kind: sectionKind,
      title,
      lesson,
      body: lesson.title + ' ' + lesson.course.name + ' ' + slug + ' ' + words,
    }
  })
}

// Match whole tokens, word prefixes and short plural variants. A literal title wins.
export function prepareSearch(items) {
  const records = items.map((item) => {
    const title = normalize(item.title)
    const words = normalize(item.kind + ' ' + item.title + ' ' + item.body).split(' ')
    return { item, title, titleWords: title.split(' '), words }
  })
  return (value, kind = '') => {
    const phrase = normalize(value)
    const terms = phrase.split(' ').filter(Boolean)
    const results = []
    for (const { item, title, titleWords, words } of records) {
      if (kind && item.kind !== kind) continue
      if (!terms.length) {
        results.push({ item, score: 0 })
        continue
      }
      const scores = terms.map((word) => {
        const singular = word.length > 3 && word.endsWith('s') ? word.slice(0, -1) : word
        if (titleWords.some((w) => w === word || w === singular)) return 10
        if (titleWords.some((w) => w.startsWith(word))) return 7
        if (words.includes(word) || words.includes(singular)) return 3
        if (words.some((w) => w.startsWith(word))) return 1
        return 0
      })
      if (scores.includes(0)) continue
      const exact =
        title === phrase ? 100 : title.startsWith(phrase) ? 40 : title.includes(phrase) ? 20 : 0
      results.push({ item, score: exact + scores.reduce((a, b) => a + b, 0) })
    }
    return results.sort((a, b) => b.score - a.score).map((r) => r.item)
  }
}
export const lookup = prepareSearch(glossary)

export function filterEntries(value, scope, saved) {
  return lookup(value).filter(
    ({ key, lesson: { course } }) =>
      scope === 'all' ||
      scope === course.id ||
      scope === String(course.year) ||
      (scope === 'saved' && saved.includes(key)),
  )
}

export function drawCards(entries, size = 12, random = Math.random) {
  const shuffled = entries.slice()
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    const temp = shuffled[j]
    shuffled[j] = shuffled[i]
    shuffled[i] = temp
  }
  return shuffled.slice(0, size)
}
