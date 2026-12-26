// The site, video and interactive transcript all use the same lab models and presets.
import { format, resolveConfig } from 'prettier'
import { chromium } from 'playwright'
import { mkdirSync, readFileSync, copyFileSync, renameSync, existsSync, writeFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { labs } from '../src/models.js'
import demos from '../src/data/demos.json' with { type: 'json' }

const requested = process.argv.slice(2)
const chosen = requested.length
  ? requested.map((id) => {
      const lab = labs.find((l) => l.id === id)
      if (!lab) throw Error('Unknown lab ' + id)
      return lab
    })
  : labs
const out = 'public/video/'
const work = '.work/video/'
const path = 'src/data/chapters.json'
const chapters = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {}
mkdirSync(out, { recursive: true })
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  const resources = {
    '/': '<canvas width="1120" height="630"></canvas>',
    '/dm.woff2': readFileSync(
      'node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2',
    ),
  }
  for (const name of ['draw', 'models', 'diagrams', 'experiments']) {
    const file = 'src/' + name + '.js'
    if (existsSync(file)) resources['/' + name + '.js'] = readFileSync(file)
  }
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    const body = resources[url.pathname]
    return body
      ? route.fulfill({
          body,
          contentType:
            url.pathname === '/'
              ? 'text/html'
              : url.pathname.endsWith('.js')
                ? 'text/javascript'
                : 'font/woff2',
        })
      : route.abort()
  })
  await page.goto('http://localhost/')
  await page.evaluate(async () => {
    const font = new FontFace('DM Sans Variable', 'url(/dm.woff2)', { weight: '100 1000' })
    document.fonts.add(await font.load())
    window.draw = (await import('/draw.js')).draw
    const canvas = document.querySelector('canvas')
    const ctx = canvas.getContext('2d')
    const label = (text, x, y, size, color, max, align = 'left') => {
      ctx.font = 'bold ' + size + 'px "DM Sans Variable"'
      ctx.textAlign = align
      ctx.textBaseline = 'middle'
      ctx.fillStyle = color
      ctx.fillText(text, x, y, max)
    }
    const rect = (x, y, w, h, r, color) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.roundRect(x, y, w, h, r)
      ctx.fill()
    }
    window.paint = ({ lab, i, title, values }) => {
      const bg = ctx.createLinearGradient(0, 0, 1120, 630)
      bg.addColorStop(0, '#262047')
      bg.addColorStop(1, '#18182e')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, 1120, 630)
      label('CS ATLAS    /    ' + lab.title.toUpperCase(), 44, 30, 18, '#c1b4ff', 770)
      label(title, 44, 70, 33, '#fff', 720)
      label('STEP  0' + (i + 1) + '  /  04', 1072, 34, 18, '#ddd6ff', 180, 'right')
      for (let n = 0; n < 4; n++)
        rect(845 + n * 59, 65, 50, 7, 4, n === i ? '#ffbd63' : n < i ? '#84dcca' : '#565171')
      ctx.save()
      rect(42, 108, 1036, 414.4, 20, '#f8f8ff')
      ctx.clip()
      ctx.translate(42, 108)
      ctx.scale(1.295, 1.295)
      const result = window.draw(ctx, lab.id, values)
      if (!result) throw Error('Missing diagram ' + lab.id)
      ctx.restore()
      const params = lab.controls.map(
        ([name, , , , choices], k) => name + ' ' + (choices?.[values[k]] ?? values[k]),
      )
      label(params.join('     ·     '), 560, 563, 23, '#ded9ff', 1020, 'center')
      return canvas.toDataURL().split(',')[1]
    }
  })
  for (const lab of chosen) {
    const file = work + lab.id
    const { fps, frames, steps } = JSON.parse(readFileSync(file + '.json', 'utf8'))
    if (JSON.stringify(steps) !== JSON.stringify(demos[lab.id]))
      throw Error('Re-render narration for ' + lab.id)
    const enc = spawn(
      'ffmpeg',
      [
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        String(fps),
        '-threads',
        '1',
        '-i',
        '-',
        '-i',
        file + '.wav',
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-threads',
        '2',
        '-crf',
        '19',
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-b:a',
        '72k',
        '-movflags',
        '+faststart',
        file + '.mp4',
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    )
    const done = once(enc, 'close')
    enc.stdin.on('error', (e) => {
      if (e.code !== 'EPIPE') throw e
    })
    try {
      for (const [i, scene] of steps.entries()) {
        const length = frames[i + 1] - frames[i]
        const previous = steps[i - 1]?.values ?? scene.values
        let last, buffer
        for (let tick = 0; tick < length; tick++) {
          const t = Math.min(1, tick / (fps * 0.85))
          const amount = t * t * (3 - 2 * t)
          const values = scene.values.map((v, k) => {
            if (lab.controls[k][4]) return v
            return Math.round(previous[k] + (v - previous[k]) * amount)
          })
          const key = values.join()
          if (key !== last) {
            const data = await page.evaluate((config) => window.paint(config), {
              lab,
              i,
              title: scene.title,
              values,
            })
            buffer = Buffer.from(data, 'base64')
            last = key
          }
          if (!enc.stdin.write(buffer)) await once(enc.stdin, 'drain')
        }
      }
    } finally {
      enc.stdin.end()
    }
    if ((await done)[0] !== 0) throw Error('ffmpeg could not encode ' + lab.id)
    renameSync(file + '.mp4', out + lab.id + '.mp4')
    copyFileSync(file + '.vtt', out + lab.id + '.vtt')
    chapters[lab.id] = frames.map((n) => Number((n / fps).toFixed(3)))
    writeFileSync(
      path,
      await format(JSON.stringify(chapters), { ...(await resolveConfig(path)), filepath: path }),
    )
    console.log(lab.id, chapters[lab.id].at(-1) + 's')
  }
} finally {
  await browser.close()
}
