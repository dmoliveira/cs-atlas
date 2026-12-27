import { paths } from './paths.js'
import { glossary } from './reference.js'
import { terms } from './data/terms.js'
import { courses, lessons, lessonById } from './catalog.js'
import { labs } from './models.js'
export const storageKey = 'cs-atlas.v1'
export const day = 86400000
export function blank() {
  return {
    version: 1,
    concepts: {},
    drafts: {},
    lessonDrafts: {},
    implemented: [],
    predictions: [],
    journals: {},
    solved: [],
    drills: [],
    pathChecks: [],
    termChecks: [],
    diagnosed: [],
    saved: [],
    completed: {},
    notes: {},
    milestones: [],
    last: '',
    year: 1,
  }
}
export function record(state, id, now = Date.now()) {
  const old = state.completed[id]
  if (old?.due > now) return state
  const stage = Math.min((old?.stage ?? -1) + 1, 4)
  const due = now + [1, 3, 7, 14, 30][stage] * day
  return { ...state, completed: { ...state.completed, [id]: { stage, due } } }
}
export function dueLessons(state, now = Date.now()) {
  return lessons
    .filter((l) => state.completed[l.slug]?.due <= now)
    .sort((a, b) => state.completed[a.slug].due - state.completed[b.slug].due)
}
export const projectSteps = ['build', 'verify', 'extend']
export const variants = [1, 2, 3, 4]
export const drillKey = (slug, n) => slug + '/' + n
export const drillCount = (s, l) => variants.filter((n) => s.drills.includes(drillKey(l.slug, n))).length
export const drillLink = (s, l) =>
  'drill/' + l.slug + '/' + (variants.find((n) => !s.drills.includes(drillKey(l.slug, n))) || 1)
