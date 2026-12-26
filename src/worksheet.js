import { investigations } from './data/investigations.js'
import { labLink } from './labSettings.js'

export const lessonUrl = (path, lesson) => '#/lesson/' + lesson.slug + '?path=' + path.id
export const experimentUrl = (path, step) =>
  labLink(step.lab, investigations[path.id].stages[step.number - 1].setup) + '&path=' + path.id

// Build from public prompts only. The worksheet never receives study state.
export function worksheet(path, base) {
  const { stages, goal } = investigations[path.id]
  const lines = ['# ' + path.title, 'CS Atlas · Guided path', path.summary, '## Final submission', goal]
  for (const [i, step] of path.steps.entries()) {
    const task = stages[i]
    lines.push(
      '## ' + step.number + '. ' + step.title,
      step.course.name + ' · Year ' + step.course.year,
      step.lessons.map((l) => '- [ ] [' + l.title + '](' + base + lessonUrl(path, l) + ')').join('\n'),
      task.context,
      task.question,
      '**My prediction**\n\n____',
      '[Open the lab with these settings](' + base + experimentUrl(path, step) + ')',
      task.experiment,
      '**What I observed**\n\n____',
      '**What changed my thinking**\n\n____',
      '### Take it further',
      task.extend,
      '**Evidence**\n\n____',
    )
  }
  lines.push(
    '## Compare with a partner',
    'Swap predictions. Find the first point at which your reasoning differs. Record one test that would settle the difference.',
  )
  return lines.join('\n\n') + '\n'
}
