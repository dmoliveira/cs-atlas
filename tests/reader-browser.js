import { reading } from './readings.js'
import { checks as feedback } from './feedback.js'
import { bookLink } from '../src/editions.js'
import { figures } from '../src/figures/index.js'
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { preview } from 'vite'
import { readFileSync } from 'node:fs'
import { lessons, lessonById } from '../src/catalog.js'
import { chapterFile, courseFile } from '../src/chapters.js'
import { guides } from '../src/practice.js'
import { parseBackup } from '../src/study.js'
import { matches } from '../src/evaluator.js'
import AxeBuilder from '@axe-core/playwright'

const remote = process.env.ATLAS_URL
const server = remote
  ? null
  : await preview({ base: '/cs-atlas/', preview: { host: '127.0.0.1', port: 0 } })
const base = remote || server.resolvedUrls.local[0]
const browser = await (process.env.ENGINE === 'webkit' ? webkit : chromium).launch()
const ctx = await browser.newContext({ viewport: { width: 320, height: 780 } })
const page = await ctx.newPage()
const errors = []
page.setDefaultTimeout(remote ? 60000 : 24000)
page.on('pageerror', (e) => errors.push(e.message))
const btn = (name) => page.getByRole('button', { name, exact: true })
const download = async (name) => {
  const ready = page.waitForEvent('download')
  await btn(name).click()
  return readFileSync(await (await ready).path(), 'utf8')
}
async function layout() {
  const issue = await page.evaluate(async () => {
    await document.fonts.ready
    if (document.documentElement.scrollWidth > innerWidth) return 'Document overflows'
    return [...document.querySelectorAll('.chapter :is(p,pre,th,td,h2,button)')]
      .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 2)
      .map((el) => el.textContent.slice(0, 60))
  })
  assert.deepEqual(issue, [], page.url() + ' ' + JSON.stringify(issue))
}
async function runListing(box, first) {
  const action = (name) => box.getByRole('button', { name, exact: true })
  await action('Edit and run').click()
  const editor = box.getByLabel('Edit lesson example')
  const original = await editor.inputValue()
  assert.ok(original.includes('console.log('))
  await action('Run example').click()
  await box.locator('.trialOutput b').waitFor()
  assert.equal(await box.locator('.trialOutput b').textContent(), 'Output', page.url())
  assert.ok(await box.locator('.trialOutput pre').textContent())
  await layout()
  if (first) {
    const { violations } = await new AxeBuilder({ page }).analyze()
    assert.deepEqual(
      violations.map((v) => [v.id, v.nodes[0].target]),
      [],
    )
    const scratch = 'console.log("Temporary example", 5 + 7)'
    await editor.fill(scratch)
    await editor.press('Control+Enter')
    await box.getByText('Temporary example 12', { exact: true }).waitFor()
    await action('Reset').click()
    assert.equal(await editor.inputValue(), original)
    await action('Undo reset').click()
    assert.equal(await editor.inputValue(), scratch)
    assert.ok(!(await download('Download lesson notes')).includes('Temporary example'))
    await page.emulateMedia({ media: 'print' })
    try {
      assert.ok(!(await editor.isVisible()))
      assert.ok(await box.locator('.sourceListing').isVisible())
      assert.ok(await box.locator('.paperAnswer').isVisible())
      assert.equal(
        await page.locator('.walkTable tbody tr:visible').count(),
        await page.locator('.walkTable tbody tr').count(),
      )
      assert.ok(await page.locator('.paperChecks').isVisible())
      assert.ok(!(await page.locator('.note').isVisible()))
    } finally {
      await page.emulateMedia({ media: 'screen' })
    }
    await editor.fill('console.log(')
    await action('Run example').click()
    await box.getByText('Check your code').waitFor()
    await action('Reset').click()
    await editor.fill('while (true) {}')
    await action('Run example').click()
    await action('Stop').dispatchEvent('click')
    await action('Run example').waitFor()
  }
  await action('Close editor').click()
}

