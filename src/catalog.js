import y1 from './data/year1.json' with { type: 'json' }
import y2 from './data/year2.json' with { type: 'json' }
import y3 from './data/year3.json' with { type: 'json' }
import y4 from './data/year4.json' with { type: 'json' }

export const years = ['Foundations', 'Core systems', 'Applied computing', 'Advanced engineering']
export const courses = [y1, y2, y3, y4].flatMap((list, i) =>
  list.map((c, j) => ({ ...c, year: i + 1, number: i * 6 + j + 1 })),
)
export const lessons = courses.flatMap((c) =>
  c.lessons.map((l, i) => ({ ...l, course: c, number: i + 1 })),
)
export const lessonById = Object.fromEntries(lessons.map((l) => [l.slug, l]))
export const repo = 'https://github.com/dmoliveira/cs-atlas'
export const support = 'https://buy.stripe.com/8x200i8bSgVe3Vl3g8bfO00'
