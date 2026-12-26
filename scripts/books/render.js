// Optional print build. The regular Pages build uses the checked-in books.
import { createServer } from 'vite'
import { chromium } from 'playwright'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileFor, volume, url, sourceVersion } from './data.js'

const dir = 'public/output/pdf'
mkdirSync(dir, { recursive: true })
const data = (file, type) => 'data:' + type + ';base64,' + readFileSync(file).toString('base64')
const sheetNames = ['subjects', 'foundations', 'systems', 'advanced']
const python = process.env.PYTHON || 'python3'
const fonts = JSON.parse(execFileSync(python, ['scripts/books/fonts.py'], { maxBuffer: 4000000 }))
const css = [
  readFileSync('src/figures/figure.css', 'utf8'),
  readFileSync('scripts/books/edition.css', 'utf8'),
  ...fonts.map(
    ([weight, font]) =>
      '@font-face{font-family:Atlas; font-weight:' +
      weight +
      ';src:url(data:font/ttf;base64,' +
      font +
      ')}',
  ),
  'i{background-image:url(' + data('public/icon-192.png', 'image/png') + ')}',
].join('\n')
const editor = await createServer({
  configFile: false,
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const browser = await chromium.launch()
try {
  const { default: Edition } = await editor.ssrLoadModule('/scripts/books/Edition.jsx')
  // Embed just the six subject panels used by each book. Pre-encoding the
  // panels keeps Chromium from embedding a lossless copy of a whole art sheet.
  const assets = await browser.newPage()
  const art = await assets.evaluate(
    async (sheets) => {
      const cells = []
      for (const src of sheets) {
        const image = new Image()
        image.src = src
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = image.width / 3
        canvas.height = image.height / 2
        for (let n = 0; n < 6; n++) {
          canvas
            .getContext('2d')
            .drawImage(image, -(n % 3) * canvas.width, -Math.floor(n / 3) * canvas.height)
          cells.push(canvas.toDataURL('image/jpeg', 0.93))
        }
      }
      return cells
    },
    sheetNames.map((sheet) => data('public/art/' + sheet + '.webp', 'image/webp')),
  )
  await assets.close()
  const years = process.argv.slice(2).map(Number)
  const index = 'scripts/books/editions.json'
  const previous = existsSync(index) ? JSON.parse(readFileSync(index, 'utf8')) : []
  const books = previous.filter((b) => years.length && !years.includes(b.year))
  for (const year of years.length ? years : [1, 2, 3, 4]) {
    const book = volume(year)
    const images = book.subjects
      .map(({ art: n }) => '.sprite[data-art="' + n + '"]{background-image:url(' + art[n] + ')}')
      .join('\n')
    const links = book.subjects.flatMap((c) => c.lessons.map((l) => url('lesson/' + l.slug)))
    const qr = JSON.parse(
      execFileSync(python, ['scripts/books/qr.py'], {
        input: JSON.stringify(links),
      }),
    )
    const contents = renderToStaticMarkup(React.createElement(Edition, { book, qr }))
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>CS Atlas - Year ${year} - ${book.name}</title><style>${css}${images}</style></head><body>${contents}</body></html>`
    const page = await browser.newPage({ viewport: { width: 794, height: 1123 } })
    await page.emulateMedia({ media: 'print' })
    await page.route('**/*', (route) => route.fulfill({ body: html, contentType: 'text/html' }))
    await page.goto('https://edition.invalid/year-' + year)
    const metrics = await page.evaluate(async () => {
      await document.fonts.ready
      if (!document.fonts.check('400 12pt Atlas')) throw Error('Book font failed to load')
      const sheets = [...document.querySelectorAll('.sheet')]
      if (sheets.length !== 192) throw Error('Unexpected length ' + sheets.length)
      const bottom = (el) => el.getBoundingClientRect().bottom
      const shortfall = (el) => bottom(el.lastElementChild) - bottom(el) + 40
      // Size complete chapters, never crop a row or scale an entire page into an image.
      for (let pass = 0; pass < 14; pass++) {
        const needs = sheets.slice(1).filter((el) => shortfall(el) > 0)
        if (!needs.length) break
        for (const el of needs) {
          const main = el.querySelector('main')
          main.style.setProperty('font-size', Math.max(10.5, 12 - 0.25 * (pass + 1)) + 'pt')
          if (pass >= 6) main.style.setProperty('line-height', String(1.47 - 0.022 * (pass - 5)))
          if (pass === 7) main.classList.add('dense')
        }
      }
      const errors = [],
        sizes = {}
      for (const [j, el] of sheets.entries()) {
        if (el.id !== 'page-' + (j + 1)) errors.push('Page ' + (j + 1) + ' has id ' + el.id)
        const gap = shortfall(el)
        if (gap > 0) errors.push([el.id, el.className, 'too tall', Math.round(gap)])
        const main = el.querySelector('main')
        if (!main) continue
        const size = parseFloat(getComputedStyle(main).fontSize) * 0.75
        sizes[Math.round(size * 4) / 4] = (sizes[Math.round(size * 4) / 4] || 0) + 1
        for (const box of el.querySelectorAll('main,header,footer,pre,p,li,div,th,td,h2,h3,h4,ol')) {
          if (box.clientWidth && box.scrollWidth > box.clientWidth + 2)
            errors.push([el.id, box.tagName, 'overflow', box.textContent.slice(0, 60)])
        }
        for (const a of el.querySelectorAll('a[href^="#"]'))
          if (!document.getElementById(a.hash.slice(1))) errors.push('Invalid destination ' + a.hash)
      }
      return { errors, sizes }
    })
    console.log(
      'Year',
      year,
      metrics.sizes,
      'page errors',
      metrics.errors.length,
      JSON.stringify(metrics.errors.slice(0, 24)),
    )
    if (metrics.errors.length) {
      process.exitCode = 1
      await page.close()
      continue
    }
    const path = dir + '/' + fileFor(year)
    const pdf = await page.pdf({
      path,
      printBackground: true,
      preferCSSPageSize: true,
      tagged: true,
      outline: true,
    })
    await page.close()
    const pages = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length
    if (pages !== 192) throw Error('Expected 192 pages, got ' + pages)
    console.log(path, pages, 'pages', pdf.length, 'bytes')
    books.push({
      year,
      pages,
      source: sourceVersion(book),
      size: pdf.length,
      hash: createHash('sha256').update(pdf).digest('hex'),
    })
  }
  if (!process.exitCode && books.length === 4)
    writeFileSync(
      index,
      JSON.stringify(
        books.sort((a, b) => a.year - b.year),
        null,
        2,
      ) + '\n',
    )
} finally {
  await browser.close()
  await editor.close()
}
