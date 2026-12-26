import { lessons } from './catalog.js'
import year1 from './data/practice/year1.json' with { type: 'json' }
import year2 from './data/practice/year2.json' with { type: 'json' }
import year3 from './data/practice/year3.json' with { type: 'json' }
import year4 from './data/practice/year4.json' with { type: 'json' }

export const guides = { ...year1, ...year2, ...year3, ...year4 }

export function pool(state, scope) {
  return lessons.filter(({ course, slug }) => {
    if (scope === 'missed') return state.concepts[slug]?.correct === false
    if (scope === 'studied') return Boolean(state.completed[slug])
    if (scope === 'saved')
      return state.saved.includes('lesson/' + slug) || state.saved.includes('course/' + course.id)
    return scope === 'all' || scope === String(course.year) || scope === course.id
  })
}

// Prefer unseen items, then those missed on the last attempt. Shuffle ties.
export function pick(list, concepts, size, random = Math.random) {
  const category = (id) => (!concepts[id] ? 0 : concepts[id].correct ? 2 : 1)
  const candidates = list.map((l) => ({ l, rank: category(l.slug), tie: random() }))
  return candidates
    .sort((a, b) => a.rank - b.rank || a.tie - b.tie)
    .slice(0, size)
    .map(({ l }) => l)
}

export function attempt(state, slug, choice, at = Date.now()) {
  const entry = { at, correct: guides[slug].correct === choice }
  return { ...state, concepts: { ...state.concepts, [slug]: entry } }
}
