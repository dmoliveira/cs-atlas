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

async function verified(file, signal) {
  // If deployment and CDN propagation overlap, retry with a fresh URL.
  for (let attempt = 0; attempt < 3; attempt++) {
    signal.throwIfAborted()
    try {
      const resource = new URL(file.path, root)
      if (attempt) resource.searchParams.set('v', file.hash.slice(0, 16) + '-' + attempt)
      const r = await fetch(resource, {
        cache: 'no-store',
        signal: AbortSignal.any([signal, AbortSignal.timeout(30000)]),
      })
      if (!r.ok) continue
      const data = await r.arrayBuffer()
      if (data.byteLength !== file.size) continue
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', data))
      const hash = Array.from(digest, (n) => n.toString(16).padStart(2, '0')).join('')
      if (hash === file.hash)
        return new Response(data, {
          headers: {
            'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream',
            'Content-Length': String(file.size),
          },
        })
    } catch {
      signal.throwIfAborted()
    }
  }
  throw Error('Could not verify ' + file.path + '. Check the connection and try again.')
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
    const cache = await caches.open(name)
    let next = 0,
      done = 0,
      bytes = 0,
      failed
    async function worker() {
      while (!failed && next < pack.files.length) {
        const file = pack.files[next++]
        try {
          const response = await verified(file, signal)
          await cache.put(urlFor(file.path), response)
          bytes += file.size
          progress({ done: ++done, bytes })
        } catch (error) {
          failed = error
        }
      }
    }
    try {
      await Promise.all(Array.from({ length: 4 }, worker))
      signal.throwIfAborted()
      if (failed) throw failed
      const registration = await navigator.serviceWorker.register(urlFor('atlas-worker.js'), {
        scope: root.href,
      })
      const ready = await navigator.serviceWorker.ready
      if (ready.scope !== registration.scope || ready.scope !== root.href)
        throw Error('Could not activate offline study at this address.')
      signal.throwIfAborted()
      const info = { version: pack.version, name, total: bytes, files: done, date: Date.now() }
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
