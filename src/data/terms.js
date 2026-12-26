// Fictional, deterministic data. Each challenge bridges the three courses in one term.
export const terms = [
  {
    title: 'Design a campus travel pass',
    brief:
      'A shuttle pass has a daily cap. Build the price rule, reason about connections and choose a register large enough for a receipt.',
    table: ['Day', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    rows: [['Trips', 1, 2, 6, 0, 4, 3, 5]],
    setup:
      'Charge 3 credits per trip with a cap of 12 credits per day. The two-way links are A–B, B–C, A–D, D–C, C–E, D–F and F–E.',
    lab: 'gates',
    checks: [
      [
        'functions',
        'How many credits should this rider pay for the week?',
        'Apply the cap to each day before adding those days.',
        54,
        'The daily charges are 3, 6, 12, 0, 12, 9 and 12. Their sum is 54. Applying one cap to the whole week would undercharge the rider.',
      ],
      [
        'graphs',
        'How many different shortest paths connect A to E if every link takes one hop?',
        'List the neighbors of E. Find all ways to reach each of them from A in two hops.',
        3,
        'A cannot reach either C or F in one hop. The shortest routes are A–B–C–E, A–D–C–E and A–D–F–E. Each uses three links.',
      ],
      [
        'binary',
        'A receipt stores the total for Friday and Saturday together. What is the minimum number of unsigned bits it needs for that value?',
        'Compare the total with the largest value representable using four bits.',
        5,
        'Friday and Saturday cost 12 + 9 = 21. Four bits stop at 15. Five bits reach 31 and can represent 21 as 10101.',
      ],
    ],
    deliver:
      'Write the daily fare function and show a seven-row receipt. Draw the route graph and an adder that keeps its final carry bit. Demonstrate what goes wrong if the register is only four bits wide.',
    extension:
      'The daily cap changes to 15. Which test cases catch a price error, and could a two-day receipt now overflow five bits?',
  },
  {
    title: 'Make a deadline dashboard',
    brief:
      'Help a study group find upcoming work. Reconstruct a browser session, locate the first relevant deadline and decide which tasks belong in an accessible list.',
    table: ['Task', 'Due day', 'Done'],
    rows: [
      ['A', 1, true],
      ['B', 1, true],
      ['C', 3, false],
      ['D', 6, false],
      ['E', 6, true],
      ['F', 8, false],
      ['G', 10, false],
      ['H', 13, false],
    ],
    setup:
      'The table is sorted by due day. Use zero-based array positions. Each visit pushes the old page onto the back stack and clears forward history.',
    lab: 'search',
    checks: [
      [
        'stacks',
        'From Home, visit A, B and C, go back twice, visit D, then try to go forward. How many pages are on the back stack?',
        'Keep the current page separate from both history stacks.',
        2,
        'The two back moves leave A current with Home in the back stack. Visiting D pushes A and clears forward history. Forward does nothing. The back stack contains Home and A.',
      ],
      [
        'bisection',
        'Find the first task due on or after day 6. How many midpoint inspections does a lower-bound search need? Start with [0, 8), round down, and move high to mid on equality.',
        'Inspect the value at index 4 first. A match may have an earlier neighbor.',
        3,
        'Index 4 gives 6, so high becomes 4. Index 2 gives 3, so low becomes 3. Index 3 gives 6, so high becomes 3. Both bounds now meet at D.',
      ],
      [
        'events',
        'Show only unfinished tasks due from day 6 through day 10 inclusive. How many task buttons should the page render?',
        'Filter on both due day and completion before rendering.',
        3,
        'D, F and G pass both tests. E is already done. C and H lie outside the date range. Each visible task needs a keyboard-operable control with its name.',
      ],
    ],
    deliver:
      'Implement the history buttons, deadline lookup and pending-only view. Keep the group’s data after reload. Demonstrate navigation using only the keyboard.',
    extension:
      'Insert a second task due on day 8. Show that restoring a page by stable ID still works after the list order changes.',
  },
  {
    title: 'Trace a tiny sensor computer',
    brief:
      'A field logger stores records, adds the readings and schedules work. Trace a short byte stream from storage to the processor.',
    table: ['Address', 0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    rows: [['Byte', 1, 0, 5, 2, 0, 8, 4, 1, 0, 7]],
    setup:
      'Each record starts with a two-byte little-endian payload length. The following payload bytes are individual unsigned readings. Process the three records in address order.',
    lab: 'endian',
    checks: [
      [
        'instructions',
        'An accumulator starts at zero and adds each payload byte exactly once. What value does it hold at the end?',
        'Skip length headers. The middle record contains two readings.',
        24,
        'The three payloads are [5], [8, 4] and [7]. After each record the accumulator holds 5, 17 and 24. Adding every byte in memory would also count the lengths.',
      ],
      [
        'endian',
        'At what byte address does the third record header start?',
        'Advance the cursor by the header width plus the decoded length, twice.',
        7,
        'The first record occupies addresses 0 to 2. At address 3, bytes 2 and 0 describe two payload bytes at 5 and 6. The third header begins at 7.',
      ],
      [
        'scheduling',
        'Each record becomes a ready job needing one CPU tick per reading. All arrive together. Round robin starts in record order with a one-tick slice. At the end of which tick does the third job finish?',
        'Tick numbering starts at 1. A job with remaining work returns to the back of the queue.',
        3,
        'The timeline is first, second, third, second. The third job finishes at tick 3 even though the second record began earlier.',
      ],
    ],
    deliver:
      'Submit a decoder that prints each header address and payload, an instruction trace and a scheduling timeline. Include a test that removes the final byte and reports a truncated record.',
    extension:
      'Change the first record length to 257 in the same format. Explain why the decoder must reject the resulting stream before trying to read the payload.',
  },
  {
    title: 'Reconcile a lending desk',
    brief:
      'A library app receives loan requests over a variable-delay network. Keep each physical copy consistent even when a message is late or duplicated.',
    table: ['Request', 'Copy', 'Sent (ms)', 'Delay (ms)', 'Start', 'End'],
    rows: [
      ['R1', 'C1', 0, 9, 2, 5],
      ['R2', 'C1', 1, 2, 5, 7],
      ['R2', 'C1', 2, 5, 5, 7],
      ['R3', 'C1', 4, 8, 4, 6],
      ['R4', 'C2', 5, 1, 4, 6],
    ],
    setup:
      'Process messages by arrival time. Apply each unique request ID once. A copy cannot have overlapping bookings. The start is included and the end is excluded.',
    lab: 'interval',
    checks: [
      [
        'delay',
        'At what time in milliseconds does the first copy of request R2 reach the server?',
        'The two R2 messages have different send times and delays.',
        3,
        'The arrivals of R2 are 1 + 2 = 3 and 2 + 5 = 7 ms. The initially sent R1 arrives later, at 9 ms.',
      ],
      [
        'keys',
        'Before conflict checks, how many distinct request rows should remain after deduplication by request ID?',
        'The copy ID and request ID identify different things.',
        4,
        'There are five messages and four request IDs. R2 occurs twice. A unique key on request ID limits it to one stored request while still permitting multiple bookings per copy.',
      ],
      [
        'contracts',
        'After checking both copy and interval, how many bookings are accepted?',
        'A booking for C2 is independent of any booking for C1.',
        3,
        'R2 reserves C1 from 5 to 7. R4 reserves C2. R1 fits immediately before R2 because their endpoints touch. R3 overlaps both C1 bookings and fails.',
      ],
    ],
    deliver:
      'Build an arrival log, a request table and an interval check. Show the final accepted bookings, the duplicate and the rejection reason. Test that replaying every message changes nothing.',
    extension:
      'Swap the delays of R1 and R3. Explain whether processing order should decide priority and propose a different documented policy.',
  },
  {
    title: 'Calibrate a motion sensor',
    brief:
      'A motion logger reports two axes in a rotated coordinate system. Convert the readings, estimate event frequency and check the limits of the sampler.',
    table: ['Sample', 0, 1, 2, 3, 4, 5, 6, 7],
    rows: [
      ['x', 3, 0, -3, 0, 3, 0, -3, 0],
      ['y', 4, 1, 4, 1, 4, 1, 4, 1],
    ],
    setup:
      'Samples are evenly spaced at eight readings per second. The coordinate correction is a 90° counterclockwise rotation. Treat x as a sampled cosine.',
    lab: 'wave',
    checks: [
      [
        'matrices',
        'What is the corrected x coordinate for the first reading?',
        'A 90° counterclockwise turn maps the unit x direction upward and the unit y direction left.',
        -4,
        'Rotation maps (x, y) to (−y, x). Applying it to (3, 4) gives (−4, 3). The length remains five.',
      ],
      [
        'outcomes',
        'Choose one of the eight sample positions uniformly. What percentage have original y equal to 4 and original x positive?',
        'Check both conditions on the same sample index.',
        25,
        'Only positions 0 and 4 meet both conditions. Two of eight equally likely positions give probability 0.25, or 25 percent.',
      ],
      [
        'alias',
        'The original x sequence repeats every four samples. Which cosine frequency above 4 Hz but below 8 Hz produces exactly the same samples at this rate?',
        'The slow cosine completes two cycles each second. Reflect its frequency about half the sample rate.',
        6,
        'At integer sample n the 6 Hz phase is 2πn minus the 2 Hz phase. Cosine is even and repeats every full turn. The samples agree although the continuous waves differ.',
      ],
    ],
    deliver:
      'Plot both coordinate systems and show the sample positions on both candidate waves. Explain which claims are supported by observed data and which require an assumption about the source.',
    extension:
      'Repeat at 13 samples per second for the same two candidate frequencies. Mark the first sample where the readings disagree.',
  },
  {
    title: 'Audit a prediction service',
    brief:
      'A small service evaluates an expression for every journey. A worker retries one job. Reconstruct the intended output before judging prediction error.',
    table: ['Job', 'Distance', 'Stops', 'Observed minutes'],
    rows: [
      ['A', 2, 1, 7],
      ['B', 4, 2, 14],
      ['A', 2, 1, 7],
      ['C', 1, 0, 4],
      ['D', 3, 2, 9],
    ],
    setup:
      'The expression is 2 × distance + stops + 1. Jobs with the same ID are retries of the same journey. All unique journeys are held out from training.',
    lab: 'expression',
    checks: [
      [
        'parsing',
        'What does the expression predict for job B?',
        'Evaluate multiplication before either addition.',
        11,
        'For B, the multiply node gives 2 × 4 = 8. Adding two stops and the final one gives 11.',
      ],
      [
        'retries',
        'If completed identifiers are recorded durably, how many distinct effects should the worker apply?',
        'Compare identifiers before comparing any journey features.',
        4,
        'A appears twice. A, B, C and D should each produce one result. Store the effect together with the completed ID to keep a retry from applying it again.',
      ],
      [
        'evaluation',
        'What is the mean absolute error in minutes after excluding duplicate jobs?',
        'Write the four predictions in order, then take the magnitude of each difference.',
        1.25,
        'Predictions are 6, 11, 3 and 9. Absolute errors are 1, 3, 1 and 0. Dividing their sum by four gives 1.25 minutes.',
      ],
    ],
    deliver:
      'Include a syntax tree, a deduplication trace and one error per unique job. Compare with a fixed ten-minute prediction on identical held-out rows.',
    extension:
      'Let a retry carry a different distance. Document how the service distinguishes a correction from an accidental replay and how it reports the discrepancy.',
  },
  {
    title: 'Budget a greenhouse display',
    brief:
      'A small controller must run a fan and show a 3D model on a limited device. Choose features under a budget, project an indicator and trace control decisions.',
    table: ['Feature', 'Weight', 'Value'],
    rows: [
      ['A', 2, 3],
      ['B', 3, 4],
      ['C', 4, 6],
      ['D', 5, 8],
    ],
    setup:
      'Take at most one of each feature with a total weight limit of 6. The camera uses a focal length of 4. The fan starts off. The temperatures in degrees Celsius are 21, 24, 23, 25, 22, 21, 24.',
    lab: 'pack',
    checks: [
      [
        'knapsack',
        'What is the largest total feature value that fits?',
        'Compare feature D alone with feasible pairs. A triple is too heavy.',
        9,
        'A and C weigh 6 and give 3 + 6 = 9. D alone gives 8, and A with B gives 7. The other pairs exceed the budget.',
      ],
      [
        'perspective',
        'The indicator sits at (3, 2, 6) in camera coordinates. What is its projected x coordinate relative to the image center?',
        'The horizontal screen coordinate is focal length times x divided by depth.',
        2,
        'Use 4 × 3 ÷ 6 = 2. Doubling the depth would halve this distance from the image center.',
      ],
      [
        'hysteresis',
        'Turn the fan on at 24 or above and off at 21 or below. How many state changes occur across the seven readings?',
        'Readings strictly between the thresholds leave the previous state unchanged.',
        3,
        'The fan starts at the second reading, stops at the sixth and starts again at the seventh. It stays on through 23, 25 and 22.',
      ],
    ],
    deliver:
      'Report your selected features and rejected alternatives. Render the indicator, mark fan transitions and show how the same trace behaves with only one threshold.',
    extension:
      'Add an overlay that costs one unit of weight and is worth two. Recompute the optimum and check the new design against the original budget.',
  },
  {
    title: 'Defend a campus transit design',
    brief:
      'Compare two candidate shuttle services and justify one to a campus review group. Combine measured waits, a route model and an explicit acceptance criterion.',
    table: ['Trip', 'Baseline (min)', 'Candidate (min)'],
    rows: [
      ['A', 8, 6],
      ['B', 10, 11],
      ['C', 12, 9],
      ['D', 14, 8],
      ['E', 6, 6],
    ],
    setup:
      'The stop map is a nine-column grid. Travel from (0, 0) to (8, 0). Column 4 is blocked except at row 2. All moves cost one and are horizontal or vertical. A wait of 9 minutes or less meets the service target.',
    lab: 'shuttle',
    checks: [
      [
        'tails',
        'What is the nearest-rank 80th percentile of the candidate waits?',
        'Compute the rank first, then sort the candidate column.',
        9,
        'The sorted waits are 6, 6, 8, 9 and 11. The ceiling of 0.8 × 5 is four. The fourth value is 9.',
      ],
      [
        'heuristics',
        'How many moves does the shortest feasible route require?',
        'Add the unavoidable vertical detour to the horizontal separation.',
        12,
        'Crossing the wall requires two moves down and two back up. Add eight horizontal moves. A twelve-step path exists, so this bound is tight.',
      ],
      [
        'requirements',
        'What percentage of candidate trips meet the nine-minute target?',
        'A wait exactly equal to the target still qualifies.',
        80,
        'A, C, D and E qualify. Four of five is 80 percent. This describes the observed sample. More trips would be needed to assess performance under different conditions.',
      ],
    ],
    deliver:
      'Submit a comparison table, a route diagram, a simulation link and a one-page recommendation. Explain the regression on trip B. Include a failure case and the smallest dataset someone else needs to reproduce it.',
    extension:
      'Raise the target to 90 percent of trips within nine minutes. State exactly what further evidence or redesign would be needed before you could defend the candidate.',
  },
].map((term, index) => ({ ...term, number: index + 1, year: Math.floor(index / 2) + 1 }))
