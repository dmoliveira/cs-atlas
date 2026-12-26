import { figure, result, range, choice, bars, grid, num, sequence } from './model.js'

export default {
  outcomes: figure(
    'Count the ordered slot choices',
    'Two devices independently choose one of three slots, all equally likely. Select a separation and count the highlighted pairs. Why is a gap of one more likely than a gap of two?',
    [range('Absolute difference', 0, 2, 1)],
    (d) => {
      const matches = []
      const rows = sequence(3, (i) => [
        'A picks ' + (i + 1),
        ...sequence(3, (j) => {
          const selected = Math.abs(i - j) === d
          const pair = String(i + 1) + (j + 1)
          if (selected) matches.push(pair)
          return [pair, selected ? 'mint' : 'gray']
        }),
      ])
      return result(
        `Probability = ${matches.length}/9`,
        `These pairs qualify for a gap of ${d} — ${matches.join(', ')}. Each pair has probability 1/9. Reversing two different choices gives another outcome.`,
        grid(rows),
      )
    },
  ),
  conditional: figure(
    'Change which tickets enter the denominator',
    'From 300 tickets, 90 concern synchronization, 60 are urgent and 36 are both. Keep the totals fixed and move the overlap. Switch the condition to see which tickets stay in the sample.',
    [choice('Given', ['Synchronization', 'Urgent']), range('Both', 0, 60, 36)],
    (urgent, n) => {
      const base = urgent ? 60 : 90
      const label = urgent ? 'sync among urgent' : 'urgent among sync'
      return result(
        `${n} / ${base} = ${num((100 * n) / base)}% · ${label}`,
        `The selected group has ${base} tickets. Its numerator is always the intersection. Reversing the condition changes the denominator to ${urgent ? 90 : 60}.`,
        grid([
          ['Condition', 'Urgent', 'Ordinary', 'All'],
          ['Sync', [n, 'mint'], [90 - n, urgent ? 'gray' : 'purple'], [90, urgent ? 'gray' : 'gold']],
          ['Other', [60 - n, urgent ? 'purple' : 'gray'], 150 + n, 210],
          ['All', [60, urgent ? 'gold' : 'gray'], 240, 300],
        ]),
      )
    },
  ),
  expectation: figure(
    'Attribute the mean to individual cache paths',
    'The local check costs 0.5 ms. A miss adds a 2 ms shared check that succeeds 75% of the time. A second miss adds 12 ms. Which group contributes most to the average?',
    [range('Local hit rate', 0, 100, 60, '%', 5)],
    (hit) => {
      const miss = (100 - hit) / 100
      const terms = [(0.5 * hit) / 100, 2.5 * 0.75 * miss, 14.5 * 0.25 * miss]
      return result(
        `Mean work = ${num(
          terms.reduce((a, b) => a + b),
          3,
        )} ms`,
        `${num(miss * 25)}% of requests miss twice. Each bar is the full path time weighted by its probability. A second calculation gives 0.5 + ${num(miss)} × (2 + 0.25 × 12) ms.`,
        bars(
          terms.map((t, i) => [
            ['Local hit', 'Shared hit', 'Both miss'][i],
            t,
            ['purple', 'mint', 'gold'][i],
            num(t, 4) + ' ms',
          ]),
        ),
      )
    },
  ),
  sampling: figure(
    'Separate sampling error from bias',
    'The population standard deviation is 24 ms. Draw independent observations from a stable process. Choose a fixed offset in the measurement system. Which part of the uncertainty survives a larger sample?',
    [choice('Sample size', ['9', '36', '81', '144', '576'], 1), range('Fixed bias', 0, 8, 3, ' ms')],
    (i, bias) => {
      const n = [9, 36, 81, 144, 576][i]
      const se = 24 / Math.sqrt(n)
      const rmse = Math.hypot(se, bias)
      return result(
        `Standard error = ${num(se)} ms`,
        `24 / √${n} = ${num(se)} ms. Combining squared bias and variance gives a root mean squared error of ${num(rmse)} ms. ` +
          (bias
            ? 'More repeats can concentrate the estimate around the wrong value.'
            : 'The offset is zero, so the two error measures agree.'),
        bars(
          [
            ['Standard error', se, 'purple', num(se) + ' ms'],
            ['Fixed bias', bias, 'gold', bias + ' ms'],
            ['Combined error', rmse, 'mint', num(rmse) + ' ms'],
          ],
          12,
        ),
      )
    },
  ),
  variance: figure(
    'Move a single long task',
    'Three task times stay at 2, 4 and 4 seconds. Change the last one and watch all four squared deviations. Does moving one value affect any of the other contributions?',
    [
      range('Fourth task', 2, 14, 10, ' s'),
      choice('Data describe', ['Whole population', 'Sample estimate']),
    ],
    (x, sample) => {
      const mean = (10 + x) / 4
      const terms = [2, 4, 4, x].map((v) => (v - mean) ** 2)
      const total = terms.reduce((a, b) => a + b)
      return result(
        `Variance = ${num(total / (4 - sample), 3)} s²`,
        `Mean = ${mean} s. The four squared distances sum to ${total} s². Divide by ${4 - sample} ${sample ? 'to estimate the population variance from an independent sample.' : 'because these four tasks are the full population.'}`,
        bars(terms.map((v, i) => ['Task ' + 'ABCD'[i], v, i === 3 ? 'gold' : 'purple', v + ' s²'])),
      )
    },
  ),
  bayes: figure(
    'Sort a fleet of 10,000 devices by alert',
    'The sensor flags 90% of faulty devices. Adjust the fraction of devices with faults and the flag rate among working units. When are most alerts false?',
    [range('Fault prevalence', 1, 20, 1, '%'), range('False positive rate', 0, 10, 3, '%')],
    (prevalence, fpr) => {
      const real = 90 * prevalence
      const falseAlarms = (100 - prevalence) * fpr
      return result(
        `${num((100 * real) / (real + falseAlarms), 1)}% of alerts reflect faults`,
        `${real} real alerts come from ${100 * prevalence} faulty devices. ${falseAlarms} come from ${100 * (100 - prevalence)} working devices. Divide ${real} by ${real + falseAlarms} to condition on the alert.`,
        bars([
          ['Faulty and flagged', real, 'mint'],
          ['Working and flagged', falseAlarms, 'gold'],
        ]),
      )
    },
  ),
}
