import { quantity, figure, result, range, choice, grid, bars, network, num } from './model.js'

export default {
  shortest: figure(
    'Offer credit on the second edge',
    'A direct route from S to A costs 2. The first edge to B costs 5. Change the cost from B to A. When would finalizing A at 2 give the wrong answer?',
    [range('B to A', -8, 4, -6)],
    (w) => {
      const via = 5 + w
      const direct = via >= 2 ? 'mint' : 'gray',
        viaB = via <= 2 ? 'mint' : 'gray'
      return result(
        `Cheapest cost to A = ${Math.min(2, via)}`,
        `The alternative costs 5 + (${w}) = ${via}. ` +
          (via < 2
            ? 'The apparently expensive prefix through B wins. Declaring the first estimate final would discard it.'
            : via === 2
              ? 'Both paths are optimal. There are two valid predecessors for A.'
              : 'The direct route wins on these inputs. This case alone cannot justify finalization on other negative edges.'),
        network(
          [
            ['S', 35, 140],
            ['B', 180, 34, viaB],
            ['A', 325, 140, 'mint'],
          ],
          [
            [0, 1, viaB, 5],
            [1, 2, viaB, w],
            [0, 2, direct, 2],
          ],
        ),
      )
    },
  ),
  amortized: figure(
    'Pay for appending one item at a time',
    'Start with one free slot. Compare doubling capacity with adding exactly one slot whenever the array is full. Count a copy as one write and include each new element.',
    [range('Items appended', 1, 64, 9)],
    (n) => {
      let size = 1,
        copies = 0,
        last = 0
      for (let i = 1; i <= n; i++) {
        last = i > size ? size : 0
        copies += last
        if (last) size *= 2
      }
      const slow = n + (n * (n - 1)) / 2
      return result(
        `Doubling averages ${quantity(num((copies + n) / n), 'write')} per append`,
        `Capacity is ${size}. The latest append costs ${quantity(last + 1, 'write')}, including ${quantity(last, 'copy', 'copies')}. In total we made ${quantity(n, 'fresh write')} and ${quantity(copies, 'copy', 'copies')}. Growing by one slot each time would require ${quantity(slow - n, 'copy', 'copies')} for the same ${quantity(n, 'item')}.`,
        bars([
          ['Double capacity', copies + n, 'mint'],
          ['Add one slot', slow, 'gold'],
        ]),
      )
    },
  ),
  dag: figure(
    'Trace the release date back to the critical path',
    'A takes 2 days, D and F one each and E two. B and C both start after A. Set their durations independently. D waits for B, E waits for both B and C, and F waits for D and E. Assume enough workers.',
    [range('Task B', 1, 6, 4, ' days'), range('Task C', 1, 6, 3, ' days')],
    (b, c) => {
      const tb = b >= c ? 'mint' : 'gray',
        tc = c >= b ? 'mint' : 'gray'
      const days = 2 + Math.max(b, c) + 2 + 1
      return result(
        `Release on day ${days} · ${b === c ? 'two critical paths' : b > c ? 'A → B → E → F' : 'A → C → E → F'}`,
        `E starts at day ${2 + Math.max(b, c)}. ` +
          (b === c
            ? 'Shortening either predecessor alone leaves the other at the old finish time.'
            : `Task ${b < c ? 'B' : 'C'} can slip by ${Math.abs(b - c)} day${Math.abs(b - c) === 1 ? '' : 's'} without delaying E.`) +
          ' Node labels include durations.',
        network(
          [
            ['A2', 29, 95, 'mint'],
            ['B' + b, 125, 39, tb],
            ['C' + c, 125, 151, tc],
            ['D1', 232, 39, 'gray'],
            ['E2', 232, 151, 'mint'],
            ['F1', 331, 95, 'mint'],
          ],
          [
            [0, 1, tb],
            [0, 2, tc],
            [1, 3],
            [1, 4, tb],
            [2, 4, tc],
            [3, 5],
            [4, 5, 'mint'],
          ],
        ),
      )
    },
  ),
  timers: figure(
    'Choose a timer divisor',
    'A simulated 2 MHz clock drives an eight-bit counter from zero through TOP. Find the closest interval for each divisor. Round a half count upward and reject requests outside the count range.',
    [
      choice('Clock divisor', ['1', '8', '16', '64'], 1),
      range('Target interval', 100, 1200, 750, ' µs', 10),
    ],
    (i, target) => {
      const tick = [1, 8, 16, 64][i] / 2
      const ideal = target / tick
      const count = Math.round(ideal)
      const actual = count * tick
      const ok = ideal <= 256
      return result(
        ok ? `TOP = ${count - 1} · period = ${actual} µs` : 'Outside the 8-bit timer range',
        `Each tick takes ${tick} µs and the ideal interval needs ${num(ideal, 4)} ticks. ` +
          (ok
            ? `The inclusive count is ${count}. Actual minus target is ${actual - target} µs.`
            : 'Only 256 counts fit. Increasing the divisor trades resolution for a longer maximum interval.'),
        grid([
          ['Tick (µs)', tick],
          ['Maximum (µs)', tick * 256],
          ['Target (µs)', [target, ok ? 'mint' : 'gold']],
          ['Counts', [ok ? count : 'Unavailable', ok ? 'purple' : 'gray']],
        ]),
      )
    },
  ),
  interrupts: figure(
    'Grow a response bound until it settles',
    'Dispatch takes 4 µs and the handler takes 8 µs. A higher-priority job can cost 6 µs every 30 µs, starting immediately. Vary blocking time. Can the model certify completion within 38 µs?',
    [range('Blocking time', 0, 45, 16, ' µs')],
    (b) => {
      const base = b + 12
      const estimates = [base]
      while (true) {
        const prev = estimates.at(-1)
        const next = base + 6 * Math.ceil(prev / 30)
        estimates.push(next)
        if (prev === next) break
      }
      const bound = estimates.at(-1)
      return result(
        `Bound = ${bound} µs · ${bound <= 38 ? 'within budget' : 'deadline unproven'}`,
        `Start with ${base} µs before interference. The final interval admits ${Math.ceil(bound / 30)} higher-priority releases. ` +
          (bound > 38
            ? 'The bound alone cannot certify this deadline.'
            : 'The final bound leaves ' + (38 - bound) + ' µs of margin.'),
        grid([
          ['Pass', ...estimates.map((_, i) => i)],
          ['Bound (µs)', ...estimates.map((t) => [t, t > 38 ? 'gold' : 'mint'])],
        ]),
      )
    },
  ),
}
