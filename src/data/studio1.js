// Year 1 workshops. The data object is the input file a learner downloads.
export default {
  programming: {
    title: 'Where should the daily cap go?',
    concept:
      'Separate the price for one day from the sum for a week. A useful first function accepts a nonnegative whole number and returns a price. A second function can then visit each day without knowing how pricing works. Decide how an invalid count will travel through the second function. Returning a zero for bad input would make a broken sensor look like a quiet day.',
    columns: ['Day', 'Trips', 'Raw fare', 'Charged', 'Running total'],
    rows: [
      ['Mon', 2, 6, 6, 6],
      ['Tue', 5, 15, 12, 18],
      ['Wed', 0, 0, 0, 18],
      ['Thu', 4, 12, 12, 30],
    ],
    explain:
      'The four-day slice contains eleven trips, worth 33 credits before discounts. Tuesday loses three credits to the daily cap. Thursday lands exactly on the cap. The running total is a sum of already capped prices, which is why it can exceed 12.',
    pitfall:
      'Capping only after summing the week charges 12 for both [4, 0] and [4, 4]. The second rider should pay twice the first rider’s fare. Use that pair as a regression test.',
    data: {
      dayNames: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      trips: [2, 5, 0, 4, 1, 6, 3],
      price: 3,
      cap: 12,
      weekendPrice: 2,
    },
    sample: [[5], 12],
    experiment:
      'Run the seven days at a constant rate, then apply the weekend price only on Saturday and Sunday. Keep the cap fixed. Confirm the Saturday total before and after the price change, then try a Saturday with only two trips.',
    prompt: 'Which days changed the weekly total, and which eligible day was already at the cap?',
  },
  discrete: {
    title: 'Can two stops share a route?',
    concept:
      'A direct link needs no transfer. For a trip with one transfer, the middle stop must be a neighbor of both endpoints. Write each undirected edge into both neighbor sets. For distinct endpoints, accept a direct link or a nonempty intersection. This turns the question about paths into a small set calculation you can audit by hand.',
    columns: ['Pair', 'Direct', 'Common stops', 'Within two links'],
    rows: [
      ['A → B', 'Yes', 'None', 'Yes'],
      ['A → C', 'No', 'B, D', 'Yes'],
      ['A → E', 'No', 'None', 'No'],
      ['B → D', 'No', 'A, C', 'Yes'],
    ],
    explain:
      'A connects to B and D. E connects to C and F. These sets have no member in common, so a ride from A to E needs at least three links. A–B–C–E supplies a path of length three and establishes the minimum.',
    pitfall:
      'Reversing the endpoints of a listed pair must leave the result unchanged. A one-way adjacency list can accidentally pass every test that starts at the first letter of a written edge.',
    data: {
      stops: ['A', 'B', 'C', 'D', 'E', 'F'],
      links: [
        ['A', 'B'],
        ['B', 'C'],
        ['A', 'D'],
        ['D', 'C'],
        ['C', 'E'],
        ['D', 'F'],
        ['F', 'E'],
      ],
    },
    sample: [
      [
        [
          ['A', 'B'],
          ['B', 'C'],
          ['A', 'D'],
          ['D', 'C'],
          ['C', 'E'],
          ['D', 'F'],
          ['F', 'E'],
        ],
        'A',
        'E',
      ],
      false,
    ],
    experiment:
      'Build a six-by-six reachability table and fill only the 15 entries above its diagonal. Remove D–F, then add it back. Try one new link at a time until every pair is reachable in two links, or show why a second one is needed.',
    prompt:
      'Which missing connection did your proposed link fix, and what proves that fewer additions would fail?',
  },
  'logic-design': {
    title: 'Follow a carry through four columns',
    concept:
      'Read one bit position at a time, starting on the right. A column receives two input bits and a carry from the previous column. If their integer sum is t, emit t modulo 2 and pass the integer part of t divided by 2 to the next column. Write the final carry into a fifth light. The invariant is that the bits already emitted plus the pending carry account for all low-order contributions so far.',
    columns: ['Bit', 'A', 'B', 'Carry in', 'Out bit', 'Carry out'],
    rows: [
      [0, 1, 1, 0, 0, 1],
      [1, 1, 0, 1, 0, 1],
      [2, 1, 0, 1, 0, 1],
      [3, 0, 0, 1, 1, 0],
    ],
    explain:
      'Read the output column from the bottom up. Seven plus one becomes 1000 in binary. The carry traveled through three positions, but there is no fifth light. As four-bit signed numbers the inputs represent +7 and +1, while 1000 represents −8. That change of sign signals signed overflow.',
    pitfall:
      'A fifth light measures unsigned carry. Adding 1111 and 0001 lights it, even though the signed sum of −1 and +1 is exactly zero and fits.',
    data: {
      width: 4,
      pairs: [
        [7, 1],
        [15, 1],
        [5, 10],
        [8, 8],
        [0, 0],
      ],
      carryIn: 0,
    },
    sample: [
      [1, 0, 1],
      [0, 1],
    ],
    experiment:
      'Connect the four columns, then enumerate both inputs from 0 through 15. Compare the five-bit output to integer addition for all pairs. Separately interpret each four-bit result as signed and count overflows using the signs of the operands.',
    prompt: 'Which pair made the distinction between unsigned carry and signed overflow clearest?',
  },
  structures: {
    title: 'When does a visit erase the future?',
    concept:
      'Give each page one home in the model. The current page lives outside both stacks. Back moves the current page onto the forward stack and pops the most recent past page. Forward does the reverse. Only a fresh visit discards the forward stack. Use the right edge of a list as the top so each push and pop changes just that end.',
    columns: ['Action', 'Back stack', 'Current', 'Forward stack'],
    rows: [
      ['Visit A', 'home', 'A', '—'],
      ['Visit B', 'home, A', 'B', '—'],
      ['Back', 'home', 'A', 'B'],
      ['Visit C', 'home, A', 'C', '—'],
      ['Forward', 'home, A', 'C', '—'],
    ],
    explain:
      'The state immediately before visiting C contains a valid forward destination. Visiting C commits to a new path through A. The last Forward is a no-op. The current page and both stacks must remain exactly as they were.',
    pitfall:
      'Implementing Back by calling the public visit function clears the very forward history needed to undo it. Keep a separate transition for moves that revisit an existing page.',
    data: {
      initial: 'home',
      actions: ['A', 'B', 'back', 'C', 'forward'],
      capacity: 3,
      queued: ['docs', 'notes', 'map'],
    },
    sample: [[['A', 'B', 'back', 'C', 'forward']], 'C'],
    experiment:
      'Limit the back stack to three entries. Add four visits and record the oldest reachable page. Compare the entries moved by shifting an array with the entries overwritten by a circular buffer. Then queue three new visits and serve them in arrival order.',
    prompt: 'What operation destroys history, and what state should survive an unsuccessful move?',
  },
  algorithms: {
    title: 'Search for the first matching key',
    concept:
      'Use a half-open interval [lo, hi). Everything before lo is smaller than the target and everything at or after hi is at least the target. Choose the midpoint rounded down. When its key is too small, move lo past it. Otherwise move hi to the midpoint. An equal key can still have an equal neighbor on its left, so keep searching for the boundary.',
    columns: ['lo', 'hi', 'mid', 'Key', 'Next interval'],
    rows: [
      [0, 8, 4, 6, '[0, 4)'],
      [0, 4, 2, 4, '[0, 2)'],
      [0, 2, 1, 4, '[0, 1)'],
      [0, 1, 0, 1, '[1, 1)'],
    ],
    explain:
      'Searching for 4 ends at position 1. A final bounds and equality check distinguishes a match from an insertion point. Count the four midpoint inspections and the final verification separately so another implementation can reproduce the numbers.',
    pitfall:
      'Returning on the first equality happens to work when every key is unique. The trace first sees a 4 at position 2. Reporting 2 would violate the first-match requirement.',
    data: {
      values: [1, 4, 4, 4, 6, 8, 10, 12],
      targets: [4, 1, 12, 3, 15],
      sizes: [8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096],
    },
    sample: [[[1, 4, 4, 4, 6, 8, 10, 12], 4], 1],
    experiment:
      'Run linear and binary search on the same sorted inputs. Mix a first key, a last key, a duplicate and a missing key. Add sorting cost for a separate unsorted scenario. Divide that cost by the average saving per lookup when the saving is positive.',
    prompt:
      'How did your target distribution change the number of queries needed to recover sorting cost?',
  },
  web: {
    title: 'Preserve identity while filtering tasks',
    concept:
      'A filtered list is a view of the data. Store a stable ID, title and completion flag for every task. Derive the visible rows from the current filter. A completion button should carry the stored ID so it always changes the intended record, even after filtering or reordering. Recompute the visible list after applying the change.',
    columns: ['ID', 'Title', 'Done', 'Matches “lab”', 'Visible'],
    rows: [
      [7, 'Read notes', 'No', 'No', 'No'],
      [12, 'Lab prep', 'Yes', 'Yes', 'No'],
      [21, 'Lab prep', 'No', 'Yes', 'Yes'],
      [35, 'Draw lab', 'No', 'Yes', 'Yes'],
    ],
    explain:
      'The query “ LaB ” becomes “lab” after trimming and lowercasing. Only IDs 21 and 35 survive both tests. If the user completes the first visible row, update ID 21. Reload the stored array, repeat the filter and check that only ID 35 appears.',
    pitfall:
      'An array position can change when you filter. The first visible row points to the third stored record. Titles can repeat, so they also make unreliable identifiers.',
    data: {
      tasks: [
        { id: 7, title: 'Read notes', done: false },
        { id: 12, title: 'Lab prep', done: true },
        { id: 21, title: 'Lab prep', done: false },
        { id: 35, title: 'Draw lab', done: false },
      ],
      query: ' LaB ',
    },
    sample: [
      [
        [
          { title: 'Read notes', done: false },
          { title: 'Lab prep', done: true },
          { title: 'Lab prep', done: false },
          { title: 'Draw lab', done: false },
        ],
        ' LaB ',
      ],
      ['Lab prep', 'Draw lab'],
    ],
    experiment:
      'Add a task literally named <study>. Render the title as text. Complete a task with only the keyboard, clear the filter and reload. Finally, import an invalid list and compare the stored value before and after the failure.',
    prompt: 'When a completed task disappears from a filtered list, where does the keyboard focus go?',
  },
}
