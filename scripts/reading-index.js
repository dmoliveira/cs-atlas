import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { lessons } from '../src/catalog.js'
import { parseApplication } from '../src/applications.js'
import { parseChapter, parts } from '../src/chapters.js'
import { figures } from '../src/figures/index.js'
import { figureNotes } from '../src/figures/model.js'
import { normalize } from '../src/reference.js'

// Search each section independently. Keep words in their original order and
// discard repeats, so opening Search never has to fetch 144 separate readings.
export function readingIndex(watch = () => {}) {
  return lessons.flatMap((l) => {
    const path = resolve('lessons', l.course.id, l.slug + '.md')
    watch(path)
    const { markdown } = parseChapter(readFileSync(path, 'utf8'))
    const rows = markdown
      .split(/^#{1,2} /m)
      .slice(1)
      .map((part, i) => {
        const [title, ...lines] = part.split('\n')
        if (parts[i + 1] === 'method') lines.push(figureNotes(figures[l.slug]).replace('### ', ''))
        const body = lines
          .filter((line) => !line.startsWith('~~~') && !line.startsWith('### '))
          .join(' ')
        const words = [...new Set(normalize(body).split(' '))].join(' ')
        return [l.slug, parts[i + 1], title, words]
      })
    const file = resolve('lessons', l.course.id, 'applications', l.slug + '.md')
    if (existsSync(file)) {
      watch(file)
      const { sections } = parseApplication(readFileSync(file, 'utf8'))
      for (const { part, title, question } of sections) {
        const words = [...new Set(normalize(question).split(' '))].join(' ')
        rows.push([l.slug, part, title, words])
      }
    }
    return rows
  })
}

export function readingSearchPlugin() {
  const id = 'virtual:reading-index'
  return {
    name: 'atlas-reading-index',
    resolveId(source) {
      if (source === id) return '\0' + id
    },
    load(source) {
      if (source === '\0' + id) {
        const data = readingIndex((file) => this.addWatchFile(file))
        return 'export default ' + JSON.stringify(data)
      }
    },
  }
}
