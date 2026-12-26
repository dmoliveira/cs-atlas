import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import release from '@jitl/quickjs-wasmfile-release-sync'
import { newQuickJSWASMModuleFromVariant } from 'quickjs-emscripten-core'
import { lessons } from '../src/catalog.js'
import { parseChapter } from '../src/chapters.js'
import { lessonRun, runExamples } from '../src/evaluator.js'

const vm = await newQuickJSWASMModuleFromVariant(release)
function read(l) {
  return readFileSync('lessons/' + l.course.id + '/' + l.slug + '.md', 'utf8')
}
test('Each printed experiment runs in the classroom engine and agrees with the source example', () => {
  const prompts = new Set()
  let sessions = 0
  for (const l of lessons) {
    const md = read(l)
    const c = parseChapter(md)
    const trials = [
      ...c.intro,
      ...c.topics.flatMap((t) => t.content),
      ...c.walk.before,
      ...c.walk.after,
      ...c.diagnosis.prompt,
      ...c.challenge.task,
      ...c.challenge.hint,
      ...c.challenge.solution,
    ]
      .filter((block) => block.trial)
      .map((block) => block.trial)
    assert.equal(trials.length, (md.match(/^~~~try/gm) || []).length)
    if (trials.length) sessions++
    for (const { prompt, source } of trials) {
      assert.ok(!prompts.has(prompt), prompt)
      prompts.add(prompt)
      const where = l.slug + ' · ' + prompt
      // Only run the checked-in teaching text here. Learner edits run inside the browser's worker.
      const lines = []
      runInNewContext(
        source,
        {
          console: {
            log(...args) {
              lines.push(
                args
                  .map((x) => (typeof x === 'string' ? x : (JSON.stringify(x) ?? String(x))))
                  .join(' '),
              )
            },
          },
        },
        { filename: l.slug + '.js', timeout: 1500 },
      )
      assert.ok(lines.length > 0 && lines.every((x) => x.trim() && x !== 'undefined'), where)
      const [answer] = runExamples(vm, lessonRun(source))
      assert.ok(!answer.error, where + ' ' + answer.error)
      assert.deepEqual(answer.logs, lines, where)
      if (process.env.SHOW_EXAMPLES) console.log(l.slug, answer.logs)
    }
  }
  assert.equal(prompts.size, 92)
  assert.equal(sessions, 76)
  console.log(prompts.size + ' editable examples across ' + sessions + ' sessions')
})
test('A lesson run stops on errors and isolates edits from the next run', () => {
  const go = (source) => runExamples(vm, lessonRun(source))[0]
  assert.deepEqual(go('globalThis.local=4\nconsole.log(local)').logs, ['4'])
  assert.deepEqual(go('console.log(typeof local, typeof fetch, typeof document)').logs, [
    'undefined undefined undefined',
  ])
  assert.match(go('function broken(').error, /SyntaxError/)
  assert.match(go('while (true) {}').error, /Time limit/)
  assert.deepEqual(go('console.log(7)').logs, ['7'])
})
test('A runnable example must attach to exactly one listing and offer a printable observation', () => {
  const md = read(lessons[0])
  const trial = '~~~try\n// What happens if you change the first number?\nconsole.log(opening)\n~~~'
  assert.throws(() => parseChapter(md.replace('~~~js', trial + '\n\n~~~js')))
  assert.throws(() =>
    parseChapter(
      md.replace(
        '~~~js',
        '~~~js\nvoid 0\n~~~\n\n' + trial.replace('console.log', 'alert') + '\n\n~~~js',
      ),
    ),
  )
})
