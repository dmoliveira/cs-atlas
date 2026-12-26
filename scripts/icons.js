// Render the original vector site mark as home-screen icons.
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  await page.setContent(
    '<style>body{margin:0;display:grid;place-items:center;height:100vh;background:#f1edff}svg{width:74vw}</style>' +
      readFileSync('public/mark.svg', 'utf8'),
  )
  for (const size of [192, 512]) {
    await page.setViewportSize({ width: size, height: size })
    await page.screenshot({ path: 'public/icon-' + size + '.png' })
  }
} finally {
  await browser.close()
}
