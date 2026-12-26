import { chromium } from 'playwright'
import { mkdirSync, readFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { labs } from '../src/models.js'

mkdirSync('public/video', { recursive: true })
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  const resources = {
    '/': '<canvas width="960" height="540"></canvas>',
    '/draw.js': readFileSync('src/draw.js'),
    '/models.js': readFileSync('src/models.js'),
    '/dm.woff2': readFileSync(
      'node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2',
    ),
  }
  await page.route('**/*', (route) => {
    const path = new URL(route.request().url()).pathname
    return resources[path]
      ? route.fulfill({
          body: resources[path],
          contentType:
            path === '/' ? 'text/html' : path.endsWith('.js') ? 'text/javascript' : 'font/woff2',
        })
      : route.abort()
  })
  await page.goto('http://localhost/')
  await page.evaluate(async () => {
    const font = new FontFace('DM Sans Variable', 'url(/dm.woff2)', { weight: '100 1000' })
    document.fonts.add(await font.load())
    window.draw = (await import('/draw.js')).draw
  })
  for (const lab of labs) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(lab.id)) continue
    const [key, min, max, , options] = lab.controls[0]
    const steps =
      lab.id === 'bits'
        ? [0, 1, 2, 3, 4, 7, 8, 15, 16, 31, 32, 63, 64, 127, 128, 255]
        : lab.id === 'cube'
          ? Array.from({ length: 181 }, (_, i) => i * 2)
          : Array.from({ length: max - min + 1 }, (_, i) => i + min)
    const fps = lab.id === 'cube' ? 12 : steps.length / Math.max(14, steps.length * 1.25)
    const encoder = spawn(
      'ffmpeg',
      [
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        String(fps),
        '-i',
        '-',
        '-vf',
        'fps=24',
        '-c:v',
        'libx264',
        '-threads',
        '3',
        '-crf',
        '19',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        'public/video/' + lab.id + '.mp4',
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    )
    const done = once(encoder, 'close')
    for (const value of steps) {
      const data = await page.evaluate(
        ({ lab, key, value, option }) => {
          const canvas = document.querySelector('canvas'),
            ctx = canvas.getContext('2d')
          ctx.fillStyle = '#221d43'
          ctx.fillRect(0, 0, 960, 540)
          const label = (text, x, y, size, color = '#fff', max = 860) => {
            ctx.fillStyle = color
            ctx.font = 'bold ' + size + 'px "DM Sans Variable"'
            ctx.textAlign = 'left'
            ctx.textBaseline = 'middle'
            ctx.fillText(text, x, y, max)
          }
          label('CS ATLAS     /     ' + lab.title.toUpperCase(), 42, 47, 25, '#dfd4ff', 495)
          label(key + '   ' + option, 566, 47, 23, '#ffce94', 350)
          ctx.save()
          ctx.translate(40, 88)
          ctx.scale(1.1, 1.1)
          const result = window.draw(ctx, lab.id, [value, ...lab.initial.slice(1)])
          ctx.restore()
          label(result, 42, 489, 25)
          return canvas.toDataURL().split(',')[1]
        },
        { lab, key, value, option: options?.[value] ?? value },
      )
      if (!encoder.stdin.write(Buffer.from(data, 'base64'))) await once(encoder.stdin, 'drain')
    }
    encoder.stdin.end()
    if ((await done)[0] !== 0) throw new Error('Encoding failed for ' + lab.id)
    console.log(lab.title)
  }
} finally {
  await browser.close()
}
