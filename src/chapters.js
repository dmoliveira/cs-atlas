import { figureNotes } from './figures/model.js'

// The same Markdown is readable in the repository and on the site. Only a
// small set of blocks is needed. The reader renders plain text and React nodes.
export function readBlocks(text, firstListing) {
  const result = []
  const prose = (part) => {
    if (part.includes('~~~')) throw Error('Check code fences and language labels')
    if (part.trim())
      result.push(
        ...part
          .trim()
          .split(/\n\s*\n/)
          .map((p) => p.replace(/\s*\n\s*/g, ' ')),
      )
  }
  let start = 0
  for (const match of text.matchAll(/^~~~([\w-]+)\n([\s\S]+?)\n~~~$/gm)) {
    prose(text.slice(start, match.index))
    const [, language, code] = match
    if (language === 'try' || language === 'try-with-first') {
      const listing = result.at(-1)
      const [prompt, ...sample] = code.split('\n')
      if (
        listing?.language !== 'js' ||
        listing.trial ||
        !prompt.startsWith('// ') ||
        !prompt.slice(3).trim() ||
        !sample.join('\n').includes('console.log(')
      ) {
        throw Error('Put a prediction prompt and console output directly after a JavaScript listing')
      }
      const setup = language === 'try-with-first' ? firstListing : ''
      if (setup === listing.code) throw Error('Cannot include a listing twice')
      listing.trial = {
        prompt: prompt.slice(3).trim(),
        sample: sample.join('\n'),
        source: [setup, listing.code, sample.join('\n')].filter(Boolean).join('\n\n'),
      }
    } else result.push({ language, code })
    start = match.index + match[0].length
  }
  prose(text.slice(start))
  return result
}
function ordered(text) {
  const lines = text.trim().split('\n').filter(Boolean)
  if (lines.length !== 3 || lines.some((line, i) => !line.startsWith(i + 1 + '. ')))
    throw Error('Expected three numbered lines')
  return lines.map((line) => line.slice(3))
}
export function split(text, separator) {
  const pieces = text.split(separator)
  if (pieces.length !== 2) throw Error('Expected one ' + separator.trim())
  return pieces.map((x) => x.trim())
}
export function parseChapter(source, figure = null, check) {
  const markdown = source.replaceAll('\r\n', '\n').trim()
  const firstListing = markdown.match(/^~~~js\n([\s\S]*?)\n~~~$/m)?.[1]
  const blocks = (text) => readBlocks(text, firstListing)
  const sections = markdown
    .split(/^#{1,2} /m)
    .slice(1)
    .map((part) => {
      const [title, ...rest] = part.split('\n')
      return { title: title.trim(), body: rest.join('\n').trim() }
    })
  if (sections.length !== 6 || sections.some((part) => !part.title || !part.body))
    throw Error('Expected an opening question and five titled sections')
  const [opening, first, second, walk, diagnosis, challenge] = sections
  const table = walk.body.match(/^\|.+\|$/gm)
  if (!table || table.length < 5) throw Error('A worked problem needs a table of at least three rows')
  const [before, after] = split(walk.body, table.join('\n'))
  const [columns, separator, ...rows] = table.map((line) =>
    line
      .slice(1, -1)
      .split('|')
      .map((cell) => cell.trim()),
  )
  if (
    columns.length < 2 ||
    columns.length > 5 ||
    separator.some((x) => !/^:?-{3,}:?$/.test(x)) ||
    [separator, ...rows].some((row) => row.length !== columns.length || row.some((x) => !x))
  )
    throw Error('Check table columns')
  const [problem, answers] = split(diagnosis.body, '### Feedback')
  const [prompt, orderedLines] = split(problem, '\n\n1. ')
  const statements = ordered('1. ' + orderedLines)
  const responses = ordered(answers)
  const prefix = '**First error.** '
  if (responses.filter((line) => line.startsWith(prefix)).length !== 1)
    throw Error('Mark exactly one first error')
  const [task, rest] = split(challenge.body, '### Hint')
  const [hint, solution] = split(rest, '### Solution')
  if (![prompt, task, hint, solution, before, after].every(Boolean)) throw Error('Incomplete problem')
  return {
    figure,
    check,
    question: opening.title,
    intro: blocks(opening.body),
    topics: [first, second].map(({ title, body }) => ({ title, content: blocks(body) })),
    walk: { title: walk.title, before: blocks(before), after: blocks(after), columns, rows },
    diagnosis: {
      title: diagnosis.title,
      prompt: blocks(prompt),
      statements,
      correct: responses.findIndex((line) => line.startsWith(prefix)),
      feedback: responses.map((line) => line.replace(prefix, '')),
    },
    challenge: {
      title: challenge.title,
      task: blocks(task),
      hint: blocks(hint),
      solution: blocks(solution),
    },
    words: markdown.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu).length,
    markdown,
  }
}

