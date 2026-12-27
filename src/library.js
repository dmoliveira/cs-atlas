import { parseChapter } from './chapters.js'
import { parseApplication } from './applications.js'

// Load the requested chapter and its course's shared check feedback on demand.
const checks = import.meta.glob('../lessons/*/checks.json', { import: 'default' })
const files = import.meta.glob('../lessons/*/*.md', { query: '?raw', import: 'default' })
const applications = import.meta.glob('../lessons/*/applications/*.md', {
  query: '?raw',
  import: 'default',
})
const applicationFor = (l) =>
  applications['../lessons/' + l.course.id + '/applications/' + l.slug + '.md']
const fileFor = (l) => files['../lessons/' + l.course.id + '/' + l.slug + '.md']
const reading = new Map()
export const hasApplication = (l) => Boolean(applicationFor(l))
export const hasChapter = (l) => Boolean(fileFor(l))
export function readChapter(l) {
  if (!reading.has(l.slug)) {
    reading.set(
      l.slug,
      Promise.all([
        fileFor(l)(),
        import('./figures/index.js').catch(() => null),
        checks['../lessons/' + l.course.id + '/checks.json']().catch(() => null),
        applicationFor(l)?.()
          .then(parseApplication)
          .catch(() => null),
      ])
        .then(([text, models, prompts, application]) => ({
          ...parseChapter(text, models?.figures[l.slug], prompts?.[l.slug]),
          application,
        }))
        .catch(() => null),
    )
  }
  return reading.get(l.slug)
}
