// Time out a stalled connection, even if headers arrived. A slow transfer that keeps
// delivering bytes may take as long as it needs. The caller verifies individual files.
export async function readBundle(resource, size, signal, received, idle = 60000) {
  const timeout = new AbortController()
  let timer
  function restart() {
    clearTimeout(timer)
    timer = setTimeout(() => timeout.abort(), idle)
  }
  restart()
  try {
    const combined = AbortSignal.any([signal, timeout.signal])
    const response = await fetch(resource, { cache: 'no-store', signal: combined })
    if (!response.ok || !response.body) throw Error('Unavailable offline bundle')
    const reader = response.body.getReader()
    const data = new Uint8Array(size)
    let used = 0
    while (true) {
      const { done, value } = await reader.read()
      combined.throwIfAborted()
      if (done) break
      if (!value.byteLength) continue
      restart()
      if (used + value.byteLength > size) throw Error('Oversized offline bundle')
      data.set(value, used)
      used += value.byteLength
      received(used)
    }
    if (used !== size) throw Error('Incomplete offline bundle')
    return data.buffer
  } finally {
    clearTimeout(timer)
    timeout.abort()
  }
}
