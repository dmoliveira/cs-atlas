// Only registered after the learner explicitly requests an offline copy.
// Keep cache names and request interception inside this Pages project's scope.
const root = new URL(self.registration.scope)
const prefix = 'cs-atlas:offline:v1:' + root.pathname + ':'
const pointer = new URL('offline-active', root).href
self.addEventListener('install', (event) => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

async function snapshot(url) {
  const data = await caches.match(pointer, { cacheName: prefix + 'state' })
  if (!data) return
  const { name } = await data.json()
  if (!name.startsWith(prefix + 'copy-')) return
  return caches.match(url, { cacheName: name })
}

// Native media controls seek by requesting byte ranges, including open and suffix ranges.
async function partial(response, range) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(range)
  if (!match || !(match[1] || match[2])) return response
  const body = await response.blob()
  const size = body.size
  const start = match[1] ? Number(match[1]) : Math.max(size - Number(match[2]), 0)
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1
  if (start > end || start >= size)
    return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } })
  return new Response(body.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': body.type,
      'Content-Length': String(end - start + 1),
      'Content-Range': 'bytes ' + start + '-' + end + '/' + size,
      'Accept-Ranges': 'bytes',
    },
  })
}

async function navigate(request) {
  // An online visit always discovers a fresh release. The saved version remains
  // intact until all files of a replacement have been verified.
  let live
  try {
    live = await fetch(request)
    if (live.ok) return live
  } catch {}
  return (await snapshot(new URL('index.html', root).href)) || live || Response.error()
}
async function serve(request) {
  const cached = await snapshot(request.url).catch(() => undefined)
  if (!cached) return fetch(request)
  const range = request.headers.get('Range')
  return range ? partial(cached, range) : cached
}
self.addEventListener('fetch', (event) => {
  const req = event.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== root.origin || !url.pathname.startsWith(root.pathname))
    return
  const path = url.pathname.slice(root.pathname.length)
  if (req.mode === 'navigate' && (path === '' || path === 'index.html')) {
    event.respondWith(navigate(req))
  } else if (
    !url.search &&
    req.cache !== 'no-store' &&
    /^(assets\/|audio\/|art\/|video\/|licenses\/|output\/pdf\/cs-atlas-year-[1-4]\.pdf$|workbook\.pdf$|mark\.svg$|atlas\.webmanifest$|icon-\d+\.png$)/.test(
      path,
    )
  ) {
    event.respondWith(serve(req))
  }
})
