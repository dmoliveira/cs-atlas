// Produce a content inventory after Vite has finalized the base-relative files.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')
function list(dir = '') {
  return readdirSync('dist/' + dir, { withFileTypes: true }).flatMap((f) => {
    const path = dir + f.name
    if (f.isDirectory()) return list(path + '/')
    return f.isFile() && path !== 'offline-pack.json' && path !== 'atlas-worker.js' ? [path] : []
  })
}
const files = list()
  .sort()
  .map((path) => {
    const bytes = readFileSync('dist/' + path)
    return { path, size: bytes.byteLength, hash: hash(bytes) }
  })
const total = files.reduce((n, f) => n + f.size, 0)
const version = hash(JSON.stringify(files)).slice(0, 20)
writeFileSync('dist/offline-pack.json', JSON.stringify({ version, total, files }) + '\n')
console.log('Optional offline copy', version, files.length, 'files', total, 'bytes')
