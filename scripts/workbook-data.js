// One public dataset feeds the web interface, Markdown downloads and PDF workbook.
import { paths } from '../src/paths.js'
import { investigations } from '../src/data/investigations.js'
import { labs } from '../src/models.js'
import { lessonUrl, experimentUrl } from '../src/worksheet.js'

const base = 'https://dmoliveira.github.io/cs-atlas/'
const pages = paths.flatMap((p) =>
  p.steps.map((step, i) => {
    const { stages, goal } = investigations[p.id]
    const { context, experiment, question, extend } = stages[i]
    return {
      path: p.id,
      project: p.title,
      art: p.art - 24,
      title: step.title,
      year: step.number,
      url: base + '#/path/' + step.key,
      course: step.course.name,
      lessons: step.lessons.map((l) => [l.title, base + lessonUrl(p, l)]),
      lab: labs.find((l) => l.id === step.lab).title,
      labUrl: base + experimentUrl(p, step),
      context,
      experiment,
      question,
      extend,
      goal,
    }
  }),
)
console.log(JSON.stringify(pages))
