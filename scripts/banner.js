// Render the README header from the same styles, fonts and art as the site.
import { chromium } from 'playwright'
import { courses, years } from '../src/catalog.js'
import { labs } from '../src/models.js'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 800 }, deviceScaleFactor: 1.5 })
  await page.goto(server.resolvedUrls.local[0])
  const hero = page.locator('.hero')
  await hero.evaluate(
    (node, caption) => {
      const brand = document.querySelector('.brand').cloneNode(true)
      brand.style.cssText = 'font-size:34px;letter-spacing:-1px;color:#4c2fc0'
      node.querySelector('.eyebrow').replaceWith(brand)
      const tag = node.querySelector('p')
      tag.textContent = caption
      tag.style.cssText = 'font-weight:700;white-space:pre;color:#41316d'
      node.querySelector('.actions').remove()
      node.style.height = '400px'
    },
    years.length +
      ' years    /    ' +
      courses.length +
      ' courses    /    ' +
      labs.length +
      ' interactive labs',
  )
  await page.evaluate(() => document.fonts.ready)
  await hero.screenshot({ path: 'docs/banner.png', omitBackground: true })
} finally {
  await browser.close()
  await server.close()
}
