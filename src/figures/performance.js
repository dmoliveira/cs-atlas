import { figure, result, range, choice, grid, bars, plot, num, sequence } from './model.js'

export default {
  throughput: figure(
    'Count jobs in flight, one second at a time',
    'A, B and C enter at 0, 1 and 2 seconds. A leaves at 4 and B at 3. Move C’s departure. Can dividing the total time spent by jobs by the observation length give the same answer as counting occupied slots?',
    [range('C leaves at', 4, 9, 6, ' s')],
    (end) => {
      const finishes = [4, 3, end]
      const rows = finishes.map((f, j) =>
        sequence(end, (i) => (i >= j && i < f ? ['ABC'[j], ['purple', 'mint', 'gold'][j]] : '–')),
      )
      const count = sequence(end, (i) => rows.filter((row) => row[i] !== '–').length)
      const area = count.reduce((a, b) => a + b)
      return result(
        `${area} job-seconds · ${num(area / end)} jobs on average`,
        `Sojourn times are 4, 2 and ${end - 2} seconds. The completion rate is 3/${end} jobs per second. Multiplying by the mean time of ${area}/3 seconds gives the same occupancy, ${area}/${end}.`,
        grid([
          ['Start (s)', ...sequence(end, (i) => i)],
          ...rows.map((cells, j) => ['Job ' + 'ABC'[j], ...cells]),
          ['Active', ...count],
        ]),
      )
    },
  ),
  capacity: figure(
    'Drain an enrollment backlog',
    'A fluid queue starts with 100 jobs after a surge. Service is 60 jobs per second. Try different steady arrival rates over the next ten seconds. When can the backlog actually reach zero?',
    [range('Arrivals per second', 30, 70, 50)],
    (rate) => {
      const spare = 60 - rate
      const points = sequence(11, (i) => [i, Math.max(0, 100 - spare * i)])
      if (spare > 0 && 100 / spare < 10) points.splice(Math.ceil(100 / spare), 0, [100 / spare, 0])
      const end = points.at(-1)[1]
      return result(
        `${end} jobs left after 10 seconds`,
        spare > 0
          ? `Spare capacity is ${spare} per second. Recovery takes 100 / ${spare} ${100 % spare === 0 ? '=' : '≈'} ${num(100 / spare)} seconds if the rates persist.`
          : spare === 0
            ? 'All service goes to new arrivals. The old backlog never shrinks.'
            : `Arrivals exceed service by ${-spare} per second. The queue continues growing.`,
        plot(
          [0, 10],
          [0, 200],
          [[points, 'purple']],
          [
            [0, 100, 'mint'],
            [10, end, 'gold'],
          ],
          `Backlog against seconds. At zero there are 100 jobs and at ten there are ${end}.`,
        ),
      )
    },
  ),
  warmup: figure(
    'Compare whole editing sessions',
    'A takes 420 ms for the first export and 60 ms per later one. B takes 180 ms and then 90 ms. When do the faster repeated exports pay for A’s extra startup cost?',
    [range('Exports per session', 1, 20, 5)],
    (n) => {
      const a = 420 + (n - 1) * 60,
        b = 180 + (n - 1) * 90
      return result(
        a === b ? 'Equal total time' : `${a < b ? 'A' : 'B'} saves ${Math.abs(a - b)} ms per session`,
        `A spends 240 ms more on the first export. The saving on later exports is ${n - 1} × 30 = ${(n - 1) * 30} ms. The total difference, A minus B, is ${a - b} ms.`,
        bars([
          ['Version A', a, 'purple', a + ' ms'],
          ['Version B', b, 'mint', b + ' ms'],
        ]),
      )
    },
  ),
  batching: figure(
    'Choose a dispatch timeout',
    'Four requests arrive at 0, 4, 8 and 12 ms. Close the first batch when full or at the timeout, including ties. Setup takes 8 ms plus 2 ms per item. Can the first request meet a 24 ms deadline?',
    [range('Timeout', 0, 18, 15, ' ms')],
    (timeout) => {
      const dispatch = Math.min(timeout, 12),
        count = 1 + Math.floor(dispatch / 4)
      const finish = dispatch + 8 + 2 * count
      return result(
        `${count} in first batch · ${finish} ms for A`,
        `Dispatch at ${dispatch} ms leaves ${8 + 2 * count} ms of service. ` +
          (finish > 24
            ? 'The first request misses its deadline.'
            : 'The first request meets its deadline.') +
          ' A dash means the request belongs to a later batch.',
        grid([
          ['Request', 'A', 'B', 'C', 'D'],
          ['Arrival', 0, 4, 8, 12],
          ['Wait to send', ...sequence(4, (i) => (i < count ? dispatch - 4 * i : '–'))],
          [
            'Latency',
            ...sequence(4, (i) =>
              i < count ? [finish - 4 * i, finish - 4 * i > 24 ? 'pink' : 'mint'] : '–',
            ),
          ],
        ]),
      )
    },
  ),
  state: figure(
    'Decide when two visits are the same',
    'A robot starts at E, crosses C, picks up a parcel at P and returns to E. Keep one search record per key. Which first action would a position-only key discard?',
    [choice('State key', ['Position only', 'Position + parcel']), range('Actions proposed', 0, 5, 4)],
    (full, n) => {
      const path = 'ECPPCE'
      const seen = new Set(),
        keys = []
      let rejected = false
      for (let i = 0; i <= n; i++) {
        const key = path[i] + (full ? (i < 3 ? '0' : '1') : '')
        if (rejected) {
          keys.push('–')
          continue
        }
        rejected = seen.has(key)
        seen.add(key)
        keys.push([key, rejected ? 'pink' : 'mint'])
      }
      return result(
        rejected
          ? 'Pickup pruned as a repeat'
          : n === 5
            ? 'Goal reached with the parcel'
            : `${seen.size} distinct key${seen.size === 1 ? '' : 's'}`,
        rejected
          ? 'Picking up the parcel leaves the location P unchanged. No return actions are explored after that mistaken merge.'
          : full
            ? 'The final digit is 1 only after pickup. E1 satisfies the goal while E0 does not.'
            : 'Location identifies the outward steps. Try moving through the pickup action.',
        grid([
          ['Step', ...sequence(n + 1, (i) => i)],
          ['Action', ...['E', '→ C', '→ P', 'Lift', '→ C', '→ E'].slice(0, n + 1)],
          ['Search key', ...keys],
        ]),
      )
    },
  ),
  heuristics: figure(
    'Compare a lower bound with a shortcut',
    'The goal is two rows and five columns away. Horizontal and vertical steps cost one. Change the diagonal rule. Is the Manhattan estimate of seven still a guaranteed lower bound on an empty grid?',
    [choice('Diagonal moves', ['Forbidden', 'Cost √2', 'Cost 1'])],
    (mode) => {
      const best = [7, 3 + 2 * Math.SQRT2, 5][mode]
      return result(
        mode ? 'Manhattan overestimates' : 'Manhattan is exact',
        mode
          ? `Two diagonals and three straight moves cost ${num(best, 3)}. This valid route disproves a seven-unit lower bound. Use the relaxed distance for the new movement rule.`
          : 'All seven coordinate changes require separate moves. Removing obstacles preserves this lower bound when only straight moves are possible.',
        bars(
          [
            ['Manhattan', 7, mode ? 'gold' : 'mint'],
            ['Optimal empty-grid cost', best, 'purple', num(best, 3)],
          ],
          7,
        ),
      )
    },
  ),
  uncertainty: figure(
    'Price a perfect camera check',
    'The bridge trip takes eight minutes when clear and twenty when blocked. The lake road takes twelve. A perfect camera lets you choose the better route each morning. When is the check worth its delay?',
    [range('Blocked mornings', 0, 100, 25, '%', 5), range('Check duration', 0, 240, 90, ' s', 15)],
    (pct, sec) => {
      const bridge = 8 + (12 * pct) / 100
      const fixed = Math.min(12, bridge),
        informed = 8 + (4 * pct) / 100
      const net = num(fixed - informed - sec / 60)
      const cost = num(informed + sec / 60)
      return result(
        net === 0
          ? 'Equal average times'
          : net > 0
            ? `Check saves ${net} min on average`
            : `Check costs ${Math.abs(net)} extra min`,
        `Without the check the best fixed route averages ${num(fixed)} minutes. With free information the trip averages ${num(informed)} minutes, so the break-even delay is ${num(60 * (fixed - informed))} seconds.`,
        bars(
          [
            ['Bridge', bridge, 'purple', num(bridge) + ' min'],
            ['Lake', 12, 'gray', '12 min'],
            ['Check and choose', cost, net >= 0 ? 'mint' : 'gold', cost + ' min'],
          ],
          20,
        ),
      )
    },
  ),
}