async function tryFeedback(l, full) {
  const box = page.locator('.lessonCheck')
  const input = box.getByLabel('Numeric answer')
  const { hint, retry, followUp, explanation } = feedback[l.slug]
  const submit = async (value) => {
    await input.fill(value)
    await input.press('Enter')
  }
  assert.equal(await box.locator('h3').textContent(), l.question)
  assert.ok(!(await box.locator('.checkFollowUp').isVisible()))
  await btn('Show check hint').click()
  assert.equal(await box.locator('.checkHint').textContent(), 'Hint. ' + hint)
  await btn('Hide check hint').click()
  assert.equal(await box.locator('.checkHint').count(), 0)
  if (full) {
    await submit('30%')
    await box.getByText(/Enter a number alone/).waitFor()
    await submit('999999999')
    assert.equal(await box.locator('.checkHint').textContent(), 'Hint. ' + hint)
    await btn('Hide check hint').click()
  }
  for (const [answer, message] of Object.entries(retry)) {
    await submit(answer.replace('-', '−'))
    assert.equal(await box.locator('.retryNote').textContent(), 'Try again. ' + message)
    assert.equal(await box.locator('.checkFollowUp').count(), 0)
    await layout()
  }
  await btn('Show solution').click()
  await box.getByText(followUp, { exact: true }).waitFor()
  const response = box.getByText(explanation, { exact: true })
  assert.ok(!(await response.isVisible()))
  await box.locator('summary').press('Enter')
  await response.waitFor()
  await layout()
  assert.equal(await box.locator('.status').count(), 0)
  if (full) {
    const { violations } = await new AxeBuilder({ page }).include('.lessonCheck').analyze()
    assert.deepEqual(
      violations.map((v) => [v.id, v.nodes[0].target]),
      [],
    )
    await page.emulateMedia({ media: 'print' })
    try {
      await page.locator('.paperChecks').getByText(followUp, { exact: true }).waitFor()
      assert.ok((await page.locator('.paperChecks').textContent()).includes(explanation))
      assert.ok(!(await box.isVisible()))
    } finally {
      await page.emulateMedia({ media: 'screen' })
    }
  }
  await btn('Hide solution').click()
  assert.equal(await box.locator('.checkFollowUp').count(), 0)
}

