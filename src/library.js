import { parseChapter } from './chapters.js'

// One small chunk per session, fetched on demand or from the offline copy.
const files = import.meta.glob('../lessons/*/*.md', { query: '?raw', import: 'default' })
const fileFor = (l) => files['../lessons/' + l.course.id + '/' + l.slug + '.md']
const reading = new Map()
export const hasChapter = (l) => Boolean(fileFor(l))
export function readChapter(l) {
  if (!reading.has(l.slug)) {
    reading.set(
      l.slug,
      fileFor(l)()
        .then(parseChapter)
        .catch(() => null),
    )
  }
  return reading.get(l.slug)
}
