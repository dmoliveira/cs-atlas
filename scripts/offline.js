// Produce a content inventory after Vite has finalized the base-relative files.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')
function list(dir = '') {
  return readdirSync('dist/' + dir, { withFileTypes: true }).flatMap((f) => {
    const path = dir + f.name
    if (path === 'offline') return []
    if (f.isDirectory()) return list(path + '/')
    return f.isFile() && path !== 'offline-pack.json' && path !== 'atlas-worker.js' ? [path] : []
  })
}
// A single download per small bundle saves hundreds of round trips on a phone.
const types = {
  pdf: 'application/pdf',
  webp: 'image/webp',
  css: 'text/css',
  js: 'text/javascript',
  woff2: 'font/woff2',
  wasm: 'application/wasm',
  webmanifest: 'application/manifest+json',
  mp3: 'audio/mpeg',
  png: 'image/png',
  html: 'text/html',
  txt: 'text/plain',
  svg: 'image/svg+xml',
  mp4: 'video/mp4',
  vtt: 'text/vtt',
}
const files = list()
  .sort()
  .map((path) => {
    const bytes = readFileSync('dist/' + path)
    const type = types[path.split('.').pop()]
    if (!type) throw Error('Missing offline media type for ' + path)
    return { path, type, size: bytes.byteLength, hash: hash(bytes) }
  })
mkdirSync('dist/offline', { recursive: true })
let group = [],
  size = 0,
  count = 0
function flush() {
  if (!group.length) return
  const body = Buffer.concat(group.map((f) => readFileSync('dist/' + f.path)))
  const id = hash(body).slice(0, 20)
  writeFileSync('dist/offline/' + id + '.bin', body)
  for (const file of group) file.bundle = id
  count++
  group = []
  size = 0
}
// Changes to the site code should not force a fresh download of the lesson media.
function category({ path }) {
  if (path.startsWith('output/pdf/')) return 'books'
  if (path.startsWith('video/')) return 'video'
  if (path.startsWith('audio/')) return 'audio'
  if (path.startsWith('art/') || path === 'workbook.pdf') return 'illustrations'
  return 'site'
}
for (const entries of Object.values(Object.groupBy(files, category))) {
  for (const file of entries) {
    if (size + file.size > 4 * 1024 * 1024) flush()
    group.push(file)
    size += file.size
  }
  flush()
}
const total = files.reduce((n, f) => n + f.size, 0)
const version = hash(JSON.stringify(files)).slice(0, 20)
writeFileSync('dist/offline-pack.json', JSON.stringify({ version, total, files }) + '\n')
console.log('Optional offline copy', version, files.length, 'files in', count, 'bundles', total, 'bytes')
