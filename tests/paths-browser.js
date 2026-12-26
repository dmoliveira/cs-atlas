// Follow every path through real lesson, lab and worksheet UI. All progress is test-local.
import { chromium, webkit } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { paths } from '../src/paths.js'
import { investigations } from '../src/data/investigations.js'
import { worksheet } from '../src/worksheet.js'
import { parseBackup } from '../src/study.js'

const remote = process.env.ATLAS_URL
const server = remote
  ? null
  : await preview({ base: '/cs-atlas/', preview: { host: '127.0.0.1', port: 0 } })
const base = remote || server.resolvedUrls.local[0]
const browser = await (process.env.ENGINE === 'webkit' ? webkit : chromium).launch()
const page = await browser.newPage({ viewport: { width: 320, height: 720 } })
page.setDefaultTimeout(remote ? 45000 : 20000)
const errors = []
page.on('pageerror', (err) => errors.push(err.message))
const link = (name) => page.getByRole('link', { name, exact: true })
const button = (name) => page.getByRole('button', { name, exact: true })
const current = page.locator('.routeSteps [aria-current]')
const firstHeading = page.locator('.stageBody h2').first()
async function checkLayout() {
  const visible = await page.evaluate(async () => {
    await document.fonts.ready
    const heading = document.querySelector('h1')
    const illustration = document.querySelector('.illustrated .art')?.getBoundingClientRect()
    const text = document.createRange()
    text.selectNodeContents(heading)
    const overlap =
      illustration &&
      [...text.getClientRects()].some(
        (t) =>
          t.top < illustration.bottom && t.bottom > illustration.top && t.right > illustration.left + 2,
      )
    return !overlap && document.documentElement.scrollWidth <= innerWidth
  })
  assert.ok(visible, page.url())
}
try {
  for (const path of paths) {
    await page.goto(base + '#/paths')
    await button('Bookmark ' + path.title).click()
    await link(path.title).click()
    for (const [i, step] of path.steps.entries()) {
      const task = investigations[path.id].stages[i]
      await firstHeading.filter({ hasText: step.title }).waitFor()
      assert.equal(await current.getAttribute('href'), '#/path/' + step.key)
      await checkLayout()
      const sheetPage = 4 * paths.indexOf(path) + step.number
      assert.equal(
        await page.locator('.workbookLink').getAttribute('href'),
        './workbook.pdf#page=' + sheetPage,
      )
      if (i === 0) {
        const downloaded = page.waitForEvent('download')
        await button('Get worksheet').click()
        const file = await downloaded
        assert.equal(file.suggestedFilename(), path.id + '-worksheet.md')
        assert.equal(await readFile(await file.path(), 'utf8'), worksheet(path, base))
      }
      await page.locator('.stageLessons a').first().click()
      for (const [index, lesson] of step.lessons.entries()) {
        await page.getByRole('heading', { name: lesson.title, level: 1, exact: true }).waitFor()
        assert.equal(new URL(page.url()).hash, '#/lesson/' + lesson.slug + '?path=' + path.id)
        await page.getByLabel('Numeric answer').fill(String(lesson.answer))
        await page.getByLabel('Numeric answer').press('Enter')
        await page.getByText('Correct.', { exact: true }).waitFor()
        await link(index === 0 ? 'Next path lesson' : 'Return to path').click()
      }
      await link('Open lab with these settings').click()
      await page.locator('.readout:not(:empty)').waitFor()
      assert.deepEqual(
        await page
          .locator('.controls input,.controls select')
          .evaluateAll((l) => l.map((x) => Number(x.value))),
        task.setup,
      )
      await link(path.title + ' · Stage ' + step.number).click()
      const input = page.getByLabel('Prediction', { exact: true })
      await input.fill(String(task.answer + 1))
      await input.press('Enter')
      await page.getByText(/Try again/).waitFor()
      await button('Show solution').click()
      await page.getByText(task.why).waitFor()
      await input.fill(String(task.answer))
      await input.press('Enter')
      await page.getByText('Correct.', { exact: true }).waitFor()
      await checkLayout()
      assert.equal(
        await page.getByLabel('Path checks passed').getAttribute('value'),
        String(3 * step.number),
      )
      if (i === 0) {
        await page.goto(base + '#/saved')
        await page.locator('.row[href="#/path/' + path.id + '"]').click()
      } else if (i < 3) await link('Next stage').click()
    }
    await page.getByText('All checks passed').waitFor()
    await link('Share your work').waitFor()
    console.log(path.title, 'passed')
  }
  await page.reload()
  await page.getByText('All checks passed').waitFor()
  await page.goto(base + '#/progress')
  const download = page.waitForEvent('download')
  await button('Export').click()
  const s = parseBackup(await readFile(await (await download).path(), 'utf8'))
  assert.equal(s.pathChecks.length, 24)
  assert.equal(s.saved.length, 6)
  assert.equal(Object.keys(s.completed).length, 48)
  assert.deepEqual(errors, [])
  console.log(
    '6 worksheets, 24 predictions and lab presets, 48 lesson checks and 6 saved paths passed at 320px',
  )
} finally {
  await browser.close()
  await server?.close()
}
