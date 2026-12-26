import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, webkit } from 'playwright'
import { preview } from 'vite'
import AxeBuilder from '@axe-core/playwright'
import { challenges } from '../src/challenges.js'

const remote = process.env.ATLAS_URL
const server = remote
  ? null
  : await preview({ base: '/cs-atlas/', preview: { host: '127.0.0.1', port: 0 } })
const base = remote || server.resolvedUrls.local[0]
const browser = await (process.env.ENGINE === 'webkit' ? webkit : chromium).launch()
const ctx = await browser.newContext({ viewport: { width: 360, height: 845 } })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (err) => errors.push(err.message))
page.setDefaultTimeout(45000)
const button = (name) => page.getByRole('button', { name })
const navigate = async (path) => {
  await page.goto(base + '#/' + path)
  await page.locator('h1').waitFor()
}
async function audit() {
  const { violations } = await new AxeBuilder({ page }).analyze()
  assert.deepEqual(
    violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]),
    [],
  )
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
}
try {
  await navigate('lesson/values')
  await page.locator('textarea').fill('offline note')
  await navigate('offline')
  await button(/Save offline/).waitFor()
  await audit()
  assert.equal(
    await page.evaluate(async () => Boolean(await navigator.serviceWorker.getRegistration())),
    false,
  )
  await page.evaluate(async () => {
    await caches.open('unrelated-test-cache')
  })
  await button(/Save offline/).click()
  await button('Cancel download').click()
  await page.getByText('Download cancelled.').waitFor()
  console.log('Cancellation left the app online')
  const began = Date.now()
  await button(/Save offline/).click()
  try {
    await page
      .getByText(/Offline copy ready|Could not verify/)
      .waitFor({ timeout: remote ? 1800000 : 180000 })
    assert.ok(await page.getByText(/Offline copy ready/).isVisible())
    console.log('Saved in', ((Date.now() - began) / 1000).toFixed(1), 'seconds')
  } catch (e) {
    console.log(await page.locator('.offlineCard').textContent())
    throw e
  }
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  await audit()
  console.log('Full copy installed at', base)
  // Force a failed update without changing production files.
  if (!remote && process.env.ENGINE !== 'webkit') {
    await page.route('**/offline-pack.json', async (route) => {
      const response = await route.fetch()
      const pack = await response.json()
      pack.version = '0'.repeat(20)
      pack.files[0].hash = '0'.repeat(64)
      await route.fulfill({ response, json: pack })
    })
    await page.reload()
    await button(/Update copy/).click()
    await page.getByText(/previous copy is still available/).waitFor()
    await page.unroute('**/offline-pack.json')
    console.log('A mismatched update left the saved version available')
  }
  await ctx.setOffline(true)
  const reload = async (path) => {
    await page.evaluate((path) => {
      location.hash = '#/' + path
    }, path)
    const r = await page.reload({ waitUntil: 'domcontentloaded' })
    assert.ok(r.fromServiceWorker(), path)
    await page.locator('h1').waitFor()
  }
  await reload('lesson/values')
  assert.equal(await page.locator('textarea').inputValue(), 'offline note')
  await button('Next step').click()
  await page.locator('.bindings').getByText('seats = 5', { exact: true }).waitFor()
  await page.locator('audio').evaluate(async (a) => {
    await a.play()
    a.pause()
  })
  const ranges = await page.evaluate(async () => {
    const result = []
    for (const range of ['bytes=0-7', 'bytes=8-', 'bytes=-11', 'bytes=900000000-']) {
      const r = await fetch('./video/cube.mp4', { headers: { Range: range } })
      result.push([r.status, r.headers.get('content-range'), (await r.arrayBuffer()).byteLength])
    }
    return result
  })
  const size = Number(ranges[0][1].split('/')[1])
  assert.deepEqual(ranges, [
    [206, 'bytes 0-7/' + size, 8],
    [206, 'bytes 8-' + (size - 1) + '/' + size, size - 8],
    [206, 'bytes ' + (size - 11) + '-' + (size - 1) + '/' + size, 11],
    [416, 'bytes */' + size, 0],
  ])
  await reload('drill/values/2')
  await page.getByLabel('Drill answer').fill('10')
  await page.getByLabel('Drill answer').press('Enter')
  await page.getByText('Correct.', { exact: true }).waitFor()
  await reload('drill/values/1')
  await page.getByRole('link', { name: 'Variation 2, solved' }).waitFor()
  await reload('paths')
  const book = page.waitForEvent('download', { timeout: 15000 })
  await page.getByRole('link', { name: 'Workbook PDF', exact: true }).click()
  const pdf = await readFile(await (await book).path())
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-')
  assert.ok(pdf.includes('/AcroForm'))
  assert.ok(
    pdf.equals(await readFile(new URL('../public/workbook.pdf', import.meta.url))),
    'Offline workbook matches the published file',
  )
  console.log('Downloaded fillable workbook offline,', pdf.length, 'bytes')
  await reload('path/weather/3')
  await page.getByRole('link', { name: 'Open lab with these settings' }).click()
  await page.locator('.readout:not(:empty)').waitFor()
  await page.getByRole('link', { name: 'Build a weather station · Stage 3' }).click()
  await page.getByLabel('Prediction', { exact: true }).fill('2')
  await page.getByLabel('Prediction', { exact: true }).press('Enter')
  await page.getByText('Correct.', { exact: true }).waitFor()
  await reload('lab/cube')
  await page.locator('canvas.drag').waitFor()
  await page.locator('.preset').nth(2).click()
  await page.locator('.lessonStep').waitFor()
  await page.locator('video').evaluate(async (v) => {
    if (v.canPlayType('video/mp4; codecs="avc1.42E01E"')) {
      v.currentTime = 10
      v.muted = true
      await v.play()
      v.pause()
    }
  })
  await reload('code/programming')
  await page.getByLabel('JavaScript editor').fill(challenges.programming.solution)
  await button('Run tests').click()
  await page.locator('.report.success').waitFor()
  await reload('project/graphics?view=workshop')
  await page.locator('.workshop table').waitFor()
  await reload('glossary')
  await button(/Study flashcards/).click()
  await button('Show definition').click()
  await page.locator('.flash .definition').waitFor()
  await reload('offline')
  await page.getByText(/Using the saved version/).waitFor()
  console.log(
    'Offline reload, note, trace, drills, paths, audio, video ranges, lab, editor, project and flashcards passed',
  )
  await ctx.setOffline(false)
  await button('Remove copy').click()
  await button('Keep copy').click()
  await button('Remove copy').click()
  await button('Confirm removal').click()
  await page.getByText(/Your progress is unchanged/).waitFor()
  assert.deepEqual(await page.evaluate(() => caches.keys()), ['unrelated-test-cache'])
  assert.equal(
    await page.evaluate(async () => Boolean(await navigator.serviceWorker.getRegistration())),
    false,
  )
  await navigate('lesson/values')
  assert.equal(await page.locator('textarea').inputValue(), 'offline note')
  assert.deepEqual(errors, [])
  console.log('Removal preserved local study data and an unrelated cache')
} finally {
  await browser.close()
  await server?.close()
}
