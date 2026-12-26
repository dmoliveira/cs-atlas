import { figure, result, range, choice, grid, network, overlap, num, sequence } from './model.js'

export default {
  sets: figure(
    'Order badges for two clubs',
    'Robotics has 17 members and programming has 14. Move one person into the overlap while keeping both club sizes fixed. What happens to the badge order?',
    [range('Members in both clubs', 0, 14, 4)],
    (n) =>
      result(
        `${31 - n} distinct people`,
        `${17 - n} in A only + ${n} in both + ${14 - n} in B only. ${n === 0 ? 'With no shared members, the two sizes add directly.' : n === 14 ? 'Every member of B is already in A.' : 'The two lists count each shared member twice. Subtract one copy.'}`,
        overlap(17 - n, n, 14 - n),
      ),
  ),
  logic: figure(
    'Test a rule and its converse',
    'Every course with a lab must list a room. Find one course that breaks this promise and another that breaks only the converse.',
    [choice('Has a lab', ['No', 'Yes'], 1), choice('Room listed', ['No', 'Yes'])],
    (lab, room) => {
      const keep = !lab || room,
        converse = !room || lab
      const status = (ok) => [ok ? 'True' : 'False', ok ? 'mint' : 'pink']
      return result(
        keep ? 'The lab rule holds' : 'The lab rule fails',
        !keep
          ? 'The lab exists and its required room is missing. This one case disproves the rule.'
          : !converse
            ? 'This seminar has a room without a lab. A listed room alone cannot establish that a course has a lab.'
            : lab
              ? 'Both facts are true. This row is consistent with both directions.'
              : 'Neither premise holds. This row violates neither implication.',
        grid([
          ['Lab → room', status(keep)],
          ['Room → lab', status(converse)],
          ['No room → no lab', status(!lab || room)],
        ]),
      )
    },
  ),
  counting: figure(
    'Build the space of two-character tags',
    'Choose each character from A, B and 7. Rows fix the first character. Predict how many possibilities disappear when you prohibit repetition.',
    [
      choice('Repeats', ['Allowed', 'Forbidden']),
      choice('Letter rule', ['Any tag', 'At least one letter'], 1),
    ],
    (distinct, letter) => {
      const chars = ['A', 'B', '7']
      let valid = 0
      const rows = chars.map((a) => [
        a + ' first',
        ...chars.map((b) => {
          const ok = (!distinct || a !== b) && (!letter || a + b !== '77')
          if (ok) valid++
          return [a + b + (ok ? '' : ' ×'), ok ? 'mint' : 'pink']
        }),
      ])
      return result(
        `${valid} tags out of 9`,
        distinct
          ? 'Each first symbol leaves two choices. Removing repeats already excludes 77, so requiring a letter changes nothing.'
          : letter
            ? '77 is the only tag without a letter. Excluding it removes one outcome.'
            : 'Each of the three possible starts has three possible endings. AB and BA occupy different cells.',
        grid(rows),
      )
    },
  ),
  graphs: figure(
    'Open a corridor at a time',
    'Connect P–Q, R–S, Q–R, P–S and S–T in order. Predict which opening adds two to the total degree without merging any groups.',
    [range('Open corridors', 0, 5, 3)],
    (n) => {
      const names = 'PQRST'
      const coords = [
        [41, 42],
        [178, 42],
        [178, 148],
        [41, 148],
        [319, 148],
      ]
      const edges = [
        [0, 1],
        [2, 3],
        [1, 2],
        [0, 3],
        [2, 4],
      ].slice(0, n)
      const degree = coords.map((_, i) => edges.filter((e) => e.includes(i)).length)
      let groups = coords.map((_, i) => i)
      for (const [a, b] of edges) groups = groups.map((g) => (g === groups[b] ? groups[a] : g))
      const count = new Set(groups).size
      return result(
        `${count} connected ${count === 1 ? 'group' : 'groups'} · degree sum ${2 * n}`,
        'Degrees in P to T order are ' +
          degree.join(', ') +
          '. ' +
          (n === 4
            ? 'P and S were already connected through Q and R. The new corridor closes a cycle.'
            : n === 5
              ? 'T has joined the other four rooms.'
              : n
                ? 'Each new edge so far joins two separate groups.'
                : 'An isolated room is still a component.'),
        network(
          coords.map(([x, y], i) => [names[i], x, y, degree[i] ? 'purple' : 'gray']),
          edges.map(([a, b], i) => [a, b, i === n - 1 ? 'mint' : 'gray']),
          false,
        ),
      )
    },
  ),
  relations: figure(
    'Repair the room assignment',
    'A uses 101 and B uses 102. Assign rooms to C so that each group gets one room and each room identifies exactly one group.',
    [choice('Assignment for C', ['No room', '101', '102', '103', '101 and 103'], 1)],
    (n) => {
      const links = [[], [3], [4], [5], [3, 5]][n]
      return result(
        n === 3
          ? 'Bijective assignment'
          : links.length !== 1
            ? 'Not a function'
            : 'Function with a shared room',
        [
          'C has no output. All inputs must receive one.',
          '101 has two groups and 103 has none. A reverse lookup of 101 is ambiguous.',
          'B and C share 102. Room 103 is unused.',
          'Each input and output has exactly one partner. Reverse every arrow to recover the groups.',
          'All three rooms appear, but assigning C two outputs violates the function rule.',
        ][n],
        network(
          [
            ['A', 66, 32],
            ['B', 66, 95],
            ['C', 66, 158, 'mint'],
            ['101', 292, 32],
            ['102', 292, 95],
            ['103', 292, 158, n >= 3 ? 'mint' : 'gray'],
          ],
          [[0, 3, 'purple'], [1, 4, 'purple'], ...links.map((i) => [2, i, 'mint'])],
        ),
      )
    },
  ),
  binary: figure(
    'Set the five lamps',
    'Move from 15 to 16. Count the lamps that change. Which single weight replaces the previous four?',
    [range('Room number', 0, 31, 19)],
    (n) => {
      const weights = [16, 8, 4, 2, 1]
      const bits = weights.map((w) => (n & w ? 1 : 0))
      const on = weights.filter((w) => n & w)
      return result(
        bits.join('') + ' in binary',
        (on.length ? on.join(' + ') : 'No lamps lit') +
          ' = ' +
          n +
          '. ' +
          (n === 16
            ? 'The four smaller weights sum to only 15. All five bits change in this increment.'
            : 'The leftmost lamp contributes sixteen times as much as the rightmost lamp.'),
        grid([
          ['Weight', ...weights],
          ['Bit', ...bits.map((b) => [b, b ? 'purple' : 'gray'])],
          ['Value', ...weights.map((w) => [n & w, n & w ? 'mint' : 'gray'])],
        ]),
      )
    },
  ),
  'state-circuit': figure(
    'Sample a held button',
    'Read seven clock edges, starting in Released. Stretch the first press until it touches the final high at edge seven. Can the circuit tell the presses apart?',
    [range('First high run', 1, 5, 3, ' ticks')],
    (n) => {
      const samples = sequence(7, (i) => Number((i >= 1 && i <= n) || i === 6))
      const prior = [0, ...samples.slice(0, -1)]
      const events = samples.map((v, i) => (v && !prior[i] ? 1 : 0))
      const mark = (arr, tone) => arr.map((v) => [v, v ? tone : 'gray'])
      return result(
        `${events.reduce((a, b) => a + b)} rising ${n === 5 ? 'edge' : 'edges'}`,
        n === 5
          ? 'No zero was sampled between the two presses. The old state is Held at edge seven.'
          : 'An intervening low returns the circuit to Released, so edge seven scores again.',
        grid([
          ['Edge', 1, 2, 3, 4, 5, 6, 7],
          ['Input', ...mark(samples, 'purple')],
          ['Old bit', ...mark(prior, 'gold')],
          ['Point', ...mark(events, 'mint')],
        ]),
      )
    },
  ),
  markup: figure(
    'Select a parent in the document tree',
    'The main area contains a heading and a two-item list. Select an element. Count just its children, then include all descendants. Text nodes are omitted.',
    [choice('Selected element', ['main', 'ol', 'First li', 'First link'])],
    (n) => {
      const focus = [0, 2, 3, 5][n]
      const nodes = [
        ['main', 30, 54],
        ['h1', 117, 29],
        ['ol', 117, 126],
        ['li', 208, 52],
        ['li', 208, 143],
        ['a', 317, 25],
        ['p', 317, 72],
        ['a', 317, 119],
        ['p', 317, 166],
      ]
      const edges = [
        [0, 1],
        [0, 2],
        [2, 3],
        [2, 4],
        [3, 5],
        [3, 6],
        [4, 7],
        [4, 8],
      ]
      const direct = edges.filter(([from]) => from === focus).map((e) => e[1])
      const seen = new Set([focus])
      for (const [from, to] of edges) if (seen.has(from)) seen.add(to)
      return result(
        `${direct.length} direct children · ${seen.size - 1} descendants`,
        [
          'The heading and the list sit one level below main. Six more elements lie inside the list.',
          'Only the two list items are direct children. Each adds a link and a paragraph.',
          'The first list item contains one link and one paragraph.',
          'The link contains words but no nested elements.',
        ][n],
        network(
          nodes.map(([name, x, y], i) => [
            name,
            x,
            y,
            i === focus ? 'gold' : direct.includes(i) ? 'mint' : seen.has(i) ? 'purple' : 'gray',
          ]),
          edges.map(([a, b]) => [a, b, seen.has(a) ? 'mint' : 'gray']),
        ),
      )
    },
  ),
  layout: figure(
    'Find the next grid breakpoint',
    'The dashboard has 24 px padding on each side. The optional panel takes 240 px including its gap. Can you fit three 220 px cards with two 16 px gaps?',
    [range('Outer width', 520, 1200, 960, ' px'), choice('Side panel', ['Closed', 'Open'], 1)],
    (w, panel) => {
      const available = w - 48 - panel * 240
      const count = Math.max(1, Math.floor((available + 16) / 236))
      const width = num((available - (count - 1) * 16) / count, 1)
      const threshold = (count + 1) * 236 - 16
      return result(
        `${count} ${count === 1 ? 'column' : 'columns'} at ${width} px`,
        `The grid has ${available} px. The next column needs ${threshold} px in the grid, or ${threshold - available} more. The boxes below show how six cards wrap.`,
        grid(
          sequence(Math.ceil(6 / count), (i) => [
            'Row ' + (i + 1),
            ...sequence(count, (j) => (i * count + j < 6 ? ['#' + (i * count + j + 1), 'purple'] : '–')),
          ]),
        ),
      )
    },
  ),
  http: figure(
    'Check a timetable response in order',
    'The client accepts a 200 status, JSON media type and a list of names. Which failures can occur even after a successful status?',
    [
      choice(
        'Response',
        ['200 · two names', '200 · empty list', '404 · HTML', '200 · HTML', '200 · object', 'No reply'],
        3,
      ),
    ],
    (n) => {
      const pass = [4, 4, 1, 2, 3, 0][n]
      return result(
        [
          'Show two bookings',
          'Show an empty schedule',
          'Resource missing',
          'Unexpected format',
          'Expected a list',
          'Connection failed',
        ][n],
        [
          'The status, representation and response shape all match the contract.',
          'A valid empty list is evidence that there are no bookings for this day.',
          'Stop at the status before interpreting the HTML as a list.',
          'A welcome page can have a successful status. Its media type still rules it out.',
          'A parsed object is valid JSON, but the schedule requires an array of strings.',
          'There is no status or body to inspect. Avoid presenting an empty timetable.',
        ][n],
        grid([
          ['Checks', 'Reply', '200', 'JSON', 'List'],
          [
            'Result',
            ...sequence(4, (i) => (i < pass ? ['Pass', 'mint'] : i === pass ? ['Fail', 'pink'] : '–')),
          ],
        ]),
      )
    },
  ),
}
