import first from './data/studio1.js'
import second from './data/studio2.js'
import third from './data/studio3.js'
import fourth from './data/studio4.js'
import { challenges } from './challenges.js'
export const workshops = { ...first, ...second, ...third, ...fourth }

// Only author-written starter code and public fixtures go in the runnable download.
// A downloaded exercise never embeds text from a local draft or an imported backup.
export function starterFile(course) {
  const challenge = challenges[course.id]
  const studio = workshops[course.id]
  const cases = challenge.cases.slice()
  if (!cases.some(([args]) => JSON.stringify(args) === JSON.stringify(studio.sample[0])))
    cases.push(studio.sample)
  return [
    '// CS Atlas · ' + course.name,
    '// ' + challenge.task,
    '// Edit the function below. Run with node ' + course.id + '-starter.mjs',
    '',
    challenge.starter,
    '',
    '// Each case contains the argument list followed by the expected value.',
    'const cases = [',
    ...cases.map((pair) => '  ' + JSON.stringify(pair) + ','),
    ']',
    '',
    'function same(actual, expected) {',
    '  if (Array.isArray(expected)) return Array.isArray(actual) && actual.length === expected.length && expected.every((x, i) => same(actual[i], x))',
    '  if (typeof expected === "number") return Number.isFinite(actual) && Math.abs(actual - expected) <= 1e-8 * Math.max(1, Math.abs(expected))',
    '  return actual === expected',
    '}',
    '',
    'let passed = 0',
    'for (const [i, [args, expected]] of cases.entries()) {',
    '  try {',
    '    const result = ' + challenge.name + '(...args)',
    '    if (same(result, expected)) passed++',
    '    else console.log("Case", i + 1, "expected", expected, "received", result)',
    '  } catch (error) {',
    '    console.log("Case", i + 1, error.message)',
    '  }',
    '}',
    'console.log(passed, "of", cases.length, "checks passed")',
    'if (passed !== cases.length) process.exitCode = 1',
    '',
  ].join('\n')
}

export function projectData(course) {
  const w = workshops[course.id]
  const [args, expected] = w.sample
  return (
    JSON.stringify(
      {
        title: course.project.title,
        assignment: course.project,
        inputs: w.data,
        experiment: w.experiment,
        exercise: { function: challenges[course.id].signature, arguments: args, expected },
        reflection: w.prompt,
      },
      null,
      2,
    ) + '\n'
  )
}

export function reportFile(course, journal, milestones) {
  const workshop = workshops[course.id]
  const indent = (text) =>
    (text?.trim() || 'Write your response here.')
      .split(/\r\n?|\n/)
      .map((line) => '    ' + line)
      .join('\n')
  const sections = [
    ['Prediction', 'What should happen on the smallest interesting input?', journal?.prediction],
    ['Evidence', 'Record one observed result and the steps needed to reproduce it.', journal?.evidence],
    ['Reflection', workshop.prompt, journal?.reflection],
  ]
  return [
    '# ' + course.project.title,
    'CS Atlas · ' + course.name + ' · Year ' + course.year,
    '## Milestones',
    ['build', 'verify', 'extend']
      .map(
        (key) =>
          '- [' + (milestones.includes(course.id + '/' + key) ? 'x' : ' ') + '] ' + course.project[key],
      )
      .join('\n'),
    '## Experiment',
    workshop.experiment,
    ...sections.flatMap(([title, desc, text]) => ['## ' + title, desc, indent(text)]),
    'Project page · https://dmoliveira.github.io/cs-atlas/#/project/' + course.id,
    '',
  ].join('\n\n')
}