export const applicationParts = ['case', 'variation', 'implementation', 'experiment']
export const parts = [
  'start',
  'idea',
  'reasoning',
  'method',
  'walkthrough',
  'diagnosis',
  'challenge',
  ...applicationParts,
  'checks',
  'notes',
]
const online = 'https://dmoliveira.github.io/cs-atlas/#/'
function reviewAnswers(l, guide, check) {
  return [
    '**Knowledge check**  ' + l.answer + '. ' + l.why,
    ...(check ? ['**Follow-up**  ' + check.explanation] : []),
    '**Concept check**  ' + String.fromCharCode(65 + guide.correct) + '. ' + guide.explain,
    '**Independent practice**  ' + guide.walkthrough,
  ]
}

function reviewQuestions(l, guide, check) {
  return [
    '## Worked example',
    l.example,
    '## Knowledge check',
    l.question,
    ...(check ? ['## Follow-up', check.followUp] : []),
    '## Concept check',
    guide.ask,
    guide.choices.map((text, i) => String.fromCharCode(65 + i) + '. ' + text).join('  \n'),
    '## Practice on your own',
    l.task,
  ]
}

function lessonLink(l) {
  return '[Open this lesson](' + online + 'lesson/' + l.slug + ')'
}

function printable(chapter) {
  if (!chapter.figure) return chapter.markdown
  const next = '\n## ' + chapter.walk.title
  return chapter.markdown.replace(next, () => '\n' + figureNotes(chapter.figure) + '\n' + next)
}

export function chapterFile(l, chapter, guide) {
  return (
    [
      '# ' + l.title,
      l.idea,
      printable(chapter).replace(/^(#{1,3}) /gm, '#$1 '),
      ...(chapter.application ? [chapter.application.markdown.replace(/^(#{1,3}) /gm, '#$1 ')] : []),
      ...reviewQuestions(l, guide, chapter.check),
      '## Check your work',
      ...reviewAnswers(l, guide, chapter.check),
      lessonLink(l),
    ].join('\n\n') + '\n'
  )
}

// Keep the same lesson text, but collect feedback and solutions at the end
// so that the reader can also serve as a closed-book problem set.
export function courseFile(course, chapters, guides) {
  const chaptersText = []
  const key = []
  const contents = []
  for (const [i, l] of course.lessons.entries()) {
    const chapter = chapters[i]
    if (!chapter) throw Error('Missing reading for ' + l.title)
    const n = i + 1
    const guide = guides[l.slug]
    const applications = chapter.application?.sections ?? []
    const [main, withFeedback] = split(printable(chapter), '### Feedback')
    const [feedback, exercises] = split(withFeedback, '\n## ')
    const [exercise, solution] = split(exercises, '### Solution')
    contents.push(n + '. [' + l.title + '](#lesson-' + n + ')')
    chaptersText.push(
      '## Lesson ' + n,
      '**' + l.title + '**',
      l.idea,
      main.replace(/^(#{1,2}) /gm, '##$1 '),
      '#### ' + exercise.replace(/^### Hint/m, '##### Hint'),
      ...applications.map(
        ({ title, question }) => '#### ' + title + '\n\n' + question.replace(/^### /gm, '##### '),
      ),
      ...reviewQuestions(l, guide, chapter.check).map((v) => v.replace(/^## /, '#### ')),
      '[Check your answers](#answers-' +
        n +
        ') · ' +
        lessonLink(l) +
        (l.lab ? ' · [Interactive lab](' + online + 'lab/' + l.lab + ')' : ''),
    )
    key.push(
      '### Answers ' + n,
      '**' + l.title + '**',
      '#### Find the first mistake',
      feedback,
      '#### ' + chapter.challenge.title,
      solution,
      ...applications.map(
        ({ title, answer, reference }) => '#### ' + title + '\n\n' + (reference || answer),
      ),
      ...reviewAnswers(l, guide, chapter.check),
      '[Return to lesson ' + n + '](#lesson-' + n + ')',
    )
  }
  return (
    [
      '# ' + course.name,
      'CS Atlas · Year ' + course.year + ' · Course ' + course.number,
      course.summary,
      'Predict each row of a worked example before reading on. Identify the first incorrect step in each argument, then try the challenge before using its hint. Solutions and feedback follow the project.',
      contents.join('\n'),
      '[Course project](#course-project) · [Answer key](#answer-key) · [Online course](' +
        online +
        'course/' +
        course.id +
        ')',
      ...chaptersText,
      '## Course project',
      '**' + course.project.title + '**',
      course.project.build,
      course.project.verify,
      course.project.extend,
      '[Open the workshop](' + online + 'project/' + course.id + '?view=workshop)',
      '## Answer key',
      ...key,
    ].join('\n\n') + '\n'
  )
}