const drillKeys = new Set(lessons.flatMap((l) => variants.map((n) => drillKey(l.slug, n))))
export const predictionParts = ['case', 'variation', 'experiment']
const predictionKeys = new Set(
  lessons.flatMap((l) => predictionParts.map((part) => l.slug + '/' + part)),
)
const courseIds = new Set(courses.map((c) => c.id))
const termKeys = new Set(terms.flatMap((t) => t.checks.map((_, i) => t.number + '/' + i)))
const pathKeys = new Set(paths.flatMap((p) => p.steps.map((step) => step.key)))
const validSaves = new Set([
  ...paths.map((p) => 'path/' + p.id),
  ...glossary.map((g) => g.key),
  ...terms.map((t) => 'term/' + t.number),
  ...labs.map((a) => 'lab/' + a.id),
  ...courses.map((c) => 'code/' + c.id),
  ...lessons.map((l) => 'lesson/' + l.slug),
  ...lessons.map((l) => 'drill/' + l.slug),
  ...courses.map((c) => 'course/' + c.id),
  ...courses.map((c) => 'project/' + c.id),
])
const steps = new Set(courses.flatMap((c) => projectSteps.map((s) => c.id + '/' + s)))
export function parseBackup(text) {
  const data = JSON.parse(text)
  const requireValue = (ok) => {
    if (!ok) throw new Error('Invalid CS Atlas backup')
  }
  const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value)
  const known = (id) => Object.hasOwn(lessonById, id)
  requireValue(data?.version === 1 && isObject(data.notes) && isObject(data.completed))
  requireValue([1, 2, 3, 4].includes(data.year) && (data.last === '' || known(data.last)))
  const clean = blank()
  for (const [id, item] of Object.entries(data.completed)) {
    requireValue(
      known(id) &&
        isObject(item) &&
        Number.isSafeInteger(item.due) &&
        item.due > 0 &&
        item.due < 8640000000000000 &&
        [0, 1, 2, 3, 4].includes(item.stage),
    )
    clean.completed[id] = { stage: item.stage, due: item.due }
  }
  if (Object.hasOwn(data, 'concepts')) {
    requireValue(isObject(data.concepts))
    for (const [id, entry] of Object.entries(data.concepts)) {
      requireValue(
        known(id) &&
          isObject(entry) &&
          typeof entry.correct === 'boolean' &&
          Number.isSafeInteger(entry.at) &&
          entry.at >= 0 &&
          entry.at < 8640000000000000,
      )
      clean.concepts[id] = { at: entry.at, correct: entry.correct }
    }
  }
  if (Object.hasOwn(data, 'lessonDrafts')) {
    requireValue(isObject(data.lessonDrafts))
    for (const [id, value] of Object.entries(data.lessonDrafts)) {
      requireValue(known(id) && typeof value === 'string' && value.length <= 16000)
      clean.lessonDrafts[id] = value
    }
  }
  for (const [key, valid] of [
    ['implemented', known],
    ['predictions', (id) => predictionKeys.has(id)],
  ]) {
    if (!Object.hasOwn(data, key)) continue
    requireValue(Array.isArray(data[key]) && data[key].every(valid))
    clean[key] = [...new Set(data[key])]
  }
  if (Object.hasOwn(data, 'drafts')) {
    requireValue(isObject(data.drafts))
    for (const [id, value] of Object.entries(data.drafts)) {
      requireValue(courseIds.has(id) && typeof value === 'string' && value.length <= 16000)
      clean.drafts[id] = value
    }
  }
  if (Object.hasOwn(data, 'journals')) {
    requireValue(isObject(data.journals))
    for (const [id, entries] of Object.entries(data.journals)) {
      requireValue(courseIds.has(id) && isObject(entries))
      const fields = {}
      for (const [key, value] of Object.entries(entries)) {
        requireValue(
          ['prediction', 'evidence', 'reflection'].includes(key) &&
            typeof value === 'string' &&
            value.length <= 4000,
        )
        fields[key] = value
      }
      clean.journals[id] = fields
    }
  }
  if (Object.hasOwn(data, 'diagnosed')) {
    requireValue(Array.isArray(data.diagnosed) && data.diagnosed.every(known))
    clean.diagnosed = [...new Set(data.diagnosed)]
  }
  if (Object.hasOwn(data, 'termChecks')) {
    requireValue(Array.isArray(data.termChecks) && data.termChecks.every((k) => termKeys.has(k)))
    clean.termChecks = [...new Set(data.termChecks)]
  }
  if (Object.hasOwn(data, 'pathChecks')) {
    requireValue(Array.isArray(data.pathChecks) && data.pathChecks.every((id) => pathKeys.has(id)))
    clean.pathChecks = [...new Set(data.pathChecks)]
  }
  if (Object.hasOwn(data, 'drills')) {
    requireValue(Array.isArray(data.drills) && data.drills.every((id) => drillKeys.has(id)))
    clean.drills = [...new Set(data.drills)]
  }
  if (Object.hasOwn(data, 'solved')) {
    requireValue(Array.isArray(data.solved) && data.solved.every((id) => courseIds.has(id)))
    clean.solved = [...new Set(data.solved)]
  }
  for (const [id, note] of Object.entries(data.notes)) {
    requireValue(known(id) && typeof note === 'string' && note.length <= 8000)
    clean.notes[id] = note
  }
  for (const [key, set] of [
    ['saved', validSaves],
    ['milestones', steps],
  ]) {
    requireValue(Array.isArray(data[key]) && data[key].every((v) => set.has(v)))
    clean[key] = [...new Set(data[key])]
  }
  return { ...clean, year: data.year, last: data.last }
}
export function merge(a, b) {
  const journals = { ...b.journals }
  for (const [id, entries] of Object.entries(a.journals)) journals[id] = { ...journals[id], ...entries }
  const concepts = { ...a.concepts }
  for (const [id, answer] of Object.entries(b.concepts))
    if (!concepts[id] || concepts[id].at < answer.at) concepts[id] = answer
  const completed = { ...b.completed }
  for (const [id, v] of Object.entries(a.completed)) if (!(completed[id]?.due > v.due)) completed[id] = v
  return {
    ...a,
    completed,
    concepts,
    journals,
    last: a.last || b.last,
    drafts: { ...b.drafts, ...a.drafts },
    lessonDrafts: { ...b.lessonDrafts, ...a.lessonDrafts },
    implemented: [...new Set([...a.implemented, ...b.implemented])],
    predictions: [...new Set([...a.predictions, ...b.predictions])],
    diagnosed: [...new Set([...a.diagnosed, ...b.diagnosed])],
    termChecks: [...new Set([...a.termChecks, ...b.termChecks])],
    pathChecks: [...new Set([...a.pathChecks, ...b.pathChecks])],
    drills: [...new Set([...a.drills, ...b.drills])],
    solved: [...new Set([...a.solved, ...b.solved])],
    notes: { ...b.notes, ...a.notes },
    saved: [...new Set([...a.saved, ...b.saved])],
    milestones: [...new Set([...a.milestones, ...b.milestones])],
  }
}
export function toggle(list, id) {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id]
}
export function numericAnswer(value) {
  const clean = value.trim().replace(/^−/, '-')
  if (!/^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(clean)) return null
  const number = Number(clean)
  return Number.isFinite(number) ? number : null
}

export function matchAnswer(value, answer) {
  const number = numericAnswer(value)
  return number !== null && number === answer
}
