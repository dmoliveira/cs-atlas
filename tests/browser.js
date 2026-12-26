import { chromium, webkit } from 'playwright'
import { preview } from 'vite'
import AxeBuilder from '@axe-core/playwright'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { lessons, courses } from '../src/catalog.js'
import { guides } from '../src/practice.js'
import { labs } from '../src/models.js'

const remote = process.env.ATLAS_URL
const server = remote
  ? null
  : await preview({ base: '/cs-atlas/', preview: { host: '127.0.0.1', port: 0 } })
const base = remote || server.resolvedUrls.local[0]
const browser = await (process.env.ENGINE === 'webkit' ? webkit : chromium).launch()
const context = await browser.newContext({ viewport: { width: 1360, height: 920 } })
const page = await context.newPage()
page.setDefaultTimeout(remote ? 20000 : 6500)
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
    violations.map((v) => [page.url(), v.id, v.nodes[0].target]),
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
  await answer.fill('20')
  await click('Check answer', 'button')
  await page.getByText('Correct.', { exact: true }).waitFor()
  await page.reload()
  assert.equal(await page.locator('textarea').inputValue(), 'My trace: 6 → 10 → 20')
  await page.getByText(/Next review/).waitFor()
  await audit()
  await page.locator('.solution summary').click()
  await page.getByText(guides.values.walkthrough, { exact: true }).waitFor()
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
  await goto('project/programming', 'Build a fare calculator')
  await page.getByRole('checkbox').first().check()
  await click('My progress')
  await page.getByText('1 / ' + lessons.length + ' lessons').waitFor()
  await page.getByText(/1 \/ 72 project/).waitFor()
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
  await restored.getByText(/1 \/ 72 project milestones · 2 bookmarks/).waitFor()
  await restored.goto(base + '#/lesson/values')
  assert.equal(await restored.locator('textarea').inputValue(), 'My trace: 6 → 10 → 20')
  await restored.close()
  console.log(
    'Completed quiz, audio, persistence, bookmarks, search, 3D controls, project and backup checks',
  )
  await page.setViewportSize({ width: 360, height: 780 })
  await click('Navigation menu', 'button')
  await click('Curriculum')
  await page.locator('summary').click()
  await width()
  for (const [path, title] of [
    ['', 'Computer Science'],
    ['labs', 'Labs'],
    ['practice', 'Practice'],
    ['practice/missed', 'Practice'],
    ['community', 'Community'],
    ['projects', 'Projects'],
    ['project/programming', 'Build a fare calculator'],
    ['course/programming', 'Programming Foundations'],
    ['saved', 'Bookmarks'],
  ]) {
    await goto(path, title)
    await width()
    await audit()
  }
  for (const lab of labs) {
    await goto('lab/' + lab.id, lab.title)
    await page.locator('.readout:not(:empty)').waitFor()
    await page.locator('input[type=range], select').first().press('End')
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
