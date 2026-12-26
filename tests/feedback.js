import { readFileSync } from 'node:fs'
import { courses } from '../src/catalog.js'

export const byCourse = Object.fromEntries(
  courses.map((course) => [
    course.id,
    JSON.parse(readFileSync('lessons/' + course.id + '/checks.json', 'utf8')),
  ]),
)
export const checks = Object.assign({}, ...Object.values(byCourse))
