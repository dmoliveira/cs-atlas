// Year 4 workshops include a failure case and an experiment that tests the model's limits.
export default {
  optimization: {
    title: 'When the busiest schedule loses',
    concept:
      'Sort talks by finish time. Let best[j] be the maximum value obtainable from the first j talks and let p[j] be the number of earlier talks ending by the start of talk j. The best schedule either skips j or takes it after an optimal compatible prefix. Compare best[j − 1] with value[j] + best[p[j]]. Use best[0] = 0 so a talk with no predecessor still has a valid alternative.',
    columns: ['Talk', 'Interval', 'Value', 'p[j]', 'Skip', 'Take', 'Best'],
    rows: [
      ['A', '[0, 2)', 4, 0, 0, 4, 4],
      ['B', '[2, 4)', 5, 1, 4, 9, 9],
      ['C', '[0, 5)', 11, 0, 9, 11, 11],
      ['D', '[4, 6)', 4, 2, 11, 13, 13],
      ['E', '[5, 8)', 6, 3, 13, 17, 17],
    ],
    explain:
      'Trace backward from 17. Take E and jump to the prefix ending at C. Taking C reaches the empty prefix. This pair scores 17, while earliest finish selects A, B and D for 13. Counting talks and maximizing value have different optimal solutions.',
    pitfall:
      'Using the latest compatible talk’s own value loses earlier choices. Taking D after B should also allow A. Store the full prefix optimum and a way to reconstruct the chosen set.',
    data: {
      labels: ['A', 'B', 'C', 'D', 'E'],
      talks: [
        [0, 2, 4],
        [2, 4, 5],
        [0, 5, 11],
        [4, 6, 4],
        [5, 8, 6],
      ],
      fields: ['start', 'end', 'value'],
    },
    sample: [
      [
        [
          [0, 2, 4],
          [2, 4, 5],
          [0, 5, 11],
          [4, 6, 4],
          [5, 8, 6],
        ],
      ],
      17,
    ],
    experiment:
      'Enumerate the 32 subsets and discard ones with overlapping times. Compare the maximum with the table. Gradually lower C’s value. Locate a tie, define a stable way to choose a schedule and test that the chosen talks still add up to the recorded value.',
    prompt:
      'What makes the skip and take alternatives exhaustive, and why is looking up a whole compatible prefix sufficient?',
  },
  graphics: {
    title: 'Clip a triangle before perspective division',
    concept:
      'Use camera coordinates with positive z pointing forward. The near plane is z = 1. A vertex with z below 1 is outside the visible half-space. A triangle can straddle that plane, so rejecting it as soon as one vertex falls outside loses a visible region. First intersect the crossing edges with the plane. Only then multiply x and y by the focal length and divide by z.',
    columns: ['Vertex', 'Camera point', 'At or beyond plane', 'Projected, f = 4'],
    rows: [
      ['A', '(−1, 0, 2)', 'Yes', '(−2, 0)'],
      ['B', '(1, 0, 2)', 'Yes', '(2, 0)'],
      ['C', '(0, 1, 0.5)', 'No', 'Clipped'],
    ],
    explain:
      'Going from A toward C, depth falls from 2 to 0.5. The point with depth 1 is two thirds of the way along that edge. Its coordinates are (−1/3, 2/3, 1). The other intersection is (1/3, 2/3, 1). Together with A and B they form a quadrilateral, which you can split into two triangles.',
    pitfall:
      'Clamping each rejected vertex to depth 1 leaves x and y in the wrong places. It keeps a triangle where the actual visible polygon has four corners. Inspect the silhouette as the camera moves.',
    data: {
      vertices: [
        [-1, 0, 2],
        [1, 0, 2],
        [0, 1, 0.5],
      ],
      triangle: [0, 1, 2],
      focalLength: 4,
      nearPlane: 1,
    },
    sample: [
      [
        [
          [-1, 0, 2],
          [1, 0, 2],
          [0, 1, 0.5],
        ],
        4,
      ],
      [[-2, 0], [2, 0], null],
    ],
    experiment:
      'Begin with point projection in the coding exercise. In your renderer move C from depth 2 through the near plane, recording the visible polygon at each depth. Draw an overlapping triangle farther away. Reverse the drawing order and compare the final pixels.',
    prompt:
      'Which coordinates must be interpolated before projection, and which test showed that visibility was independent of drawing order?',
  },
  embedded: {
    title: 'Explain each fan transition',
    concept:
      'Simulate a controller that reads a virtual sensor every ten ticks. A fan that is off starts at 24 degrees or above. A fan that is on stops at 21 degrees or below. Between those limits the previous state determines the output. That memory is the reason hysteresis can prevent repeated switching near a single threshold.',
    columns: ['Tick', 'Reading', 'Fan before', 'Fan after'],
    rows: [
      [0, 23, 'Off', 'Off'],
      [10, 24, 'Off', 'On'],
      [20, 23, 'On', 'On'],
      [30, 24, 'On', 'On'],
      [40, 22, 'On', 'On'],
      [50, 21, 'On', 'Off'],
    ],
    explain:
      'The readings at ticks 0 and 20 are both 23, yet the state differs. The high threshold was reached between those observations. A switch that used only reading ≥ 24 would change four times in this trace. The two-threshold controller changes twice.',
    pitfall:
      'Assigning the fan from the latest reading alone discards the previous state. Another common mistake is using strict comparisons and then discovering that a sensor reporting exactly 21 cannot turn the fan off.',
    data: {
      ticksPerSample: 10,
      low: 21,
      high: 24,
      readings: [23, 24, 23, 24, 22, 21],
      missingAtTicks: [20, 30],
    },
    sample: [
      [[23, 24, 23, 24, 22, 21], 21, 24],
      [false, true, true, true, true, false],
    ],
    experiment:
      'Replay the same trace under both controllers. Remove the samples at ticks 20 and 30, track the age of the most recent valid measurement and display a stale indicator. Keep the simulation separate from physical controls. Decide when the model should enter an unknown state.',
    prompt:
      'How many transitions disappeared, and how long could a delayed measurement hide a change in this model?',
  },
  performance: {
    title: 'Measure a queue at a consistent instant',
    concept:
      'Define the time boundary before recording queue depth. Here requests arrive at the start of a tick. Each worker finishes at most one request during that tick. End-of-tick backlog equals the larger of zero and the previous backlog plus arrivals minus capacity. Check that cumulative arrivals equal cumulative completions plus the remaining backlog at every row.',
    columns: ['Tick', 'Arrive', 'Ready', 'Completed', 'Waiting after'],
    rows: [
      [0, 1, 1, 1, 0],
      [1, 5, 5, 2, 3],
      [2, 0, 3, 2, 1],
      [3, 4, 5, 2, 3],
      [4, 0, 3, 2, 1],
    ],
    explain:
      'Ten jobs arrive, nine complete and one remains. The largest ready count is five and the largest end-of-tick backlog is three. Both describe the same run. Throughput over the five measured ticks is 9/5 jobs per tick. An extra drain tick changes the denominator, so record the measurement interval explicitly.',
    pitfall:
      'Comparing only completed requests favors a run that has left its slowest jobs in the queue. Keep a separate count of unfinished requests or follow the same arrival cohort through completion.',
    data: {
      arrivals: [1, 5, 0, 4, 0],
      workers: 2,
      serviceTicks: 1,
      slowJobIds: [3, 8],
      slowServiceTicks: 4,
    },
    sample: [[[1, 5, 0, 4, 0], 2], 3],
    experiment:
      'Number requests in arrival order starting at 1. Make jobs 3 and 8 take four ticks each. Compare one shared queue to two queues assigned alternately. Keep worker count fixed. Drain all jobs and compare end-of-tick backlog, median latency and maximum latency.',
    prompt:
      'Did the same policy minimize peak queue depth and the wait of the slowest request? Explain any disagreement using job IDs.',
  },
  planning: {
    title: 'One position, two different states',
    concept:
      'A planner needs enough information to decide the next action and recognize a goal. Include a Boolean flag for whether the parcel has been collected. Visiting the same cell with a different flag can unlock a different route. Use row and column starting at zero, four unit-cost directions and automatic collection upon entering the pickup cell.',
    columns: ['Step', 'Position', 'Has parcel', 'Reason'],
    rows: [
      [0, '(0, 0)', 'No', 'Start'],
      [1, '(0, 1)', 'Yes', 'Collect'],
      [2, '(0, 0)', 'Yes', 'Leave dead end'],
      [4, '(2, 0)', 'Yes', 'Reach bottom row'],
      [7, '(2, 3)', 'Yes', 'Deliver'],
    ],
    explain:
      'The coding exercise finds a five-move path to the lower right without a pickup. Requiring the parcel adds a trip into the dead end and back. The seven-move route is optimal because every valid route must take those two moves and still cover the five steps of row and column displacement.',
    pitfall:
      'A visited set keyed by position alone discards the state at step 2. It makes a reachable problem look impossible. Keep both components in the key for the visited set, costs and predecessor map.',
    data: {
      grid: ['..#.', '.#..', '....'],
      start: [0, 0],
      pickup: [0, 1],
      destination: [2, 3],
      costPerMove: 1,
    },
    sample: [[['..#.', '.#..', '....']], 5],
    experiment:
      'Use breadth-first search as a reference. For A star, add the Manhattan distance to pickup and the distance from pickup to delivery before collection. Afterward use only the distance to delivery. Block the pickup cell on a second map and compare both planners again.',
    prompt:
      'Why is the distance estimate a lower bound for these movement rules? Which rule change could invalidate that argument?',
  },
  capstone: {
    title: 'Compare the same riders under both policies',
    concept:
      'Write down a decision rule before viewing the results. In this small pilot, require a mean saving of at least one minute and no individual increase above two minutes. Match each rider by ID across runs with identical arrivals, capacities and demand. Subtract candidate wait from baseline wait. Positive savings favor the candidate. Keep individual results so a mean cannot hide every loss.',
    columns: ['Rider', 'Baseline', 'Candidate', 'Minutes saved'],
    rows: [
      ['A', 8, 6, 2],
      ['B', 14, 9, 5],
      ['C', 12, 13, -1],
      ['D', 6, 6, 0],
      ['E', 10, 8, 2],
    ],
    explain:
      'The savings sum to eight minutes, an average of 1.6. Three riders improve, one is unchanged and C waits one minute longer. This run passes both pilot criteria. It cannot establish that a policy will pass on unseen days. Keep a separate demanding scenario for that check.',
    pitfall:
      'Sorting the wait arrays independently preserves each mean but destroys the pairs. The number of riders who waited longer may change. Join by rider ID and reject missing or duplicate IDs before computing differences.',
    data: {
      riders: ['A', 'B', 'C', 'D', 'E'],
      baseline: [8, 14, 12, 6, 10],
      candidate: [6, 9, 13, 6, 8],
      links: [
        ['Gate', 'Quad', 4],
        ['Quad', 'Hall', 3],
        ['Gate', 'Hall', 9],
      ],
      capacity: 3,
      arrivals: [0, 1, 1, 3, 5],
      holdoutArrivals: [0, 0, 0, 0, 1],
    },
    sample: [
      [
        [8, 14, 12, 6, 10],
        [6, 9, 13, 6, 8],
      ],
      [1.6, 1],
    ],
    experiment:
      'Use the pilot observations to verify your reporting code. Separately build a simulation using the map, capacity and arrival times. Specify stops, route choices and departure times. Freeze both policies, run the burst of held-out arrivals and give a classmate the inputs needed to reproduce one figure.',
    prompt:
      'Does your recommendation survive the held-out scenario, and which specific observation would cause you to change it?',
  },
}
