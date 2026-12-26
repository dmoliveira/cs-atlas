import { figure, result, choice, range, grid, bars, num, plot } from './model.js'

export default {
  requirements: figure(
    'Decide whether to release the planner',
    'At least 95 of 100 searches must return a correct route within 200 ms. A route through a closed link or a broken keyboard task blocks release. Can faster responses compensate for either failure?',
    [
      range('Timely and correct', 90, 99, 95),
      choice('Other findings', ['None', 'Closed link', 'Unreachable filter', 'Both'], 3),
    ],
    (n, finding) => {
      const checks = [n >= 95, !(finding & 1), !(finding & 2)]
      const failed = ['response target', 'route validity', 'keyboard access'].filter(
        (_, i) => !checks[i],
      )
      const verdict = (i) => (checks[i] ? ['Pass', 'mint'] : ['Fail', 'pink'])
      return result(
        failed.length ? 'Hold the release' : 'Meets all three requirements',
        (n >= 95
          ? `The count of ${n} meets the inclusive cutoff of 95. `
          : `The count of ${n} falls short of the cutoff by ${95 - n}. `) +
          (failed.length
            ? 'Check again after fixing ' + failed.join(' and ') + '.'
            : 'The counts and both independent checks pass for this workload. Repeat the checks whenever the timetable or interface changes.'),
        grid([
          ['Measure', 'Timely', 'Route', 'Keys'],
          ['Observed', n + '/100', checks[1] ? 'Valid' : 'Closed', checks[2] ? 'Works' : 'Stuck'],
          ['Decision', ...checks.map((_, i) => verdict(i))],
        ]),
      )
    },
  ),
  experiments: figure(
    'Try to make a regression disappear',
    'Keep the same five baseline waits. Change trip B’s candidate wait and compare the rows by ID. What happens if you sort the two columns separately before subtracting? All times are in minutes.',
    [range('New wait for B', 7, 15, 11, ' min'), choice('Align rows', ['Trip ID', 'Rank in each list'])],
    (b, sorted) => {
      const x = [8, 10, 12, 14, 6],
        y = [6, b, 9, 8, 6]
      const actual = x.filter((v, i) => v < y[i]).length
      if (sorted) {
        x.sort((a, b) => a - b)
        y.sort((a, b) => a - b)
      }
      const delta = x.map((v, i) => v - y[i])
      const neg = delta.filter((d) => d < 0).length
      const avg = num(delta.reduce((a, b) => a + b) / 5)
      return result(
        `Mean saving = ${avg} min · ${neg} negative ${neg === 1 ? 'row' : 'rows'}`,
        (sorted
          ? 'Sorting changes the pairings. A rank can refer to two different riders, so the signs cannot identify who waited longer. '
          : 'A negative saving means a rider waited longer. ') +
          (actual
            ? 'B lost ' + (b - 10) + ' min in the original pairs.'
            : 'No rider waited longer in the original pairs.') +
          ' Subtracting the column totals gives the same overall saving in either order.',
        grid([
          [sorted ? 'Rank' : 'Trip', ...(sorted ? [1, 2, 3, 4, 5] : ['A', 'B', 'C', 'D', 'E'])],
          ['Baseline', ...x],
          ['Candidate', ...y],
          ['Saved', ...delta.map((d) => [d, d < 0 ? 'pink' : d === 0 ? 'gray' : 'mint'])],
        ]),
      )
    },
  ),
  tradeoffs: figure(
    'Move the memory limit across five designs',
    'Read peak memory in MB to the right and latency in ms upward. Aim for the lower left. The dashed line is an inclusive memory limit. Which feasible designs can another plan beat on both costs?',
    [range('Peak memory limit', 32, 80, 64, ' MB', 4)],
    (cap) => {
      const designs = [
        [32, 30, 'P'],
        [40, 33, 'Q'],
        [48, 18, 'R'],
        [64, 12, 'S'],
        [80, 9, 'T'],
      ]
      const frontier = designs.filter(
        ([m, t]) => m <= cap && !designs.some(([a, b]) => a <= m && b <= t && (a < m || b < t)),
      )
      const fastest = frontier.at(-1)
      const dots = designs.map((d) => [
        d[0],
        d[1],
        d[0] > cap ? 'gray' : frontier.includes(d) ? 'mint' : 'pink',
        d[2],
      ])
      return result(
        'Frontier · ' + frontier.map((d) => d[2]).join(', '),
        (cap >= 40 ? 'P beats Q by 8 MB and 3 ms. ' : 'Q is still outside the budget. ') +
          `The fastest feasible plan is ${fastest[2]} at ${fastest[1]} ms. ` +
          (cap < 80
            ? 'Anything to the right of the limit is excluded.'
            : 'Every plan fits. Each step from P to R to S to T buys lower latency with extra memory.'),
        plot(
          [0, 90],
          [0, 40],
          [
            [
              [
                [cap, 0],
                [cap, 40],
              ],
              'gold',
              true,
            ],
          ],
          dots,
          designs.map(([m, t, id]) => `${id} uses ${m} MB and takes ${t} ms`).join('. ') +
            `. Limit ${cap} MB.`,
        ),
      )
    },
  ),
  'user-study': figure(
    'Score one fictional attempt',
    'The correct trip arrives at 08:55 with one change. Count answers at 120 seconds as on time. A hint at 64 seconds occurs only if the attempt is still in progress. Change when and how the participant finishes.',
    [
      choice('Final event', ['Chooses 08:55', 'Chooses 08:48', 'Asks to stop']),
      range('Event time', 40, 140, 81, ' s'),
      choice('Facilitator', ['No hint', 'Hint at 64 s'], 1),
    ],
    (action, t, hint) => {
      const late = t > 120,
        end = Math.min(t, 120),
        helped = hint === 1 && end > 64
      const verdict = late
        ? 'Timeout'
        : action === 2
          ? 'Voluntary stop'
          : action === 1
            ? 'Incorrect selection'
            : helped
              ? 'Assisted success'
              : 'Unassisted success'
      const detail = late
        ? 'The session ended before the proposed event. Leave the eventual answer out of the score.'
        : action === 2
          ? 'A request to stop ends the attempt. Keep this outcome separate from incorrect selections.'
          : action === 1
            ? 'The earlier arrival requires two changes, exceeding the one-change limit.'
            : helped
              ? 'The answer satisfies both travel constraints, but the hint came first. Only success without help counts toward the unassisted goal.'
              : 'The correct answer arrived within the time limit and before any assistance. Count this attempt toward the unassisted goal.'
      return result(
        verdict,
        detail,
        bars(
          [
            ['Limit', 120, 'gray', '120 s'],
            ['Assistance', helped ? 64 : 0, 'gold', helped ? '64 s' : 'None'],
            ['Attempt ends', end, 'purple', end + ' s'],
          ],
          120,
        ),
      )
    },
  ),
}
