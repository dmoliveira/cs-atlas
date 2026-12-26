import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { preview } from 'vite'
import { existsSync, readFileSync } from 'node:fs'
import { lessons } from '../src/catalog.js'
import { parseChapter, chapterFile } from '../src/chapters.js'
import { guides } from '../src/practice.js'
import { parseBackup } from '../src/study.js'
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
try {
  const seen = []
  for (const l of lessons) {
    if (process.env.YEAR && Number(process.env.YEAR) !== l.course.year) continue
    if (process.env.COURSE && process.env.COURSE !== l.course.id) continue
    const file = 'lessons/' + l.course.id + '/' + l.slug + '.md'
    if (!existsSync(file)) continue
    const c = parseChapter(readFileSync(file, 'utf8'))
    await page.goto(base + '#/lesson/' + l.slug + '?part=walkthrough')
    await page.getByRole('heading', { level: 2, name: c.walk.title, exact: true }).waitFor()
    await page.waitForFunction(() => {
      const top = document.querySelector('#read-walkthrough')?.getBoundingClientRect().top
      return top >= 0 && top < 135
    })
    const rows = page.locator('.walkTable tbody tr:visible')
    assert.equal(await rows.count(), 1)
    await btn('Next row').press('Enter')
    assert.equal(await rows.count(), 2)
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
    seen.push(l.slug)
    if (seen.length % 6 === 0) console.log(l.course.name, 'passed,', seen.length, 'chapters checked')
  }
  assert.ok(seen.length)
  await page.goto(base + '#/progress')
  const saved = parseBackup(await download('Export'))
  assert.deepEqual(new Set(saved.diagnosed), new Set(seen))
  assert.deepEqual(saved.completed, {})
  assert.deepEqual(errors, [])
  console.log('All', seen.length, 'chapters passed at 320px with error diagnosis and backup')
} finally {
  console.log('Last page', page.url())
  await browser.close()
  await server?.close()
}
