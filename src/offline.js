import { readBundle } from './download.js'
// Keep the active copy separate from a download in progress, even after an interrupted update.
const root = new URL('./', location.href)
const prefix = 'cs-atlas:offline:v1:' + root.pathname + ':'
const stateCache = prefix + 'state'
const pointer = new URL('offline-active', root).href
const urlFor = (path) => new URL(path, root).href
export const supported = () =>
  Boolean(window.isSecureContext && window.caches && navigator.serviceWorker && crypto.subtle)
export const mb = (bytes) => (bytes / 1000000).toFixed(1) + ' MB'

export async function inventory() {
  const response = await fetch(urlFor('offline-pack.json'), {
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) throw Error('Missing file inventory')
  const pack = await response.json()
  if (
    !/^[a-f0-9]{20}$/.test(pack.version) ||
    !pack.files?.length ||
    !pack.files.some((f) => f.path === 'index.html') ||
    !pack.files.every(
      (f) =>
        /^[\w./-]+$/.test(f.path) &&
        !f.path.startsWith('/') &&
        !f.path.includes('..') &&
        /^[a-f0-9]{64}$/.test(f.hash) &&
        /^[a-f0-9]{20}$/.test(f.bundle) &&
        typeof f.type === 'string' &&
        Number.isSafeInteger(f.size) &&
        f.size > 0,
    ) ||
    pack.files.reduce((total, file) => total + file.size, 0) !== pack.total
  )
    throw Error('Invalid file inventory')
  return pack
}

export async function currentCopy() {
  const saved = await caches.match(pointer, { cacheName: stateCache })
  if (!saved) return null
  const info = await saved.json()
  if (!info.name?.startsWith(prefix + 'copy-') || !(await caches.has(info.name))) return null
  return info
}

async function checkedFile(file, bytes) {
  if (bytes.byteLength !== file.size) return null
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  const hash = Array.from(digest, (n) => n.toString(16).padStart(2, '0')).join('')
  return hash === file.hash
    ? new Response(bytes, {
        headers: { 'Content-Type': file.type, 'Content-Length': String(file.size) },
      })
    : null
}

// Reuse only complete, freshly verified groups. A miss falls back to a network
// fetch, so deleted or damaged files can be repaired without losing the old copy.
async function reuse(group, previous, signal) {
  if (!previous) return null
  try {
    const responses = []
    for (const file of group) {
      signal.throwIfAborted()
      const saved = await previous.match(urlFor(file.path))
      if (!saved) return null
      const checked = await checkedFile(file, await saved.arrayBuffer())
      if (!checked) return null
      responses.push(checked)
    }
    return responses
  } catch {
    signal.throwIfAborted()
    return null
  }
}

async function verified(group, signal, received) {
  const size = group.reduce((total, f) => total + f.size, 0)
  for (let attempt = 0; attempt < 3; attempt++) {
    signal.throwIfAborted()
    try {
      const resource = new URL('offline/' + group[0].bundle + '.bin', root)
      if (attempt) resource.searchParams.set('retry', String(attempt))
      const data = await readBundle(resource, size, signal, received)
      let offset = 0
      const responses = []
      for (const file of group) {
        signal.throwIfAborted()
        const bytes = new Uint8Array(data, offset, file.size)
        offset += file.size
        const response = await checkedFile(file, bytes)
        if (!response) break
        responses.push(response)
      }
      if (responses.length === group.length) return responses
    } catch {
      signal.throwIfAborted()
    }
  }
  throw Error('Could not verify the download. Check the connection and try again.')
}

async function cleanExcept(active) {
  const keys = await caches.keys()
  await Promise.all(
    keys.filter((n) => n.startsWith(prefix + 'copy-') && n !== active).map((n) => caches.delete(n)),
  )
}

function exclusive(action) {
  if (!navigator.locks) return action()
  return navigator.locks.request(prefix + 'change', { ifAvailable: true }, (lock) => {
    if (!lock) throw Error('Another tab is changing this offline copy.')
    return action()
  })
}
export function saveCopy(pack, signal, progress) {
  return exclusive(async () => {
    const name = prefix + 'copy-' + pack.version + '-' + crypto.randomUUID()
    const active = await currentCopy()
    const previous = active && active.version !== pack.version ? await caches.open(active.name) : null
    const cache = await caches.open(name)
    const bundles = new Map()
    for (const file of pack.files) {
      if (!bundles.has(file.bundle)) bundles.set(file.bundle, [])
      bundles.get(file.bundle).push(file)
    }
    const groups = Array.from(bundles.values())
    let next = 0,
      done = 0,
      bytes = 0,
      reused = 0,
      reported = 0,
      failed
    async function worker() {
      while (!failed && next < groups.length) {
        const group = groups[next++]
        try {
          // Retries cover a prefix already shown, so only count new bytes.
          let high = 0
          const saved = await reuse(group, previous, signal)
          if (saved) {
            const local = group.reduce((n, f) => n + f.size, 0)
            bytes += local
            reused += local
          }
          const responses =
            saved ||
            (await verified(group, signal, (received) => {
              if (received <= high) return
              bytes += received - high
              high = received
              if (bytes - reported >= 65536 || bytes === pack.total) {
                reported = bytes
                progress({ done, bytes, reused })
              }
            }))
          for (const [i, file] of group.entries()) {
            signal.throwIfAborted()
            await cache.put(urlFor(file.path), responses[i])
            progress({ done: ++done, bytes, reused })
          }
        } catch (error) {
          failed = error
        }
      }
    }
    try {
      await Promise.all(Array.from({ length: 3 }, worker))
      signal.throwIfAborted()
      if (failed) throw failed
      const registration = await navigator.serviceWorker.register(urlFor('atlas-worker.js'), {
        scope: root.href,
      })
      const ready = await navigator.serviceWorker.ready
      if (ready.scope !== registration.scope || ready.scope !== root.href)
        throw Error('Could not activate offline study at this address.')
      signal.throwIfAborted()
      const info = { version: pack.version, name, total: bytes, reused, files: done, date: Date.now() }
      const state = await caches.open(stateCache)
      await state.put(pointer, Response.json(info))
      await cleanExcept(name).catch(() => {})
      return info
    } catch (error) {
      await caches.delete(name)
      throw error
    }
  })
}

export function removeCopy() {
  return exclusive(async () => {
    const reg = await navigator.serviceWorker.getRegistration(root.href)
    if (reg?.scope === root.href && reg.active?.scriptURL === urlFor('atlas-worker.js'))
      await reg.unregister()
    await caches.delete(stateCache)
    await cleanExcept(null)
  })
}
