import {
  quantity,
  figure,
  result,
  range,
  choice,
  bars,
  network,
  grid,
  plot,
  sequence,
  num,
} from './model.js'

export default {
  parsing: figure(
    'Move the root of a syntax tree',
    'Keep 2, 3 and 4 in that order. Which operator combines the final two subresults? Compare multiplication precedence with explicit grouping.',
    [choice('Expression', ['2 + 3 × 4', '(2 + 3) × 4', '2 × (3 + 4)'])],
    (mode) => {
      const side = mode === 1 ? -1 : 1,
        x = 180 + 75 * side
      const a = mode === 0 ? '+' : '×',
        b = mode === 0 ? '×' : '+'
      return result(
        ['2 + 12 = 14', '5 × 4 = 20', '2 × 7 = 14'][mode],
        [
          'Evaluate the right multiplication before the addition at the root.',
          'Evaluate the left addition before multiplying by four.',
          'The right addition gives seven. A different tree happens to give the same final value as the first expression.',
        ][mode],
        network(
          [
            [a, 180, 25, 'mint'],
            [side === 1 ? '2' : '4', 180 - side * 75, 92, 'gray'],
            [b, x, 92],
            [side === 1 ? '3' : '2', x - 53, 163, 'gray'],
            [side === 1 ? '4' : '3', x + 53, 163, 'gray'],
          ],
          [
            [0, 1],
            [0, 2],
            [2, 3],
            [2, 4],
          ],
        ),
      )
    },
  ),
  interleave: figure(
    'Race for the last seat',
    'A and B each read once and then attempt to claim the seat. Compare all six schedules. When does checking stock during the claim make a difference?',
    [
      choice('Order', ['AABB', 'ABAB', 'ABBA', 'BBAA', 'BABA', 'BAAB'], 1),
      choice('Claim rule', ['Use prior read', 'Recheck atomically']),
    ],
    (i, recheck) => {
      const order = ['AABB', 'ABAB', 'ABBA', 'BBAA', 'BABA', 'BAAB'][i]
      let stock = 1
      const seen = {},
        accepted = [],
        counts = []
      const ops = Array.from(order, (actor) => {
        const read = seen[actor] === undefined
        if (read) seen[actor] = stock
        else if (recheck ? stock > 0 : seen[actor] > 0) {
          stock = 0
          accepted.push(actor)
        }
        counts.push(stock)
        return [actor + (read ? '1' : '2'), actor === 'A' ? 'purple' : 'mint']
      })
      return result(
        `Confirmed ${accepted.join(' and ')} · stock plus confirmed = ${stock + accepted.length}`,
        `A initially read ${seen.A} and B read ${seen.B}. ` +
          (accepted.length > 1
            ? 'The second desk used an outdated count for the same seat. The counter alone hides the extra promise.'
            : recheck
              ? 'The second claim sees zero at the moment it would make the change.'
              : 'The second desk reads after the first desk finished. Try an overlapping order.'),
        grid([
          ['Event', ...ops],
          ['Stock', ...counts],
        ]),
      )
    },
  ),
  deadlock: figure(
    'Close a cycle of waiting jobs',
    'A holds X, B holds Y and C holds Z. Requests are exclusive. Add A’s request for Y, then B’s for Z and finally C’s for X. The arrows point at the worker each requester needs.',
    [range('Pending requests', 0, 3, 2)],
    (n) =>
      result(
        n === 3 ? 'Circular wait · no job can finish' : `${3 - n} unblocked ${n === 2 ? 'job' : 'jobs'}`,
        [
          'There are three holders and no outstanding requests.',
          'B is free to finish and release Y, allowing A to continue.',
          'C can finish and release Z. B can then proceed, followed by A.',
          'A waits on B, B on C and C on A. With no timeout, release or outside intervention the cycle persists.',
        ][n],
        network(
          [
            ['A', 180, 31, n > 0 ? 'gold' : 'mint'],
            ['B', 301, 149, n > 1 ? 'gold' : 'mint'],
            ['C', 59, 149, n > 2 ? 'gold' : 'mint'],
          ],
          [
            [0, 1, 'purple', 'Y'],
            [1, 2, 'purple', 'Z'],
            [2, 0, 'pink', 'X'],
          ].slice(0, n),
        ),
      ),
  ),
  retries: figure(
    'Lose a reply after the commit',
    'One print action reaches a queue. The client retries after each lost reply. Compare reusing a durable operation ID with assigning a new ID to every attempt. All attempts reach the server.',
    [range('Lost replies', 0, 4, 1), choice('Retry policy', ['Same ID', 'Fresh ID'])],
    (lost, fresh) => {
      const jobs = fresh ? lost + 1 : 1
      return result(
        `${quantity(lost + 1, 'attempt')} · ${quantity(jobs, 'print job')}`,
        lost === 0
          ? 'The first response arrived. Both policies look identical.'
          : fresh
            ? 'Every new ID describes a separate request to the server. A timeout can duplicate a committed effect.'
            : 'The server stores the request result atomically with job 41. Later attempts recover that job number.',
        grid([
          ['ID', ...sequence(lost + 1, (i) => ['KLMNO'[fresh ? i : 0], 'purple'])],
          ['Job', ...sequence(lost + 1, (i) => [41 + (fresh ? i : 0), fresh && i ? 'gold' : 'mint'])],
          ['Reply', ...sequence(lost + 1, (i) => (i === lost ? ['OK', 'mint'] : '×'))],
        ]),
      )
    },
  ),
  quorum: figure(
    'Separate two groups of replicas',
    'Five replicas are available. Writers choose from the left and readers from the right to minimize their overlap. Which pairs of sizes force these groups to meet?',
    [range('Write replies', 1, 5, 3), range('Read replies', 1, 5, 3)],
    (w, r) => {
      const overlap = Math.max(0, w + r - 5)
      return result(
        `At least ${overlap} shared ${overlap === 1 ? 'replica' : 'replicas'}`,
        `The lower bound is max(0, ${w} + ${r} − 5). A write can tolerate ${5 - w} unavailable replicas and a read ${5 - r}. ` +
          (overlap
            ? 'Choosing the latest returned version also needs the version and durability assumptions above.'
            : 'Here the two sets can be disjoint. A read can miss the entire write group.'),
        grid([
          ['Replica', 1, 2, 3, 4, 5],
          ['Write', ...sequence(5, (i) => (i < w ? ['W', 'purple'] : '–'))],
          ['Read', ...sequence(5, (i) => (i >= 5 - r ? ['R', 'mint'] : '–'))],
          ['Shared', ...sequence(5, (i) => (i < w && i >= 5 - r ? ['Yes', 'gold'] : '–'))],
        ]),
      )
    },
  ),
  backpressure: figure(
    'Pause a producer at a queue threshold',
    'The source offers twelve items per active second. The worker serves up to eight. Pause the next interval at twelve queued items and resume at four or fewer. Compare an always-on producer.',
    [choice('Policy', ['Pause and resume', 'Always on']), range('Seconds', 2, 8, 7)],
    (always, n) => {
      let queue = 0,
        paused = false,
        accepted = 0,
        served = 0
      const states = [],
        ends = []
      for (let i = 0; i < n; i++) {
        const arrivals = paused ? 0 : 12
        states.push(paused ? [0, 'gold'] : ['12', 'mint'])
        queue += arrivals
        accepted += arrivals
        served += Math.min(queue, 8)
        queue = Math.max(0, queue - 8)
        ends.push(queue)
        if (!always) paused = queue >= 12 || (paused && queue > 4)
      }
      return result(
        `${accepted} admitted − ${served} served = ${queue} waiting`,
        always
          ? 'Four more items accumulate every second. A larger buffer would only postpone the limit.'
          : 'Zero admissions mark a paused interval. The queue can drain while the worker continues. Work held at the source is outside these counts.',
        grid([
          ['Second', ...sequence(n, (i) => i + 1)],
          ['Admitted', ...states],
          ['Queue', ...ends.map((v) => [v, v >= 12 ? 'gold' : 'purple'])],
        ]),
      )
    },
  ),
  prediction: figure(
    'Fit three rides to a line',
    'Distance in km runs horizontally and trip time in minutes vertically. The dashed segments are prediction errors. Choose a line that minimizes the sum of squared errors on the three points.',
    [range('Intercept', 0, 8, 3, ' min'), range('Slope', 0, 40, 15, ' min/km', 1, 10)],
    (b, m) => {
      const w = m / 10,
        observed = [
          [1, 7],
          [2, 11],
          [3, 12],
        ]
      const pred = (x) => b + w * x
      const residuals = observed.map(([x, y]) => num(y - pred(x)))
      const loss = num(residuals.reduce((s, v) => s + v * v, 0))
      return result(
        `ŷ = ${b} + ${w}x · squared error sum = ${loss}`,
        `Residuals in minutes are ${residuals.join(', ')}. ` +
          (loss === 1.5
            ? 'This line passes through the means (2, 10) and minimizes squared error.'
            : 'Try a line that goes through the mean distance and mean time, then compare the squared errors.'),
        plot(
          [0, 4],
          [0, 24],
          [
            [
              [
                [0, b],
                [4, pred(4)],
              ],
              'purple',
            ],
            ...observed.map(([x, y]) => [
              [
                [x, y],
                [x, pred(x)],
              ],
              'gold',
              true,
            ]),
          ],
          observed,
          'At 1, 2 and 3 km the times are 7, 11 and 12. Predictions are ' +
            observed.map(([x]) => num(pred(x))).join(', ') +
            '.',
        ),
      )
    },
  ),
  regularization: figure(
    'Find the penalty where the winner changes',
    'Keep both candidate models fixed. A has mean squared error 1 and squared slope sum 25. B has error 1.6 and squared slope sum 5. How much should a unit of squared slope cost to produce a tie?',
    [range('Penalty weight λ', 0, 10, 1, '', 1, 100)],
    (n) => {
      const w = n / 100,
        a = num(1 + 25 * w),
        b = num(1.6 + 5 * w)
      return result(
        `λ = ${w} · ${a === b ? 'equal objectives' : a < b ? 'A is cheaper' : 'B is cheaper'}`,
        `A costs 1 + 25 × ${w} = ${a}. B costs 1.6 + 5 × ${w} = ${b}. These are training objectives. Use separate validation data to choose a penalty for prediction.`,
        bars(
          [
            ['Model A', a, 'purple'],
            ['Model B', b, 'mint'],
          ],
          3.5,
        ),
      )
    },
  ),
}
