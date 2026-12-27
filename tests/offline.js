import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, webkit } from 'playwright'
import { preview } from 'vite'
import AxeBuilder from '@axe-core/playwright'
import { fileFor } from '../src/editions.js'
import { challenges } from '../src/challenges.js'
import { lessonById } from '../src/catalog.js'
import { reading } from './readings.js'

const remote = process.env.ATLAS_URL
const server = remote
  ? null
  : await preview({ base: '/cs-atlas/', preview: { host: '127.0.0.1', port: 0 } })
const base = remote || server.resolvedUrls.local[0]
// A unique temporary profile models a regular browser window. WebKit's private
// in-memory profile can discard Cache API entries on an online navigation.
const engine = process.env.ENGINE === 'webkit' ? webkit : chromium
const ctx = await engine.launchPersistentContext('', { viewport: { width: 360, height: 845 } })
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
  if (!remote) {
    // Simulate an update with one changed byte, keeping the file length identical.
    // Only the site bundle should be downloaded. All original media must verify locally.
    const expected = await page.evaluate(async () => {
      const manifest = await (await fetch('./offline-pack.json', { cache: 'no-store' })).json()
      const root = new URL('./', location.href)
      const pointer = new URL('offline-active', root)
      const store = await caches.open('cs-atlas:offline:v1:' + root.pathname + ':state')
      const active = await (await store.match(pointer)).json()
      const cache = await caches.open(active.name)
      const index = new URL('index.html', root)
      const bytes = new Uint8Array(await (await cache.match(index)).arrayBuffer())
      bytes[0] ^= 1
      await cache.put(index, new Response(bytes))
      active.version = '1'.repeat(20)
      await store.put(pointer, Response.json(active))
      const id = manifest.files.find((f) => f.path === 'index.html').bundle
      const entries = manifest.files.filter((f) => f.bundle === id)
      return {
        url: new URL('offline/' + id + '.bin', root).href,
        size: entries.reduce((n, f) => n + f.size, 0),
        total: manifest.total,
        media: entries.some((f) => /^(audio|video)\//.test(f.path)),
      }
    })
    assert.equal(expected.media, false)
    const bundles = []
    const capture = (req) => {
      if (req.url().includes('/offline/') && req.url().includes('.bin')) bundles.push(req.url())
    }
    page.on('request', capture)
    await page.reload()
    await button(/Update copy/).click()
    await page.getByText(/Offline copy ready. Reused/).waitFor()
    page.off('request', capture)
    assert.deepEqual(bundles, [expected.url])
    assert.ok(expected.size < expected.total * 0.1)
    console.log(
      'Repaired a one-byte change with',
      expected.size,
      'downloaded bytes and',
      expected.total - expected.size,
      'verified local bytes',
    )
    await audit()
  }
  await ctx.setOffline(true)
  const reopened = await ctx.newPage()
  const fresh = await reopened.goto(base + '#/paths')
  assert.ok(fresh.fromServiceWorker())
  await reopened.getByRole('heading', { name: 'Guided paths', level: 1 }).waitFor()
  await reopened.close()
  console.log('Opened the library in a fresh offline tab')
  const reload = async (path) => {
    await page.evaluate((path) => {
      // Set the next cold-start address without starting a lazy route and
      // immediately cancelling its pending imports with the reload.
      history.replaceState(null, '', '#/' + path)
    }, path)
    const r = await page.reload({ waitUntil: 'domcontentloaded' })
    assert.ok(r.fromServiceWorker(), path)
    await page.locator('h1').waitFor()
  }
  await reload('lesson/values')
  assert.equal(await page.locator('textarea').inputValue(), 'offline note')
  await page.getByRole('heading', { name: 'Transfer supplies between two rooms' }).waitFor()
  await button('Show all rows').click()
  await page.locator('.conclusion:not(.laterRow)').waitFor()
  await page.locator('.claims button').nth(2).click()
  await page.getByText('You found it.', { exact: true }).waitFor()
  await button('Show model solution').click()
  await page
    .locator('.revealedText')
    .getByText(/Equal starting scores/)
    .waitFor()
  const listing = page.locator('.inlineExample').first()
  await listing.getByRole('button', { name: 'Edit and run' }).click()
  await listing.getByRole('button', { name: 'Run example' }).click()
  await listing.getByText(/Missing 2/).waitFor()
  await listing.getByRole('button', { name: 'Close editor' }).click()
  const input = page.getByLabel('Numeric answer')
  await input.fill('16')
  await input.press('Enter')
  await page.getByText(/doubles first and adds 4 last/).waitFor()
  await input.fill('20')
  await input.press('Enter')
  await page.locator('.checkFollowUp summary').click()
  await page
    .locator('.checkFollowUp')
    .getByText(/Reverse the last operation first/)
    .waitFor()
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
  for (const year of [1, 2, 3, 4]) {
    await reload('curriculum/' + year)
    const pdfLink = page.getByRole('link', { name: new RegExp('Year ' + year + ' book') })
    const response = page.waitForResponse((r) => r.url().endsWith('/' + fileFor(year)))
    const file = page.waitForEvent('download')
    await pdfLink.click()
    const served = await response
    assert.ok(served.fromServiceWorker(), fileFor(year) + ' must come from the saved library')
    assert.equal(served.headers()['content-type'], 'application/pdf')
    const pdf = await readFile(await (await file).path())
    assert.ok(
      pdf.equals(await readFile(new URL('../public/output/pdf/' + fileFor(year), import.meta.url))),
    )
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  console.log('All four offline year books match their published originals')
  await reload('lesson/values?part=implementation')
  const task = reading(lessonById.values).application.sections[2]
  const editor = page.getByLabel('JavaScript editor')
  await editor.fill(task.solution)
  await editor.press('Control+Enter')
  await page.locator('.lessonEditor .report.success').waitFor()
  await reload('lesson/values?part=case')
  assert.equal(await page.locator('textarea').inputValue(), 'offline note')
  const prediction = page.locator('.part-case .prediction')
  await prediction.getByLabel('Your prediction').fill('9')
  await prediction.getByLabel('Your prediction').press('Enter')
  await prediction.getByText('Prediction checked', { exact: true }).waitFor()
  await page.getByLabel('Jump to lesson section').selectOption('implementation')
  await page.locator('.openLessonEditor').click()
  assert.equal(await editor.inputValue(), task.solution)
  console.log('Completed a worked case and a lesson implementation offline, then restored the draft')
  await reload('lesson/values?part=experiment')
  await button('Run trials').click()
  await button('Compare my draft').click()
  await page.getByText('Your draft matches 4 of 4 results.').waitFor()
  await page.locator('.part-experiment .prediction input').fill('2')
  await page.locator('.part-experiment .prediction input').press('Enter')
  await page.locator('.part-experiment').getByText('Prediction checked', { exact: true }).waitFor()
  console.log('Compared the four trial results with the saved draft offline')
  await reload('course/programming')
  const courseNotes = page.waitForEvent('download')
  await button('Download course notes').click()
  const notesText = await readFile(await (await courseNotes).path(), 'utf8')
  assert.ok(notesText.includes('## Answer key') && notesText.includes('## Lesson 6'))
  assert.ok(!notesText.includes('offline note'))
  assert.ok(notesText.includes(task.title) && notesText.includes(task.solution))
  await page.keyboard.press('Control+k')
  await page.getByLabel('Result type').selectOption('Lesson section')
  await page.getByLabel('Search the atlas').fill('adjusted edge weights')
  await page.locator('dialog a[href="#/lesson/heuristics?part=method"]').click()
  await page.getByRole('heading', { name: 'Know when a state can stay closed' }).waitFor()
  await page.waitForFunction(() => {
    const top = document.querySelector('#read-method')?.getBoundingClientRect().top
    return top >= 0 && top < 135
  })
  const result = page.locator('.figureScreen .observation strong')
  assert.equal(await result.textContent(), 'Manhattan is exact')
  await page.getByLabel('Diagonal moves', { exact: true }).selectOption('2')
  assert.equal(await result.textContent(), 'Manhattan overestimates')
  await button('Reset diagram').click()
  assert.equal(await result.textContent(), 'Manhattan is exact')
  console.log('Downloaded the six-lesson course, located a proof and tested its diagram offline')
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
  await ctx.close()
  await server?.close()
}
