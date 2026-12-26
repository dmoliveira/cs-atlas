// Year 3 workshops pair a worked model with a change students can measure.
export default {
  linear: {
    title: 'Shear a shape without changing its area',
    concept:
      'An editable matrix describes the images of the two unit basis vectors. Read the first column to see where one step along x goes and the second for a step along y. A point with coordinates x and y becomes a weighted sum of those columns. This makes a matrix editor easier to debug than a collection of unrelated point formulas.',
    columns: ['Input', 'x + 2y', 'y', 'Image'],
    rows: [
      ['A (1, 1)', 3, 1, '(3, 1)'],
      ['B (4, 1)', 6, 1, '(6, 1)'],
      ['C (1, 3)', 7, 3, '(7, 3)'],
    ],
    explain:
      'The shear moves a point horizontally by twice its height. AB retains length 3 and C remains 2 units above it, so both triangles have area 3. The determinant is 1 × 1 − 2 × 0 = 1. Try a reflection next. The area magnitude stays fixed while its sign changes because the vertex order reverses.',
    pitfall:
      'A symmetric test matrix can hide a transpose. For this shear the unit vector (0, 1) becomes (2, 1). An editor using matrix rows as basis vectors will leave it unchanged.',
    data: {
      triangle: [
        [1, 1],
        [4, 1],
        [1, 3],
      ],
      shear: [
        [1, 2],
        [0, 1],
      ],
      rotate: [
        [0, -1],
        [1, 0],
      ],
      flatten: [
        [1, 0],
        [0, 0],
      ],
    },
    sample: [
      [
        [
          [1, 2],
          [0, 1],
        ],
        [
          [1, 1],
          [4, 1],
          [1, 3],
        ],
      ],
      [
        [3, 1],
        [6, 1],
        [7, 3],
      ],
    ],
    experiment:
      'Draw the original axes in gray. Apply the shear before a quarter turn, then reverse the order. Track the two basis arrows and point C. Finish by flattening the triangle. Try recovering its original height from the transformed coordinates alone.',
    prompt: 'Why can two transformations with the same determinant send C to different positions?',
  },
  probability: {
    title: 'Who experienced the wait?',
    concept:
      'Assign each customer both an arrival time and a service duration before comparing policies. Reuse those exact jobs in each run. For first come, first served, the next start is the larger of the arrival time and the previous finish. A waiting time is start minus arrival. Keep the ID when sorting results so the longest wait can be traced to a person in the simulation.',
    columns: ['Job', 'Arrives', 'Service', 'Starts', 'Wait'],
    rows: [
      ['A', 0, 5, 0, 0],
      ['B', 0, 2, 5, 5],
      ['C', 1, 1, 7, 6],
      ['D', 2, 2, 8, 6],
    ],
    explain:
      'A goes first by the tie rule. The mean wait is 17 ÷ 4 = 4.25. Sorting the waits gives 0, 5, 6, 6. The nearest-rank 75th percentile is the third number, 6. For an even sample, specify whether your median averages the two central observations or uses a rank convention.',
    pitfall:
      'Drawing a new service time as each policy starts a job may quietly give different durations to the same customer. Even a shared seed does not fix that if the service order changes. Draw once and attach durations to IDs.',
    data: {
      jobs: [
        ['A', 0, 5],
        ['B', 0, 2],
        ['C', 1, 1],
        ['D', 2, 2],
      ],
      fields: ['ID', 'arrival', 'service'],
      runSeeds: [17, 73, 107, 209, 401],
    },
    sample: [[[0, 5, 6, 6], 75], 6],
    experiment:
      'Compare arrival order with shortest available job first, keeping a running job on the server until it finishes. Break ties by ID. Generate larger matched runs with each seed. Plot the change in mean and the largest individual increase in waiting time for each run.',
    prompt:
      'Did a lower average come with a longer wait for a particular customer? Identify the first choice that caused it.',
  },
  signals: {
    title: 'Find the delay hidden in an average',
    concept:
      'A moving average replaces each complete window with its arithmetic mean. In a live display the newest sample marks the earliest time you can output that average. In a centered display the same value is drawn at the window midpoint. Agree on the time convention before comparing peaks. Here one tick is a tenth of a second and a three-sample window spans two ticks.',
    columns: ['Window indices', 'Samples', 'Average', 'Live time', 'Center time'],
    rows: [
      ['0–2', '0, 0, 3', 1, '0.2 s', '0.1 s'],
      ['1–3', '0, 3, 0', 1, '0.3 s', '0.2 s'],
      ['2–4', '3, 0, 0', 1, '0.4 s', '0.3 s'],
    ],
    explain:
      'The short impulse at 0.2 seconds appears in three windows. Its height falls from 3 to 1 and the center of the live output moves to 0.3 seconds. Drawing the same outputs at the window centers removes the plotted offset, although a live system would still wait for the last sample.',
    pitfall:
      'Plotting the first output at time zero labels the window before all its inputs exist. Adding zeros at both ends changes how many outputs you compute and can create artificial dips at the boundaries.',
    data: {
      sampleRateHz: 10,
      samples: [0, 0, 3, 0, 0],
      window: 3,
      frequenciesHz: [1, 2, 8],
      seconds: 3,
    },
    sample: [
      [[0, 0, 3, 0, 0], 3],
      [1, 1, 1],
    ],
    experiment:
      'Generate a cosine at each listed frequency. Plot its samples and the live moving average. Compare 2 Hz and 8 Hz at ten samples per second, then change the rate to 11. Inspect whether smoothing alone can separate records that start with identical samples.',
    prompt:
      'What part of the delay comes from collecting a complete window, and what part comes from the way you label time?',
  },
  languages: {
    title: 'Parse once, evaluate the tree',
    concept:
      'Split the work into three contracts. A scanner emits numbers and punctuation with source offsets. A parser builds a tree using a grammar. An evaluator combines the child values at each operator. Let an expression contain a sequence of terms joined by addition. Each term contains factors joined by multiplication. A factor is a number or a parenthesized expression.',
    columns: ['Source', 'First subtree', 'Root', 'Value'],
    rows: [
      ['3 + 4 * 5', '4 * 5 = 20', '3 + 20', 23],
      ['(3 + 4) * 5', '3 + 4 = 7', '7 * 5', 35],
      ['3 * (4 + 5)', '4 + 5 = 9', '3 * 9', 27],
    ],
    explain:
      'The multiplication rule consumes the 4 and 5 before the outer addition finishes. Parentheses can change that structure without changing the evaluator. Once you have a tree, the root tells you the final operation. Recursively evaluate both children and combine the two answers.',
    pitfall:
      'A parser that accepts the first valid prefix may return 3 for “3 4”. After parsing the expression, demand the end of the token stream and report the zero-based offset of any unexpected token.',
    data: {
      sources: ['3 + 4 * 5', '(3 + 4) * 5', '3 * (4 + 5)'],
      invalid: ['3 4', '(2 + 1', '4 ? 2'],
      tree: ['+', 3, ['*', 4, 5]],
    },
    sample: [[['+', 3, ['*', 4, 5]]], 23],
    experiment:
      'Draw the trees, then feed hand-built trees directly into the evaluator. Test the scanner and parser separately on the malformed strings. Finally print every valid tree with full parentheses, parse the printed text and compare the tree shapes.',
    prompt:
      'Which stage can first identify each malformed input, and where should its error marker appear?',
  },
  distributed: {
    title: 'Replay a job after an interrupted acknowledgement',
    concept:
      'Separate delivery from the effect a job is supposed to produce. A worker may apply a credit and stop before confirming receipt. If a second worker receives the same job, it needs a durable way to recognize an effect that already happened. In this simulation, commit the balance change and the completed job ID as one indivisible operation.',
    columns: ['Event', 'Recorded IDs', 'Balance', 'Queue action'],
    rows: [
      ['W1 applies J1', 'J1', 7, 'No receipt yet'],
      ['W1 stops', 'J1', 7, 'Retry J1'],
      ['W2 sees J1', 'J1', 7, 'Acknowledge'],
      ['W2 applies J2', 'J1, J2', 11, 'Acknowledge'],
    ],
    explain:
      'Two copies of J1 arrive, but its seven credits are applied once. The second worker checks the durable set and acknowledges the replay. A second job with a distinct ID adds another four. The queue can deliver more than once while the observable balance changes once per ID.',
    pitfall:
      'If the balance changes before the ID is recorded, stopping between those steps creates a duplicate on retry. Recording the ID first creates the opposite failure. A retry can skip an effect that never happened.',
    data: {
      deliveries: [
        ['J1', 7],
        ['J1', 7],
        ['J2', 4],
      ],
      workers: ['W1', 'W2'],
      pauseAfter: ['claim', 'apply', 'record', 'acknowledge'],
    },
    sample: [
      [
        [
          ['J1', 7],
          ['J1', 7],
          ['J2', 4],
        ],
      ],
      11,
    ],
    experiment:
      'Build a deterministic simulator with separate apply and record operations. Stop the worker after every possible step in separate runs. Restart with the same delivery log. Repeat with a single commit operation and compare the final balance and pending jobs.',
    prompt:
      'Which failure can a set of IDs alone prevent, and where does the simulated atomic commit become necessary?',
  },
  ml: {
    title: 'Make the baseline earn its place',
    concept:
      'Choose training and evaluation routes before estimating the line. A constant predictor that always returns the training mean is a useful comparison. Use the same held-out journeys for both models. Keep the signed residual, observed time minus prediction, so a systematic underestimate remains visible after computing the mean absolute error.',
    columns: ['Distance', 'Observed', 'Line', 'Residual', 'Baseline error'],
    rows: [
      [2, 8, 7, 1, 1],
      [3, 8, 9, -1, 1],
      [4, 14, 11, 3, 7],
    ],
    explain:
      'The training journeys lie on time = 2 × distance + 3. Their mean time is 7. For the three evaluation journeys the line has absolute errors 1, 1 and 3, giving a mean of 5/3. The constant predictor averages 3. The line wins on this sample but misses the busiest route by three minutes.',
    pitfall:
      'A random row split can put two journeys along the same route on opposite sides of the split. That makes it hard to say what will happen on a new route. Split by route ID and fit all preprocessing on training data only.',
    data: {
      fields: ['route', 'distance', 'stops', 'minutes'],
      train: [
        ['A', 1, 1, 5],
        ['B', 2, 2, 7],
        ['C', 3, 2, 9],
      ],
      evaluation: [
        ['D', 2, 2, 8],
        ['E', 3, 1, 8],
        ['F', 4, 6, 14],
      ],
    },
    sample: [
      [
        [
          [2, 8],
          [3, 8],
          [4, 14],
        ],
        2,
        3,
      ],
      5 / 3,
    ],
    experiment:
      'Plot residual against stop count. Design a larger synthetic dataset with routes that vary independently in distance and stops. Hold out new validation and test routes before fitting. Use validation to choose the feature set, then report the test comparison once.',
    prompt:
      'Which route contributes most to the error, and what new observation would help test your explanation?',
  },
}
