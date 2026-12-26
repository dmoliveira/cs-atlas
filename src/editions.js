// Each term adds a case study after three courses. Each course starts with
// its project and contents, followed by six four-page lessons.
export function bookPage(course, lessonNumber = 0) {
  const pos = (course.number - 1) % 6
  const start = 3 + pos * 25 + Math.floor(pos / 3)
  return lessonNumber ? start + 1 + (lessonNumber - 1) * 4 : start
}
export const fileFor = (year) => 'cs-atlas-year-' + year + '.pdf'
export const bookPath = (year) => './output/pdf/' + fileFor(year)
export const bookLink = (c, l) => bookPath(c.year) + '#page=' + bookPage(c, l?.number)
