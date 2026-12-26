import { chromium, webkit } from 'playwright'
import { preview } from 'vite'
import AxeBuilder from '@axe-core/playwright'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { blank, parseBackup, storageKey } from '../src/study.js'
import { lessons, courses } from '../src/catalog.js'
import { challenges } from '../src/challenges.js'
import { terms } from '../src/data/terms.js'
import { guides } from '../src/practice.js'
import demos from '../src/data/demos.json' with { type: 'json' }
import { labs } from '../src/models.js'

const remote = process.env.ATLAS_URL
const server = remote
  ? null
  : await preview({ base: '/cs-atlas/', preview: { host: '127.0.0.1', port: 0 } })
const base = remote || server.resolvedUrls.local[0]
const browser = await (process.env.ENGINE === 'webkit' ? webkit : chromium).launch()
const context = await browser.newContext({ viewport: { width: 1360, height: 920 } })
const page = await context.newPage()
page.setDefaultTimeout(remote ? 25000 : 15000)
const errors = []
page.on('pageerror', (err) => errors.push(err.message))
page.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
})
const click = async (name, role = 'link') => page.getByRole(role, { name, exact: true }).first().click()
const goto = async (path, title) => {
  await page.goto(base + '#/' + path)
  await page.locator('h1').filter({ hasText: title }).waitFor()
}
async function audit() {
  const { violations } = await new AxeBuilder({ page }).analyze()
  assert.deepEqual(
    violations.map((v) => [page.url(), v.id, v.nodes[0].target, v.nodes[0].failureSummary]),
    [],
  )
}
async function width() {
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    true,
    page.url(),
  )
}
try {
  await goto('', 'Computer Science')
  await audit()
  await click('Year 4', 'button')
  await page.getByText('Advanced Algorithms', { exact: true }).first().waitFor()
  await click('Year 1', 'button')
  await click('Bookmark Programming Foundations', 'button')
  await click('Start learning')
  await page.getByText('Worked example').waitFor()
  const keyTerm = page.locator('.lessonTerm')
  await keyTerm.locator('summary').press('Enter')
  await keyTerm.getByText(/After let seats = 8/).waitFor()
  await keyTerm.getByRole('button', { name: 'Bookmark Variable' }).click()
  await keyTerm.getByRole('button', { name: 'Remove bookmark for Variable' }).click()
  assert.equal(await keyTerm.getByRole('link').getAttribute('href'), '#/glossary/values')
  await audit()
  await keyTerm.locator('summary').press('Space')
  assert.ok(!(await keyTerm.getByRole('link').isVisible()))
  const walk = page.locator('.walk')
  await walk.getByText('seats = 8', { exact: true }).waitFor()
  await click('Next step', 'button')
  await walk.getByText('seats = 5', { exact: true }).waitFor()
  await walk.getByLabel('Starting seats').selectOption('2')
  await page.getByLabel('Code step').press('End')
  await walk.getByText('seats = 0', { exact: true }).waitFor()
  await click('Restart', 'button')
  await walk.getByText('seats = 6', { exact: true }).waitFor()
  await page.locator('audio').evaluate(async (a) => {
    await a.play()
    a.pause()
  })
  await click('Bookmark Values and variables', 'button')
  await page.locator('textarea').fill('My trace: 6 → 10 → 20')
  const answer = page.getByLabel('Numeric answer')
  await answer.fill('12')
  await click('Check answer', 'button')
  await page.getByText(/Try again/).waitFor()
  await page.getByText(/Doubling 6 uses the opening value/).waitFor()
  await answer.fill('20')
  await click('Check answer', 'button')
  await page.getByText('Correct.', { exact: true }).waitFor()
  await page.locator('.checkFollowUp summary').click()
  await page
    .locator('.checkFollowUp')
    .getByText(/Reverse the last operation first/)
    .waitFor()
  await page.reload()
  assert.equal(await page.locator('textarea').inputValue(), 'My trace: 6 → 10 → 20')
  await page.getByText(/Next review/).waitFor()
  await audit()
  await page.locator('.solution summary').click()
  await page.locator('.solution').getByText(guides.values.walkthrough, { exact: true }).waitFor()
  const answers = page.locator('.choice')
  await answers.nth(0).click()
  await page.locator('.choice.wrong').waitFor()
  await page.reload()
  await click('Practice')
  await page.getByRole('button', { name: 'Missed questions 1' }).click()
  await click('Start practice', 'button')
  await page.getByText(guides.values.ask).waitFor()
  await answers.nth(0).click()
  await audit()
  await click('See results', 'button')
  await page.getByText('0 of 1', { exact: true }).waitFor()
  await click('Retry missed (1)', 'button')
  await answers.nth(guides.values.correct).click()
  await click('See results', 'button')
  await page.getByText('1 of 1', { exact: true }).waitFor()
  await audit()
  await click('Choose another round', 'button')
  await page.getByRole('button', { name: 'Missed questions 0' }).waitFor()
  await click('Bookmarks')
  await page.getByRole('heading', { name: 'Bookmarks', level: 1 }).waitFor()
  assert.equal(await page.locator('.row').count(), 2)
  await page.keyboard.press('Control+k')
  await page.getByLabel('Search the atlas').fill('3D projection')
  await page.keyboard.press('Enter')
  await page.locator('canvas.drag').waitFor()
  await page.locator('select').selectOption('1')
  await page.getByText(/Orthographic projection keeps/).waitFor()
  const before = await page.locator('.readout').textContent()
  const rect = await page.locator('canvas').boundingBox()
  await page.mouse.move(rect.x + 150, rect.y + 110)
  await page.mouse.down()
  await page.mouse.move(rect.x + 170, rect.y + 125)
  await page.mouse.up()
  await page.waitForFunction((v) => document.querySelector('.readout').textContent !== v, before)
  await click('Reset lab', 'button')
  await page.getByText(/Perspective makes/).waitFor()
  if (await page.locator('video').evaluate((v) => v.canPlayType('video/mp4; codecs="avc1.42E01E"')))
    await page.locator('video').evaluate(async (v) => {
      v.muted = true
      await v.play()
      v.pause()
    })
  await audit()

  await click('Expand lab', 'button')
  await page.locator('dialog[open] canvas').waitFor()
  await page.keyboard.press('Escape')
  await page.getByLabel('Expand lab').waitFor()
  await click('Animate', 'button')
  await page.waitForFunction(() => document.querySelector('.controls input').value !== '32')
  await click('Pause', 'button')
  await page.locator('.preset').nth(3).click()
  await page.locator('.readout').filter({ hasText: 'Orthographic projection keeps' }).waitFor()
  await page.locator('.transcript summary').click()
  await click('Try step 1', 'button')
  await page.locator('.readout').filter({ hasText: 'Yaw 0°, pitch 0°' }).waitFor()
  assert.equal(await page.locator('track[kind=captions]').count(), 1)
  await audit()
  await goto('lab/bits?set=0', 'Binary counter')
  const bits = page.locator('canvas.tap')
  await bits.waitFor()
  const bounds = await bits.boundingBox()
  await bits.click({ position: { x: (bounds.width * 85) / 800, y: bounds.height / 2 } })
  await page.locator('.readout').filter({ hasText: 'Unsigned value 128.' }).waitFor()
  await click('Labs')
  await click('3D', 'button')
  await page.getByText('2 labs found', { exact: true }).waitFor({ state: 'attached' })
  assert.equal(await page.locator('.labCard').count(), 2)
  await page.getByLabel('Filter labs').fill('gradient')
  await page.getByText('1 lab found', { exact: true }).waitFor({ state: 'attached' })
  assert.equal(await page.locator('.labCard').count(), 1)
  await goto('project/programming', 'Build a fare calculator')
  await page.getByRole('checkbox').first().check()
  await click('Start workshop')
  await page.getByRole('heading', { name: 'Where should the daily cap go?' }).waitFor()
  await audit()
  const kit = page.waitForEvent('download')
  await click('Download inputs', 'button')
  assert.deepEqual(
    JSON.parse(await readFile(await (await kit).path(), 'utf8')).inputs.trips,
    [2, 5, 0, 4, 1, 6, 3],
  )
  await click('Open input in editor')
  assert.equal(await page.getByLabel('Custom arguments').inputValue(), '[5]')
  await click('Back to workshop')
  await click('Write my report')
  await page.getByLabel(/Prediction/).fill('Saturday costs 12')
  const journal = page.waitForEvent('download')
  await click('Download report', 'button')
  assert.match(await readFile(await (await journal).path(), 'utf8'), /Saturday costs 12/)
  await audit()
  await click('Brief')
  await page.getByRole('link', { name: new RegExp(challenges.programming.title) }).click()
  const editor = page.getByLabel('JavaScript editor')
  await editor.waitFor()
  await click('Run tests', 'button')
  await page.locator('.report.retry').waitFor()
  await page.getByText(/3 of 7 tests passed/).waitFor()
  await audit()
  await editor.fill('function fare(trips) { while(true) {} }')
  await editor.press('Control+Enter')
  await page.locator('.report').filter({ hasText: 'Time limit reached' }).waitFor()
  const code = challenges.programming.solution
  await editor.fill(code)
  await page.reload()
  assert.equal(await editor.inputValue(), code)
  await click('Reset starter', 'button')
  assert.equal(await editor.inputValue(), challenges.programming.starter)
  await click('Undo reset', 'button')
  assert.equal(await editor.inputValue(), code)
  await editor.press('Control+Enter')
  await page.locator('.report.success').waitFor()
  await page.getByText('Try your own input').click()
  const args = page.getByLabel('Custom arguments')
  await args.fill('[3]')
  await click('Run input', 'button')
  await page.getByText('Returned 9').waitFor()
  await audit()
  await goto('practice/1', 'Practice')
  await click('Calculation drills')
  await page.getByText('0 of 144 solved').waitFor()
  await audit()
  await click('Start drills')
  await click('Bookmark Values and variables', 'button')
  const drillAnswer = page.getByLabel('Drill answer')
  await drillAnswer.fill('9')
  await drillAnswer.press('Enter')
  await page.getByText(/Try again/).waitFor()
  await click('Show solution', 'button')
  await page.getByText(/After doubling there are 10/).waitFor()
  await drillAnswer.fill('8')
  await drillAnswer.press('Enter')
  await page.getByText('Correct.', { exact: true }).waitFor()
  await audit()
  await click('Next variation')
  const current = page.locator('.variantList [aria-current]')
  await current.filter({ hasText: '2' }).waitFor()
  await page.reload()
  await page.getByRole('link', { name: 'Variation 1, solved' }).waitFor()
  await click('All calculation drills')
  await page.getByText('1 of 144 solved').waitFor()
  await click('Continue drills')
  await current.filter({ hasText: '2' }).waitFor()
  await goto('glossary?scope=programming', 'Glossary')
  assert.equal(await page.locator('.word').count(), 6)
  await page.getByLabel('Find a term').fill('variables')
  await click('Bookmark Variable', 'button')
  await click('Study flashcards (1)', 'button')
  await page.getByRole('heading', { name: 'Variable', exact: true }).waitFor()
  await click('Show definition', 'button')
  await page.getByText(/After let seats = 8/).waitFor()
  await audit()
  await click('Review again', 'button')
  await click('Review marked cards (1)', 'button')
  await click('Show definition', 'button')
  await click('Got it', 'button')
  await page.getByText(/You recalled 1 of 1/).waitFor()
  await click('Choose another set', 'button')
  await click('Clear filters', 'button')
  await page.getByLabel('Filter terms').selectOption('saved')
  assert.equal(await page.locator('.word').count(), 1)
  await click('Variable')
  await page.getByRole('heading', { level: 1, name: 'Variable' }).waitFor()
  await page.keyboard.press('Control+k')
  await page.getByLabel('Result type').selectOption('Glossary')
  await page.getByLabel('Search the atlas').fill('binary search tree')
  await page.keyboard.press('Enter')
  await page.getByRole('heading', { level: 1, name: 'Binary search tree', exact: true }).waitFor()
  await audit()
  await page.keyboard.press('Control+k')
  await page.getByLabel('Result type').selectOption('Lesson section')
  await page.getByRole('button', { name: 'Show more results' }).click()
  assert.equal(await page.locator('dialog a.row').count(), 64)
  await page.getByLabel('Search the atlas').fill('adjusted edge weights')
  await page.locator('dialog a[href="#/lesson/heuristics?part=method"]').waitFor()
  await audit()
  await page.getByLabel('Search the atlas').press('Enter')
  await page.getByRole('heading', { name: 'Know when a state can stay closed' }).waitFor()
  await goto('paths', 'Guided paths')
  await click('Bookmark Build a weather station', 'button')
  await click('Build a weather station')
  await page.getByText('Update a sensor reading', { exact: true }).last().waitFor()
  await audit()
  assert.equal(await page.getByLabel('Path checks passed').getAttribute('value'), '1')
  const worksheetDownload = page.waitForEvent('download')
  await click('Get worksheet', 'button')
  const sheet = await readFile(await (await worksheetDownload).path(), 'utf8')
  assert.ok(sheet.includes('#/lab/trace?set=4,3,8&path=weather'))
  assert.ok(!sheet.includes('My trace:'))
  await click('Open lab with these settings')
  await page.locator('.readout:not(:empty)').waitFor()
  assert.deepEqual(
    await page.locator('.controls input').evaluateAll((els) => els.map((el) => el.value)),
    ['4', '3', '8'],
  )
  await click('Build a weather station · Stage 1')
  await page.getByLabel('Prediction', { exact: true }).fill('2')
  await page.getByLabel('Prediction', { exact: true }).press('Enter')
  await page.getByText('Correct.', { exact: true }).waitFor()
  assert.equal(await page.getByLabel('Path checks passed').getAttribute('value'), '2')
  await click('Next stage')
  await page.locator('.stageBody h2').first().filter({ hasText: 'Decode the wire format' }).waitFor()
  const term = terms[0]
  await goto('term/1', term.title)
  const downloadCase = page.waitForEvent('download')
  await click('Download dataset', 'button')
  const dataset = JSON.parse(await readFile(await (await downloadCase).path(), 'utf8'))
  assert.deepEqual(dataset.rows, term.rows)
  assert.equal(dataset.questions.length, 3)
  const form = page.locator('.termCheck form').first()
  await form.locator('input').fill('0')
  await form.locator('button').click()
  await page.getByText(term.checks[0][2]).waitFor()
  await form.locator('input').fill('54')
  await form.locator('button').click()
  await page.getByText('1 of 3 checks passed').waitFor()
  await audit()
  await click('My progress')
  await page.getByText('1 / ' + lessons.length + ' lessons').waitFor()
  await page.getByText(/1 \/ 72 project/).waitFor()
  await page.getByText('1 of 24 checks passed').waitFor()
  const pending = page.waitForEvent('download')
  await click('Export', 'button')
  const data = await readFile(await (await pending).path())
  await audit()
  const restored = await browser.newPage()
  await restored.goto(base + '#/progress')
  const upload = restored.locator('input[type=file]')
  await upload.setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  })
  await restored.getByText(/Could not read/).waitFor()
  await upload.setInputFiles({ name: 'test.json', mimeType: 'application/json', buffer: data })
  await restored.getByText('1 / ' + lessons.length + ' lessons').waitFor()
  await restored.getByText(/1 \/ 72 project milestones · 5 bookmarks/).waitFor()
  await restored.getByText('1 of 24 checks passed').waitFor()
  await restored.getByText('1 of 24 predictions verified').waitFor()
  await restored.getByRole('link', { name: 'Programming Foundations', exact: true }).click()
  assert.equal(await restored.getByLabel(/Prediction/).inputValue(), 'Saturday costs 12')
  await restored.goto(base + '#/saved')
  await restored.locator('.row[href="#/drill/values"]').click()
  await restored.locator('.variantList [aria-current]').filter({ hasText: '2' }).waitFor()
  await restored.goto(base + '#/glossary?scope=saved')
  await restored.getByRole('link', { name: 'Variable', exact: true }).waitFor()
  await restored.goto(base + '#/lesson/values')
  assert.equal(await restored.locator('textarea').inputValue(), 'My trace: 6 → 10 → 20')
  await restored.goto(base + '#/code/programming')
  assert.equal(await restored.getByLabel('JavaScript editor').inputValue(), code)
  assert.equal(await restored.locator('.report').count(), 0)
  await restored.close()

  // Simulate a returning learner reading two lessons side by side.
  const tabs = await browser.newContext()
  try {
    await tabs.addInitScript(
      ({ key, data }) => {
        if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data))
      },
      {
        key: storageKey,
        data: { ...blank(), notes: { values: 'Legacy note' }, saved: ['lesson/values'] },
      },
    )
    const left = await tabs.newPage()
    const right = await tabs.newPage()
    for (const tab of [left, right]) tab.on('pageerror', (e) => errors.push(e.message))
    await left.goto(base + '#/lesson/values')
    await right.goto(base + '#/lesson/branches')
    const first = left.locator('textarea')
    const second = right.locator('textarea')
    assert.equal(await first.inputValue(), 'Legacy note')
    await left.getByRole('button', { name: 'Remove bookmark for Values and variables' }).click()
    await first.fill('A ')
    await second.fill('B ')
    for (let i = 0; i < 4; i++) {
      await Promise.all([first.pressSequentially('abc' + i), second.pressSequentially('xyz' + i)])
    }
    await left.reload()
    await right.reload()
    const notes = { values: 'A abc0abc1abc2abc3', branches: 'B xyz0xyz1xyz2xyz3' }
    assert.equal(await first.inputValue(), notes.values)
    assert.equal(await second.inputValue(), notes.branches)
    await left.getByRole('button', { name: 'Bookmark Values and variables', exact: true }).waitFor()
    await left.goto(base + '#/progress')
    const saved = left.waitForEvent('download')
    await left.getByRole('button', { name: 'Export' }).click()
    const progress = parseBackup(await readFile(await (await saved).path(), 'utf8'))
    assert.deepEqual(progress.notes, notes)
    assert.deepEqual(progress.saved, [])
    console.log(
      'Preserved both notes, a bookmark removal and a portable backup across simultaneous tabs',
    )
  } finally {
    await tabs.close()
  }
  assert.deepEqual(JSON.parse(data).solved, ['programming'])
  console.log('Passed lesson, practice, coding, audio, bookmark, search, 3D, project and backup checks')
  await page.setViewportSize({ width: 360, height: 780 })
  await click('Navigation menu', 'button')
  await click('Curriculum')
  await page.locator('summary').click()
  await width()
  for (const [path, title] of [
    ['', 'Computer Science'],
    ['labs', 'Labs'],
    ['code', 'Coding exercises'],
    ['code/programming', challenges.programming.title],
    ['glossary', 'Glossary'],
    ['glossary/values', 'Variable'],
    ['practice', 'Practice'],
    ['practice/missed', 'Practice'],
    ['paths', 'Guided paths'],
    ['path/viewer/3', 'Create a 3D viewer'],
    ['drills/4', 'Calculation drills'],
    ['drill/values/1', 'Values and variables'],
    ['community', 'Community'],
    ['terms', 'All eight terms'],
    ['term/8', terms[7].title],
    ['progress', 'My progress'],
    ['projects', 'Projects'],
    ['project/programming', 'Build a fare calculator'],
    ['project/graphics?view=workshop', 'Write a software renderer'],
    ['project/os?view=report', 'Make a scheduling simulator'],
    ['course/programming', 'Programming Foundations'],
    ['saved', 'Bookmarks'],
  ]) {
    await goto(path, title)
    if (path === 'path/viewer/3') {
      const stages = page.getByRole('navigation', { name: 'Path stages' }).getByRole('link')
      assert.equal(await stages.count(), 4)
      for (const link of await stages.all()) assert.ok(await link.isVisible())
      await stages.last().click()
      await page
        .locator('.stageBody h2')
        .first()
        .filter({ hasText: 'Project onto the screen' })
        .waitFor()
    }
    await width()
    await audit()
  }
  for (const lab of labs) {
    await goto('lab/' + lab.id, lab.title)
    await page.locator('.readout:not(:empty)').waitFor()
    await page.locator('input[type=range], select').first().press('End')
    await page.locator('.preset').last().click()
    await page.locator('.lessonStep').waitFor()
    const applied = await page
      .locator('.controls input, .controls select')
      .evaluateAll((items) => items.map((i) => Number(i.value)))
    assert.deepEqual(applied, demos[lab.id].at(-1).values, lab.id)
    await width()
  }
  if (!remote) {
    for (const c of courses) {
      await goto('course/' + c.id, c.name)
      await width()
      await goto('project/' + c.id, c.project.title)
      await width()
    }
    for (const l of lessons) {
      await goto('lesson/' + l.slug, l.title)
      await keyTerm.locator('summary').click()
      assert.equal(await keyTerm.getByRole('link').getAttribute('href'), '#/glossary/' + l.slug)
      await width()
    }
  }
  assert.deepEqual(errors, [])
  console.log(
    'All checked pages fit mobile width. No axe violations on audited pages or browser errors.',
  )
} finally {
  await browser.close()
  await server?.close()
}
