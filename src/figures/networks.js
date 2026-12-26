import { figure, result, range, bars, network, grid, num } from './model.js'

export default {
  delay: figure(
    'Send one packet through a relay',
    'Use 6 and 12 Mb/s links, 6 ms of total propagation and a 0.5 ms relay. If the packet size doubles, which parts of the delay stay fixed?',
    [range('Packet length', 300, 3000, 1500, ' B', 100)],
    (bytes) => {
      const a = (bytes * 8) / 6000,
        b = (bytes * 8) / 12000
      return result(
        `Last bit arrives at ${num(a + b + 6.5, 3)} ms`,
        `${bytes * 8} bits take ${num(a, 3)} ms to send on the first link and ${num(b, 3)} ms on the second. At these fixed speeds, only those two contributions scale with packet length.`,
        bars(
          [
            ['Transmit 1', a, 'purple', num(a, 3) + ' ms'],
            ['Travel 1', 2, 'mint', '2 ms'],
            ['Relay', 0.5, 'gold', '0.5 ms'],
            ['Transmit 2', b, 'purple', num(b, 3) + ' ms'],
            ['Travel 2', 4, 'mint', '4 ms'],
          ],
          4,
        ),
      )
    },
  ),
  paths: figure(
    'Make the shortest path switch branches',
    'Choose between S → A → T and S → B → T. Edge labels give delay in ms. How far can A’s second link slow down before the more expensive first hop becomes worth taking?',
    [range('A to T', 1, 12, 9, ' ms')],
    (delay) => {
      const a = 2 + delay,
        b = 6 + 1
      const top = a <= b ? 'mint' : 'gray',
        bottom = b <= a ? 'mint' : 'gray'
      return result(
        `${a === b ? 'Both routes' : a < b ? 'Via A' : 'Via B'} · ${Math.min(a, b)} ms`,
        `A costs 2 + ${delay} = ${a} ms. B costs 6 + 1 = 7 ms. ` +
          (a === b
            ? 'The predecessor can differ across equally good routes.'
            : a < b
              ? 'The cheaper first hop also wins overall in this case.'
              : 'Saving four milliseconds on the first hop cannot make up for the second delay.'),
        network(
          [
            ['S', 34, 95],
            ['A', 180, 30, top],
            ['B', 180, 160, bottom],
            ['T', 326, 95],
          ],
          [
            [0, 1, top, 2],
            [1, 3, top, delay],
            [0, 2, bottom, 6],
            [2, 3, bottom, 1],
          ],
        ),
      )
    },
  ),
  windows: figure(
    'Find the window that fills a link',
    'A link carries at most 8 Mb/s of payload. Ignore headers and losses. How much outstanding credit can you remove before throughput drops? A kB here is 1,000 bytes.',
    [range('Window', 5, 100, 10, ' kB', 5), range('Credit return', 10, 100, 40, ' ms', 5)],
    (w, ms) => {
      const limit = (8 * w) / ms,
        speed = Math.min(8, limit)
      return result(
        `At most ${num(speed)} Mb/s · ${num((speed / 8) * 100)}% of the link`,
        `The link can transmit ${ms} kB before credit returns. ` +
          (w < ms
            ? `The window runs out ${ms - w} ms before that point at full rate.`
            : 'The link rate is now the limiting factor. Extra credit alone cannot raise it.'),
        bars(
          [
            ['Link capacity', 8, 'gray', '8 Mb/s'],
            ['Effective ceiling', speed, 'mint', num(speed) + ' Mb/s'],
          ],
          8,
        ),
      )
    },
  ),
  'queues-network': figure(
    'Fit a burst into a small queue',
    'A through F arrive at 0, 0, 1, 1, 2 and 9 ms. Each accepted packet needs 2 ms. Count only waiting slots, serve ties alphabetically and free a completed slot before each arrival.',
    [range('Waiting slots', 0, 4, 2)],
    (slots) => {
      const arrivals = [0, 0, 1, 1, 2, 9]
      const finishes = []
      const waits = arrivals.map((t) => {
        const busy = finishes.filter((f) => f > t).length
        if (busy >= slots + 1) return null
        const start = Math.max(t, finishes.at(-1) ?? 0)
        finishes.push(start + 2)
        return start - t
      })
      const lost = waits.map((v, i) => (v === null ? 'ABCDEF'[i] : '')).join('')
      return result(
        `${finishes.length} accepted · ${6 - finishes.length} dropped`,
        (lost
          ? 'Dropped packets are marked × (' + lost.split('').join(', ') + '). '
          : 'All arrivals fit. ') +
          `The longest accepted wait is ${Math.max(...waits.filter((v) => v !== null))} ms. Increasing capacity can turn drops into longer waits.`,
        grid([
          ['Packet', ...'ABCDEF'],
          ['Arrives', ...arrivals],
          ['Wait (ms)', ...waits.map((w) => (w === null ? ['×', 'pink'] : [w, 'mint']))],
        ]),
      )
    },
  ),
}
