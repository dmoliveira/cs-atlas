import { quantity, figure, result, range, choice, bars, grid, sequence } from './model.js'

export default {
  keys: figure(
    'Test a proposed booking key',
    'Students 7 and 8 are both Noor. Sessions 21 and 22 share a title. Booking (7, 21) already exists. Which proposed pair would repeat a key?',
    [choice('Student', ['7', '8', '9']), choice('Session', ['21', '22', '23'], 1)],
    (who, when) => {
      const missing = who === 2 || when === 2,
        duplicate = !who && !when
      return result(
        missing
          ? 'Reject · parent missing'
          : duplicate
            ? 'Reject · duplicate pair'
            : 'Accept the new pair',
        missing
          ? 'Only students 7 and 8 and sessions 21 and 22 exist here. Each reference needs its own matching row.'
          : duplicate
            ? 'A second booking with both identifiers unchanged violates the composite primary key.'
            : 'The combination of identifiers is new. A repeated name, title or individual identifier is allowed.',
        grid([
          ['Field', 'Student', 'Session'],
          ['Existing', 7, 21],
          [
            'Proposed',
            [7 + who, who === 2 ? 'pink' : 'mint'],
            [21 + when, when === 2 ? 'pink' : 'mint'],
          ],
        ]),
      )
    },
  ),
  joins: figure(
    'Keep an empty session in the roster',
    'Session 21 has students 7 and 8. Session 22 is empty. Session 23 has student 9. Try the same restriction on student 7 inside ON and later in WHERE.',
    [choice('Join rule', ['Inner', 'Left', 'Left · restrict ON', 'Left · restrict WHERE'], 1)],
    (mode) => {
      const sessions = [[7, 8], [], [9]]
      const roster = sessions.map((ids) => {
        const matches = mode === 2 ? ids.filter((id) => id === 7) : ids
        const joined = matches.length || mode === 0 ? matches : [null]
        return mode === 3 ? joined.filter((id) => id === 7) : joined
      })
      const count = roster.flat().length
      return result(
        `${quantity(count, 'output row')} · ${quantity(roster.filter((ids) => ids.length).length, 'session')}`,
        [
          'The inner join omits session 22 because no student matches it.',
          'The left join gives 22 a row with NULL on the student side.',
          'The ON condition filters possible matches. Both 22 and 23 survive with a NULL student.',
          'The WHERE condition keeps only joined rows with student 7. The other sessions disappear.',
        ][mode],
        grid(
          roster.map((ids, i) => [
            'Session ' + (21 + i),
            ...(ids.length
              ? ids.map((id) => (id === null ? ['NULL', 'gold'] : [id, 'mint']))
              : [['Omitted', 'gray']]),
          ]),
        ),
      )
    },
  ),
  indexes: figure(
    'Slide a range across index pages',
    'A packed leaf holds 100 entries. One cold parent read locates the first leaf. Its neighbors are linked. Find an offset where a range of 230 entries changes from three leaf reads to four.',
    [range('First offset', 0, 99, 80), range('Entries', 10, 300, 230, '', 10)],
    (start, count) => {
      const leaves = Math.ceil((start + count) / 100)
      const used = sequence(
        leaves,
        (i) => Math.min((i + 1) * 100, start + count) - Math.max(100 * i, start),
      )
      return result(
        `${leaves + 1} cold reads`,
        `One parent plus ${leaves} leaf ${leaves === 1 ? 'page' : 'pages'}. The first leaf contributes ${used[0]} matching entries. Only the first page loses space at its beginning.`,
        bars(
          used.map((n, i) => ['Leaf ' + (i + 1), n, i ? 'purple' : 'mint', n + ' of 100']),
          100,
        ),
      )
    },
  ),
  transactions: figure(
    'Roll back a duplicate enrollment',
    'Student 7 already holds one of three seats. After a successful decrement the duplicate insert fails. What if the application saves the remaining counter anyway?',
    [
      choice('On duplicate', ['Roll back both', 'Keep decrement']),
      choice('Next request', ['None', 'Book student 8'], 1),
    ],
    (leak, fresh) => {
      const left = 2 - leak - fresh,
        booked = 1 + fresh
      return result(
        `${left} remaining + ${booked} booked = ${left + booked}`,
        leak
          ? 'The counts are individually nonnegative, yet their sum is below three. A later valid booking cannot restore the lost seat.'
          : 'Rollback restores the count from before the failed attempt. The two committed quantities still add to capacity.',
        grid([
          ['After', 'Free', 'Booked', 'Sum'],
          ['Initial', 2, 1, 3],
          ['Duplicate', 2 - leak, 1, [3 - leak, leak ? 'pink' : 'mint']],
          ['Final', left, booked, [left + booked, leak ? 'pink' : 'mint']],
        ]),
      )
    },
  ),
  normalization: figure(
    'Preserve the address on a receipt',
    'Two current bookings refer to one student. The student changes email after receiving a receipt. Choose a storage design and see which answers survive.',
    [
      choice('Design', ['Separate facts', 'Repeated contact', 'Look up receipt live']),
      choice('Contact', ['Old', 'New'], 1),
    ],
    (mode, change) => {
      const contact = change ? 'New' : 'Old'
      const second = mode === 1 ? 'Old' : contact,
        receipt = mode === 2 ? contact : 'Old'
      return result(
        !change
          ? 'All outputs currently agree'
          : mode === 1
            ? 'One current address is stale'
            : mode === 2
              ? 'The receipt history changed'
              : 'Current and historical facts agree',
        [
          'Both rosters read one current contact row. A stored receipt keeps the destination used when it was sent.',
          'This update changes only the first copy of the contact. A second booking can still expose an old address.',
          'Reconstructing the receipt from today’s student record loses the original destination when contact details change.',
        ][mode],
        grid([
          ['Roster 21', [contact, 'mint']],
          ['Roster 22', [second, second !== contact ? 'pink' : 'mint']],
          ['Receipt', [receipt, receipt === 'Old' ? 'gold' : 'pink']],
        ]),
      )
    },
  ),
  grouping: figure(
    'Count people or count joined rows',
    'Keep the empty session in a left join. Compare COUNT(*) with a count of student IDs at several minimum occupancy levels. Which filter includes a false positive?',
    [
      choice('Count expression', ['Student ID', 'All rows']),
      range('Minimum occupancy', 0, 100, 50, '%', 10),
    ],
    (all, pct) => {
      const cap = [4, 3, 5, 2],
        real = [2, 0, 2, 2]
      const used = real.map((n) => (all ? Math.max(n, 1) : n))
      const keep = cap.map((c, i) => used[i] * 100 >= pct * c)
      const phantom = all && keep[1] && pct > 0
      return result(
        `${keep.filter(Boolean).length} of 4 sessions kept`,
        phantom
          ? 'Session 22 has no bookings. Its NULL-extended row counted as one, making an empty room appear to meet the target.'
          : all
            ? 'The empty session appears to have one booking even when this particular filter gives the same decision.'
            : 'Counting the non-null student ID gives zero for session 22. Equality with the threshold qualifies.',
        grid([
          ['Session', 21, 22, 23, 24],
          ['Capacity', ...cap],
          ['Count', ...used.map((v, i) => [v, v === real[i] ? 'purple' : 'pink'])],
          ['Keep', ...keep.map((v) => (v ? ['Yes', 'mint'] : 'No'))],
        ]),
      )
    },
  ),
  delivery: figure(
    'Check a release under a project path',
    'The public page lives at /atlas/. Scripts are deployed in /atlas/assets/ only. Which build works on a root preview yet goes blank after publication? Assume both builds pass unit tests.',
    [
      choice('Script path', ['/assets/app.js', './assets/app.js']),
      choice('Page location', ['Preview /', 'Live /atlas/'], 1),
    ],
    (relative, live) => {
      const url = new URL(
        relative ? './assets/app.js' : '/assets/app.js',
        'https://example.org' + (live ? '/atlas/' : '/'),
      )
      const ok = url.pathname === (live ? '/atlas' : '') + '/assets/app.js'
      return result(
        ok ? 'Script found' : 'Script missing · hold release',
        'The browser requests ' +
          url.pathname +
          '. ' +
          (!ok
            ? 'The leading slash selects the site root. Restore the last working release and test the next build under the same prefix.'
            : live
              ? 'The relative reference resolves inside the project path. Verify a full task and reload before release.'
              : 'The root preview cannot distinguish these two references. Try the project location.'),
        grid([
          ['Stage', 'Unit', 'Script', 'UI'],
          [
            'Check',
            ['Pass', 'mint'],
            ok ? ['Pass', 'mint'] : ['404', 'pink'],
            ok ? ['Loads', 'mint'] : 'Blank',
          ],
        ]),
      )
    },
  ),
}
