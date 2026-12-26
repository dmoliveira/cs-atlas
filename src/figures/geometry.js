import { figure, result, choice, range, sequence, num, plot, bars } from './model.js'

export default {
  composition: figure(
    'Rotate a stretched triangle',
    'The dashed triangle has vertices (0, 0), (2, 0) and (0, 1). Apply a horizontal stretch and a 90° counterclockwise rotation. Does changing their order change the area?',
    [
      choice('Order', ['Stretch then rotate', 'Rotate then stretch']),
      range('Horizontal factor', 1, 3, 3, '×'),
    ],
    (first, s) => {
      const a = first ? 2 : 2 * s,
        b = first ? s : 1
      const description = `The new vertices are (0, 0), (0, ${a}) and (−${b}, 0).`
      return result(
        `Area = ${s} square ${s === 1 ? 'unit' : 'units'}`,
        description +
          ` Half the product of the perpendicular sides is ${a} × ${b} / 2. The rotation preserves area in either order.`,
        plot(
          [-8, 8],
          [-1, 7],
          [
            [
              [
                [0, 0],
                [2, 0],
                [0, 1],
                [0, 0],
              ],
              'gray',
              true,
            ],
            [
              [
                [0, 0],
                [0, a],
                [-b, 0],
                [0, 0],
              ],
              'purple',
            ],
          ],
          [
            [0, a, 'purple', 'P'],
            [-b, 0, 'mint', 'Q'],
          ],
          description,
        ),
      )
    },
  ),
  inverse: figure(
    'Undo a noisy vertical scale',
    'A point at height 20 is scaled before display. Add a small measurement error after scaling, then undo the scale. How much of the recovered height is due to the error?',
    [
      choice('Vertical scale', ['1', '0.1', '0.01', '0.001'], 2),
      range('Measurement error', 0, 5, 1, '', 1, 100),
    ],
    (p, e) => {
      const scale = 10 ** -p,
        measured = num(20 * scale + e / 100, 3)
      const distortion = num((e * 10 ** p) / 100, 2)
      return result(
        `Recovered height = ${num(20 + distortion)}`,
        `The screen reading is ${measured}. Dividing by ${scale} also multiplies the added error of ${e / 100} by ${10 ** p}, giving an error of ${distortion} in the original units.`,
        bars([
          ['True height', 20, 'gray'],
          ['Reconstructed', num(20 + distortion), 'purple'],
          ['Difference', distortion, 'gold'],
        ]),
      )
    },
  ),
  projection: figure(
    'Slide the candidate along the rail',
    'A sensor reports P = (6, 2). The rail is (1, 2) + t(2, 1). Move Q until the dashed residual is shortest. Watch its dot product with the rail direction.',
    [range('Rail parameter t', 0, 30, 15, '', 1, 10)],
    (n) => {
      const t = n / 10,
        x = num(1 + 2 * t),
        y = num(2 + t)
      const d = num((6 - x) ** 2 + (2 - y) ** 2)
      const dot = num(2 * (6 - x) + 2 - y)
      const description = `Q = (${x}, ${y}), residual = (${num(6 - x)}, ${num(2 - y)}).`
      return result(
        `Squared distance = ${d} · dot product = ${dot}`,
        description +
          ' ' +
          (dot === 0
            ? 'The perpendicular residual proves minimal distance.'
            : dot > 0
              ? 'A small move in the positive rail direction shortens the residual.'
              : 'A small move back toward the start shortens the residual.'),
        plot(
          [-2, 10],
          [0, 6],
          [
            [
              [
                [1, 2],
                [7, 5],
              ],
              'purple',
            ],
            [
              [
                [x, y],
                [6, 2],
              ],
              'gold',
              true,
            ],
          ],
          [
            [6, 2, 'gold', 'P'],
            [x, y, 'mint', 'Q'],
          ],
          description + ' Rail segment from (1, 2) to (7, 5).',
        ),
      )
    },
  ),
  period: figure(
    'Read a rotating wheel from its pulses',
    'Pulses are 25 samples apart at 2,000 samples per second. Adjust the number of identical reflective strips. What can you infer about speed from the pulse train alone?',
    [range('Strips per turn', 1, 8, 4), range('Intervals per pulse', 10, 50, 25)],
    (strips, n) => {
      const hz = 2000 / n
      const path = sequence(101, (i) => [i, i % n < 3 ? 1 : 0])
      return result(
        `${num(hz)} Hz pulse rate · ${num((60 * hz) / strips)} rpm`,
        `A pulse arrives every ${num(n / 2)} ms. Divide the pulse rate by ${strips} for revolutions per second. Adding strips can explain the same pulse train with a slower wheel.`,
        plot(
          [0, 100],
          [0, 1],
          [[path, 'purple']],
          [],
          `Sample indices 0 through 100. Three-sample pulses begin at ${path
            .filter(([i]) => i % n === 0)
            .map((v) => v[0])
            .join(', ')}.`,
        ),
      )
    },
  ),
  alias: figure(
    'Move the sample times between two waves',
    'Over half a second, compare a 2 Hz cosine (solid) with a 6 Hz cosine (dashed). Green dots mark the first wave’s samples. Orange dots appear where the second wave differs. Which rates make every sample coincide?',
    [range('Samples per second', 4, 20, 8, ' Hz', 2)],
    (rate) => {
      const value = (f, t) => Math.cos(2 * Math.PI * f * t)
      const points = (f) => sequence(181, (i) => [i / 360, value(f, i / 360)])
      const samples = (f) => sequence(rate / 2 + 1, (i) => [i / rate, value(f, i / rate)])
      const a = samples(2),
        b = samples(6)
      const matches = a.filter((p, i) => Math.abs(p[1] - b[i][1]) < 1e-9).length
      return result(
        `${matches} of ${a.length} sample pairs agree`,
        matches === a.length
          ? 'Every sample hides the difference between the two curves. A recording at this rate cannot determine which of these two tones was present.'
          : 'A disagreement distinguishes these two candidates. It does not rule out every other possible frequency.',
        plot(
          [0, 0.5],
          [-1, 1],
          [
            [points(2), 'purple'],
            [points(6), 'gold', true],
          ],
          [
            ...a.map((p) => [...p, 'mint']),
            ...b.map((p, i) => (Math.abs(p[1] - a[i][1]) < 1e-9 ? [...p, 'mint'] : [...p, 'gold'])),
          ],
          `Samples at 2 Hz are ${a.map((p) => num(p[1])).join(', ')}. At 6 Hz they are ${b.map((p) => num(p[1])).join(', ')}.`,
        ),
      )
    },
  ),
}