async function tryApplication(l, application, first) {
  const select = page.getByLabel('Jump to lesson section')
  const [one, two, task, experiment] = application.sections
  if (first) {
    await page.getByRole('button', { name: one.title, exact: true }).click()
    await page.waitForFunction(
      () => document.querySelector('#read-case')?.getBoundingClientRect().top < 130,
    )
  }
  for (const item of [one, two, experiment].filter(Boolean)) {
    const target = page.locator('.part-' + item.part)
    const prompt = target.locator('.prediction')
    const value = item.expected
    const isChoice = typeof value === 'string'
    await select.selectOption(item.part)
    assert.equal(await target.locator('h2').textContent(), item.title)
    const submit = async (response) => {
      if (isChoice) {
        await prompt.getByRole('button', { name: response, exact: true }).click()
      } else {
        await prompt.getByLabel('Your prediction').fill(response)
        await prompt.getByLabel('Your prediction').press('Enter')
      }
    }
    if (first) {
      await submit(
        isChoice ? (value === 'yes' ? 'No' : 'Yes') : Array(value.length).fill('9999999').join(','),
      )
      await prompt.getByText(/Try again/).waitFor()
      await prompt.getByRole('button', { name: 'Show hint' }).click()
      await prompt.locator('.caseHint').waitFor()
      await prompt.getByRole('button', { name: 'Check the reasoning' }).click()
      await prompt.getByRole('button', { name: 'Hide answer' }).click()
      await prompt.getByText('Make a prediction', { exact: true }).waitFor()
    }
    await submit(isChoice ? (value === 'yes' ? 'Yes' : 'No') : value.join(', ').replaceAll('-', '−'))
    await prompt.getByText('Prediction checked', { exact: true }).waitFor()
    await prompt.getByText('Correct.', { exact: true }).waitFor()
    await layout()
  }
  await select.selectOption('implementation')
  await page.locator('.openLessonEditor').click()
  const editor = page.getByLabel('JavaScript editor')
  assert.equal(await editor.inputValue(), task.starter)
  const tests = page.locator('.lessonEditor .testList li')
  const input = task.cases[0][0].map((arg) => JSON.stringify(arg)).join(', ')
  assert.equal(await tests.first().locator('code').first().textContent(), task.name + '(' + input + ')')
  await btn('Run tests').click()
  await page.locator('.lessonEditor .report.retry').waitFor()
  await editor.fill(task.solution)
  await editor.press('Control+Enter')
  await page.locator('.lessonEditor .report.success').waitFor()
  assert.equal(
    await page.locator('.lessonEditor .testList [aria-label=Passed]').count(),
    task.cases.length,
  )
  await btn('Show reference solution').click()
  await layout()
  if (first) {
    await btn('Reset starter').click()
    await btn('Undo reset').click()
    assert.equal(await editor.inputValue(), task.solution)
    const draft = task.solution + '\n// Private draft text'
    await editor.fill(draft)
    assert.ok(!(await download('Download lesson notes')).includes('Private draft text'))
    const { violations } = await new AxeBuilder({ page }).analyze()
    assert.deepEqual(
      violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]),
      [],
    )
    await page.emulateMedia({ media: 'print' })
    try {
      assert.ok(!(await editor.isVisible()))
      assert.ok(await page.locator('.part-case .paperAnswer').isVisible())
      assert.ok(await page.locator('.part-implementation .paperAnswer').isVisible())
    } finally {
      await page.emulateMedia({ media: 'screen' })
    }
    await page.goto(base + '#/lesson/' + l.slug + '?part=implementation')
    assert.equal(await editor.inputValue(), draft)
    await page.getByText('Tests passed', { exact: true }).waitFor()
  }
  if (!experiment) return
  await select.selectOption('experiment')
  const panel = page.locator('.experimentTrials')
  const rows = panel.locator('li')
  assert.equal(await rows.count(), experiment.trials.length)
  assert.equal(await panel.locator('.trialResult').count(), 0)
  await btn('Run trials').click()
  await panel.getByText('Four trials completed.').waitFor()
  for (const [i, trial] of experiment.trials.entries()) {
    const result = rows.nth(i).locator('.trialResult')
    const output = await result.locator('code').textContent()
    assert.ok(matches(JSON.parse(output), trial.expected), l.slug + ' ' + trial.label + ' ' + output)
    assert.equal(await result.locator('p').textContent(), trial.observation)
  }
  await btn('Compare my draft').click()
  await panel.getByText('Your draft matches 4 of 4 results.').waitFor()
  await btn('Show worked solution').click()
  await layout()
  if (first) {
    const { violations } = await new AxeBuilder({ page }).include('.part-experiment').analyze()
    assert.deepEqual(
      violations.map((v) => [v.id, v.nodes[0].target]),
      [],
    )
    await page.emulateMedia({ media: 'print' })
    try {
      assert.equal(await rows.locator('.paperAnswer:visible').count(), 4)
      assert.ok(await panel.locator('.prediction .paperAnswer').isVisible())
      assert.equal(await panel.locator('.trialResult:visible').count(), 0)
    } finally {
      await page.emulateMedia({ media: 'screen' })
    }
    await btn('Reset trials').click()
    assert.equal(await panel.locator('.trialResult').count(), 0)
    await editor.fill('function ' + task.signature + ' { return "Unexpected" }')
    await btn('Run trials').click()
    await btn('Compare my draft').click()
    await panel.getByText('Your draft matches 0 of 4 results.').waitFor()
    await editor.fill(task.solution)
    assert.equal(await panel.getByText('Draft differs', { exact: true }).count(), 0)
  }
}

