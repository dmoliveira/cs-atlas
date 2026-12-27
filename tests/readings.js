import { existsSync, readFileSync } from 'node:fs'
import { figures } from '../src/figures/index.js'
import { parseChapter } from '../src/chapters.js'
import { parseApplication } from '../src/applications.js'
import { checks } from './feedback.js'

export function reading(l) {
  const folder = 'lessons/' + l.course.id + '/'
  const source = readFileSync(folder + l.slug + '.md', 'utf8')
  const path = folder + 'applications/' + l.slug + '.md'
  const application = existsSync(path) ? parseApplication(readFileSync(path, 'utf8')) : undefined
  return { ...parseChapter(source, figures[l.slug], checks[l.slug]), application }
}
