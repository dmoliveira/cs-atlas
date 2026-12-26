import assert from 'node:assert/strict'
import test from 'node:test'
import { readBundle } from '../src/download.js'

// Simulate time between packets, without relying on the test machine's CPU or network.
function packets(t, intervals) {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  t.mock.method(globalThis, 'fetch', async (_url, { signal }) => {
    let index = 0
    async function read() {
      signal.throwIfAborted()
      if (index === intervals.length) return { done: true }
      t.mock.timers.tick(intervals[index])
      return { done: false, value: Uint8Array.of(++index) }
    }
    return { ok: true, body: { getReader: () => ({ read }) } }
  })
}
test('An active download may take many times longer than the idle limit', async (t) => {
  packets(t, [50000, 48000, 41000, 40000])
  const progress = []
  const bytes = await readBundle('bundle', 4, new AbortController().signal, (n) => progress.push(n))
  assert.deepEqual([...new Uint8Array(bytes)], [1, 2, 3, 4])
  assert.deepEqual(progress, [1, 2, 3, 4])
})
test('A stall after the first byte still times out', async (t) => {
  packets(t, [50000, 61000])
  const progress = []
  await assert.rejects(
    readBundle('bundle', 2, new AbortController().signal, (n) => progress.push(n)),
    { name: 'AbortError' },
  )
  assert.deepEqual(progress, [1])
})
test('A learner can cancel a download in progress', async (t) => {
  packets(t, [1, 1, 1])
  const job = new AbortController()
  await assert.rejects(
    readBundle('bundle', 3, job.signal, () => job.abort()),
    { name: 'AbortError' },
  )
})
test('Truncated and oversized downloads are rejected', async () => {
  const read = (size) =>
    readBundle('data:application/octet-stream,xyz', size, new AbortController().signal, () => {})
  await assert.rejects(read(4), /Incomplete/)
  await assert.rejects(read(2), /Oversized/)
  assert.deepEqual([...new Uint8Array(await read(3))], [120, 121, 122])
})
