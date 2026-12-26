import { parseChapter } from './chapters.js'

// Load the requested chapter and its course's shared check feedback on demand.
const checks = import.meta.glob('../lessons/*/checks.json', { import: 'default' })
const files = import.meta.glob('../lessons/*/*.md', { query: '?raw', import: 'default' })
const fileFor = (l) => files['../lessons/' + l.course.id + '/' + l.slug + '.md']
const reading = new Map()
export const hasChapter = (l) => Boolean(fileFor(l))
export function readChapter(l) {
  if (!reading.has(l.slug)) {
    reading.set(
      l.slug,
      Promise.all([
        fileFor(l)(),
        import('./figures/index.js').catch(() => null),
        checks['../lessons/' + l.course.id + '/checks.json']().catch(() => null),
      ])
        .then(([text, models, prompts]) =>
          parseChapter(text, models?.figures[l.slug], prompts?.[l.slug]),
        )
        .catch(() => null),
    )
  }
  return reading.get(l.slug)
}