try {
  const applied = []
  const seen = []
  let checks = 0,
    diagrams = 0
  for (const l of lessons) {
    if (process.env.YEAR && Number(process.env.YEAR) !== l.course.year) continue
    if (process.env.COURSE && process.env.COURSE !== l.course.id) continue
    const c = reading(l)
    await page.goto(base + '#/lesson/' + l.slug + '?part=walkthrough')
    await page.getByRole('heading', { level: 2, name: c.walk.title, exact: true }).waitFor()
    await page.waitForFunction(() => {
      const top = document.querySelector('#read-walkthrough')?.getBoundingClientRect().top
      return top >= 0 && top < 135
    })
    assert.equal(await page.locator('.lessonPDF').getAttribute('href'), bookLink(l.course, l))
    const rows = page.locator('.walkTable tbody tr:visible')
    assert.equal(await rows.count(), 1)
    await btn('Next row').press('Enter')
    assert.equal(await rows.count(), 2)
    if (!seen.length) {
      // Read the entire table forwards and backwards using just the keyboard.
      const nearRow = async () => {
        const footer = page.locator('.walkTable .rowControls').last()
        const bounds = await footer.boundingBox()
        assert.ok(bounds.y >= 57 && bounds.y + bounds.height <= 781, JSON.stringify(bounds))
      }
      for (let i = 2; i < c.walk.rows.length; i++) {
        await btn('Next row').press('Enter')
        await nearRow()
      }
      for (let i = 1; i < c.walk.rows.length; i++) {
        await btn('Previous row').press('Enter')
        await nearRow()
      }
      assert.equal(await rows.count(), 1)
    }
    await btn('Show all rows').click()
    assert.equal(await rows.count(), c.walk.rows.length)
    await page.getByLabel('Jump to lesson section').selectOption('diagnosis')
    const options = page.locator('.claims button')
    await options.nth((c.diagnosis.correct + 1) % 3).click()
    await page.getByText('Try another step.', { exact: true }).waitFor()
    await options.nth(c.diagnosis.correct).click()
    await page.getByText('You found it.', { exact: true }).waitFor()
    await btn('Show a hint').click()
    await btn('Show model solution').click()
    assert.equal(await page.locator('.part-challenge .revealedText').count(), 2)
    await layout()
    if (c.figure) {
      const panel = page.locator('.figureScreen')
      const figure = c.figure
      const output = panel.locator('.observation strong')
      const verify = async (values) => {
        const { headline, explanation, chart } = figure.compute(...values)
        assert.equal(await output.textContent(), headline, l.slug)
        assert.equal(await panel.locator('.observation div').textContent(), explanation, l.slug)
        assert.equal(await panel.getByRole('img').getAttribute('aria-label'), chart.alt, l.slug)
        assert.ok(
          await panel.evaluate((e) =>
            [...e.querySelectorAll('span,select,b,strong,div,input')].every(
              (t) => t.clientWidth === 0 || t.scrollWidth <= t.clientWidth + 2,
            ),
          ),
          l.slug + ' diagram overflow',
        )
      }
      await verify(figure.initial)
      const values = [...figure.initial]
      for (const [i, control] of figure.controls.entries()) {
        const field = panel.getByLabel(control.label, { exact: true })
        values[i] = values[i] === control.max ? control.min : control.max
        if (control.options) await field.selectOption(String(values[i]))
        else await field.press(values[i] === control.min ? 'Home' : 'End')
        await verify(values)
      }
      if (!diagrams) {
        // Handouts use the original experiment even after changing a control.
        const original = figure.compute(...figure.initial)
        const file = await download('Download lesson notes')
        assert.ok(file.includes(original.headline) && file.includes(original.chart.alt))
        assert.equal(file, chapterFile(l, c, guides[l.slug]))
        await page.emulateMedia({ media: 'print' })
        try {
          const paper = page.locator('.conceptFigure .paperAnswer')
          assert.ok(!(await panel.isVisible()))
          assert.ok(await paper.isVisible())
          assert.equal(await paper.locator('.observation strong').textContent(), original.headline)
          assert.equal(await paper.getByRole('img').getAttribute('aria-label'), original.chart.alt)
        } finally {
          await page.emulateMedia({ media: 'screen' })
        }
        await verify(values)
      }
      if (!diagrams || process.env.AUDIT_FIGURES) {
        const { violations } = await new AxeBuilder({ page }).include('.conceptFigure').analyze()
        assert.deepEqual(
          violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]),
          [],
          l.slug,
        )
      }
      await btn('Reset diagram').click()
      await verify(figure.initial)
      diagrams++
    }
    const listings = page.locator('.inlineExample')
    const count = await listings.count()
    assert.equal(count, c.markdown.match(/^~~~try/gm)?.length || 0, l.slug)
    for (let i = 0; i < count && (process.env.ALL_EXAMPLES || !checks); i++) {
      await runListing(listings.nth(i), checks === 0)
      checks++
    }
    if (process.env.ALL_FEEDBACK || !seen.length) await tryFeedback(l, !seen.length)
    if (!seen.length) {
      await page.locator('textarea').fill('Sample private reflection')
      const text = await download('Download lesson notes')
      assert.equal(text, chapterFile(l, c, guides[l.slug]))
      assert.ok(!text.includes('Sample private reflection'))
      const { violations } = await new AxeBuilder({ page }).analyze()
      assert.deepEqual(
        violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]),
        [],
      )
      await page.reload()
      await page.getByText('Previously solved', { exact: true }).waitFor()
      assert.equal(await page.locator('textarea').inputValue(), 'Sample private reflection')
      await page.getByLabel('Jump to lesson section').selectOption('checks')
      await page.waitForFunction(
        () => document.querySelector('#read-checks')?.getBoundingClientRect().top < 135,
      )
    }
    if (process.env.ALL_APPLICATIONS || !applied.length) {
      await tryApplication(l, c.application, applied.length === 0)
      applied.push(l.slug)
    }
    seen.push(l.slug)
    if (l.number === 6) {
      const c = l.course
      await page.goto(base + '#/course/' + c.id)
      await page.getByRole('heading', { level: 1, name: c.name, exact: true }).waitFor()
      assert.equal(await page.locator('.coursePDF').getAttribute('href'), bookLink(c))
      const book = await download('Download course notes')
      const chapters = c.lessons.map((item) => reading(lessonById[item.slug]))
      assert.equal(book, courseFile(c, chapters, guides))
      for (const [i, lesson] of c.lessons.entries()) {
        const [worked, , coding, experiment] = chapters[i].application.sections
        for (const { title, part } of [worked, coding, experiment].filter(Boolean)) {
          const href = '#/lesson/' + lesson.slug + '?part=' + part
          const link = page.locator('.courseLesson a[href="' + href + '"]')
          assert.equal((await link.textContent()).trim(), title)
        }
      }
      assert.ok(!book.includes('Sample private reflection'))
      await layout()
    }
    if (seen.length % 6 === 0) console.log(l.course.name, 'passed,', seen.length, 'chapters checked')
  }
  assert.ok(seen.length)
  console.log(checks, 'interactive listings ran,', diagrams, 'diagrams adjusted and reset')
  if (process.env.ALL_EXAMPLES && !process.env.YEAR && !process.env.COURSE) assert.equal(checks, 95)
  if (process.env.ALL_FEEDBACK)
    console.log(
      seen.length * 2,
      'specific replies and',
      seen.length,
      'follow-ups checked without awarding credit',
    )
  await page.goto(base + '#/progress')
  if (process.env.ALL_APPLICATIONS) assert.deepEqual(applied, seen)
  const saved = parseBackup(await download('Export'))
  assert.deepEqual(new Set(saved.diagnosed), new Set(seen))
  assert.deepEqual(saved.completed, {})
  assert.deepEqual(new Set(saved.implemented), new Set(applied))
  assert.deepEqual(
    new Set(saved.predictions),
    new Set(
      applied.flatMap((id) =>
        reading(lessonById[id])
          .application.sections.filter((s) => s.prompt)
          .map((s) => id + '/' + s.part),
      ),
    ),
  )
  console.log(applied.length, 'applied sessions passed with saved predictions and code')
  assert.deepEqual(errors, [])
  console.log('All', seen.length, 'chapters passed at 320px with error diagnosis and backup')
} finally {
  console.log('Last page', page.url())
  await browser.close()
  await server?.close()
}
