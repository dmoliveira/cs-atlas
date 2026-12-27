import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { lessons } from '../src/catalog.js'
import { parseApplication } from '../src/applications.js'
import { parseChapter, parts } from '../src/chapters.js'
import { figures } from '../src/figures/index.js'
import { figureNotes } from '../src/figures/model.js'
import { normalize } from '../src/reference.js'

function appliedSections(l, watch) {
  const file = resolve('lessons', l.course.id, 'applications', l.slug + '.md')
  watch(file)
  return parseApplication(readFileSync(file, 'utf8')).sections
}

// Course pages need only the headings. Keep the full search index and lessons lazy.
export function applicationTitles(watch = () => {}) {
  return Object.fromEntries(lessons.map((l) => [l.slug, appliedSections(l, watch).map((s) => s.title)]))
}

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
    for (const { part, title, question } of appliedSections(l, watch)) {
      const words = [...new Set(normalize(question).split(' '))].join(' ')
      rows.push([l.slug, part, title, words])
    }
    return rows
  })
}

export function readingSearchPlugin() {
  const index = 'virtual:reading-index'
  const titles = 'virtual:application-titles'
  return {
    name: 'atlas-reading-index',
    resolveId(source) {
      if (source === index || source === titles) return '\0' + source
    },
    load(source) {
      const watch = (file) => this.addWatchFile(file)
      if (source === '\0' + index) return 'export default ' + JSON.stringify(readingIndex(watch))
      if (source === '\0' + titles) return 'export default ' + JSON.stringify(applicationTitles(watch))
    },
  }
}
