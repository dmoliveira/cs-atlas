export default {
  greedy: (n) => [
    `A room is available from time 0 to ${2 * n + 5}. Back-to-back talks each last 2 time units. All integer start times are possible. How many complete talks can fit at most?`,
    n + 2,
    `Taking the earliest finish repeatedly fits one talk per pair of time units. One final unused unit is too short for another talk.`,
  ],
  dynamic: (n) => [
    `A staircase allows steps of size one or two. With one way to stay at the bottom, how many ordered ways lead to step ${n + 3}?`,
    [0, 5, 8, 13, 21][n],
    `Split on the final move. The two earlier counts are ${[0, 2, 3, 5, 8][n]} and ${[0, 3, 5, 8, 13][n]}. Add them because the final moves are distinct.`,
  ],
  shortest: (n) => [
    `The current best route to D costs 20. A settled neighbor has distance ${n + 3} and its edge to D costs 5. By how much does relaxation lower the estimate?`,
    12 - n,
    `The alternative route costs ${n + 8}. Subtract it from 20 to find the improvement.`,
  ],
  amortized: (n) => [
    `An array starts empty with capacity 1 and doubles whenever full. How many old elements are copied in total by the time it holds ${2 ** (n + 1)} elements?`,
    2 ** (n + 1) - 1,
    `Add the sizes that filled up before growth, from 1 through ${2 ** n} in powers of two. Their sum is one less than the final capacity.`,
  ],
  knapsack: (n) => [
    `A bag holds 5 kg. The three one-use items have (weight, value) pairs (5, 6), (3, ${n + 3}) and (2, 4). What is the maximum value?`,
    n + 7,
    `The two smaller items weigh exactly five and yield ${n + 3} + 4. They beat the single item worth six, and no other pair fits.`,
  ],
  dag: (n) => [
    `A build takes 2 minutes. Then three tasks take 3, ${n + 4} and 4 minutes in parallel. A final step waits for all three and takes 1 minute. What is the shortest possible total in minutes?`,
    n + 7,
    `The longest middle task takes ${n + 4} minutes. Add the shared beginning and ending times to that critical path.`,
  ],
  spaces: (n) => [
    `A vertex at local x = −2 sits on an object translated by ${n + 5} along x. The camera is at x = 4 with aligned axes. What is view-space x?`,
    n - 1,
    `After translation the world coordinate is ${n + 3}. Subtract the camera position 4 to express it relative to the camera.`,
  ],
  perspective: (n) => [
    `A camera projects horizontal displacement as focal length times x divided by depth. For focal length 120 pixels, x = ${n + 1} and depth 6, how many pixels from center is the point?`,
    20 * (n + 1),
    `Divide 120 by the depth 6 to obtain 20 pixels per unit of horizontal displacement. Multiply by ${n + 1}.`,
  ],
  raster: (n) => [
    `A rasterizer starts a pixel at depth 1. It accepts only strictly smaller depths. The incoming depths are ${Array.from({ length: n + 1 }, (_, i) => (0.9 - i * 0.1).toFixed(1)).join(', ')}, then 0.95. How many writes pass?`,
    n + 1,
    `The first ${n + 1} values decrease strictly. The last value 0.95 is farther away than the depth already stored.`,
  ],
  lighting: (n) => [
    `A diffuse surface has full intensity 100. The light and normal are unit vectors with dot product ${(n / 5).toFixed(1)}. Under the clamped cosine rule, what intensity results?`,
    20 * n,
    `The dot product is positive, so no clamping is needed. Multiply 100 by ${(n / 5).toFixed(1)}.`,
  ],
  barycentric: (n) => [
    `A triangle has scalar values ${4 * n}, 8 and 12. At a point with weights 0.5, 0.25 and 0.25, what is the linearly interpolated value?`,
    2 * n + 5,
    `The weighted contributions are ${2 * n}, 2 and 3. Add all three to obtain the interpolated value.`,
  ],
  clipping: (n) => [
    `An edge goes from (0, 0, 1) to (12, 0, 7). What is the x coordinate where it crosses depth ${n + 1}?`,
    2 * n,
    `Across a depth change of six, x changes by twelve. Move ${n} depth units from the start at two horizontal units per depth unit.`,
  ],
  timers: (n) => [
    `A simulated clock advances 5,000 ticks per second. How many ticks pass in ${n + 2} milliseconds?`,
    5 * (n + 2),
    `Each millisecond contains five ticks. Multiply by ${n + 2} milliseconds.`,
  ],
  debounce: (n) => [
    `A switch must read high on three consecutive samples. The stream starts with ${n + 1} low samples followed by four high samples. At what one-based sample index is high accepted?`,
    n + 4,
    `Skip the ${n + 1} initial low samples and count three more readings. A fourth high is unnecessary.`,
  ],
  duty: (n) => [
    `A controller stays high for ${n + 1} ticks and low for ${9 - n} ticks per cycle. What percentage of the time is it high?`,
    10 * (n + 1),
    `The complete period is ten ticks. Divide the ${n + 1} high ticks by ten and multiply by 100.`,
  ],
  hysteresis: (n) => [
    `A fan starts off, turns on at 24 or above and off at 21 or below. Repeat the readings 25, 23, 20 exactly ${n + 1} times. How many state changes occur?`,
    2 * (n + 1),
    `Each group switches on at 25, holds at 23 and switches off at 20. That makes two transitions per group.`,
  ],
  interrupts: (n) => [
    `An event must be recorded within 50 microseconds. Dispatch takes ${n * 5} microseconds and entry takes 6. How many microseconds remain to record the event?`,
    44 - 5 * n,
    `Subtract both overheads from 50. They total ${5 * n + 6} microseconds before useful recording starts.`,
  ],
  calibration: (n) => [
    `A linear sensor maps 100 counts to 10 degrees and 300 counts to 30 degrees. How many degrees correspond to ${100 + 40 * n} counts?`,
    10 + 4 * n,
    `The slope is 20 ÷ 200 = 0.1 degree per count. Start at ten degrees and add the contribution of ${40 * n} additional counts.`,
  ],
  throughput: (n) => [
    `A stable queue holds ${n + 2} jobs on average and completes ten per second. What is the mean time in the system in milliseconds?`,
    100 * (n + 2),
    `Divide the mean population by ten jobs per second, then multiply by 1,000 to convert the elapsed seconds to milliseconds.`,
  ],
  tails: (n) => [
    `There are ${20 * n} durations in ascending order. What is the one-based nearest rank for the 95th percentile?`,
    19 * n,
    `Take the ceiling of 0.95 × ${20 * n}. The product is already an integer.`,
  ],
  speedup: (n) => [
    `A computation spends 12 seconds in a fixed step and ${12 * (n + 1)} seconds in parallel work. With an unlimited number of workers and no overhead, what speedup does it approach?`,
    n + 2,
    `Divide the original ${12 * (n + 2)} seconds by the irreducible 12 seconds. Only the parallel part can approach zero.`,
  ],
  capacity: (n) => [
    `After a burst leaves ${25 * n} queued requests, arrivals continue at 25 per second and capacity is 50 per second. How many seconds does the backlog take to drain at constant rates?`,
    n,
    `New requests consume half the capacity. Divide ${25 * n} waiting requests by 25 spare completions per second.`,
  ],
  warmup: (n) => [
    `An initial run takes ${20 * n + 20} ms. Three more runs take 20 ms each. How many milliseconds higher is the four-run mean than the steady 20 ms time?`,
    5 * n,
    `The first run adds ${20 * n} ms of extra startup time. Dividing that extra time among four runs gives the increase in the mean.`,
  ],
  batching: (n) => [
    `A batch has a 24 ms setup cost plus 2 ms per item. For a full batch of ${[0, 2, 3, 4, 6][n]} items, what is the average cost in milliseconds per item?`,
    24 / [0, 2, 3, 4, 6][n] + 2,
    `Share 24 ms across the batch to get ${24 / [0, 2, 3, 4, 6][n]} ms each. Add the 2 ms of work per item.`,
  ],
  state: (n) => [
    `A robot can occupy ${n + 4} cells and face four directions. It may carry a parcel or be empty. How many state descriptions are possible before reachability checks?`,
    8 * (n + 4),
    `Multiply the cell count by four orientations and two parcel states. Each cell has eight descriptions.`,
  ],
  heuristics: (n) => [
    `A star has spent 4 moves to reach (1, 2). The goal is (${n + 2}, 7). With unit horizontal and vertical moves, what is g + h using Manhattan distance?`,
    n + 10,
    `The horizontal gap is ${n + 1} and the vertical gap is 5. Add both to the four moves already spent.`,
  ],
  minimax: (n) => [
    `A maximizing root has two minimizing children. The first has leaves [${n + 2}, 9] and the second has leaves [2, 8]. What is the root value?`,
    n + 2,
    `The children take their smaller leaves, ${n + 2} and 2. The root chooses the larger of these guaranteed values.`,
  ],
  returns: (n) => [
    `The immediate reward is 2, the next reward is ${n * 4} and the last reward is 8. What is the discounted return at discount 0.5?`,
    4 + 2 * n,
    `Multiply the rewards by 1, 0.5 and 0.25 respectively. Add 2, ${2 * n} and 2.`,
  ],
  uncertainty: (n) => [
    `A trip takes 10 minutes with probability ${20 * n} percent and 20 minutes otherwise. What is the expected duration in minutes?`,
    20 - 2 * n,
    `Start with the slower time of 20 minutes. The faster outcome saves 10 minutes on ${20 * n} percent of trips, an expected saving of ${2 * n}.`,
  ],
  bellman: (n) => [
    `At discount 0.5, action A pays 3 then reaches value ${2 * n + 4}. Action B pays 1 then reaches value 6. What is the larger one-step value?`,
    n + 5,
    `A is worth 3 plus ${n + 2} and B is worth 1 plus 3. Choose the larger total.`,
  ],
  requirements: (n) => [
    `A test requires at least 95 percent of ${20 * n} requests to finish within 200 ms. At most how many may exceed that time?`,
    n,
    `Five percent may exceed the limit. Here 5 percent of ${20 * n} gives an exact whole number.`,
  ],
  model: (n) => [
    `A shuttle waits 30 seconds at each of ${2 * n + 2} stops and drives for 12 minutes. What is the total duration in minutes?`,
    13 + n,
    `Each pair of stops contributes one minute of dwell time. Add ${n + 1} minutes to the twelve minutes of driving.`,
  ],
  experiments: (n) => [
    `The same three riders wait 10, 12 and 14 minutes under a baseline. Under a new policy they wait ${10 - n}, ${11 - n} and ${15 - n} minutes. What is the mean saving in minutes?`,
    n,
    `Subtract the new times from the matched old times. The savings are ${n}, ${n + 1} and ${n - 1}. Average those three values.`,
  ],
  communication: (n) => [
    `A reproducibility manifest runs four methods on three maps using ${n + 1} seeds for each method and map. How many runs must it list?`,
    12 * (n + 1),
    `There are 4 × 3 method-map pairs. Multiply by the ${n + 1} seeds applied to each pair.`,
  ],
  tradeoffs: (n) => [
    `Five designs use 16, 32, 48, 64 and 80 MB. How many stay at or below an inclusive budget of ${16 * n} MB?`,
    n,
    `Keep each design whose memory is no larger than ${16 * n} MB. Include the one exactly on the boundary.`,
  ],
  'user-study': (n) => [
    `Of twenty attempted tasks, ${n + 10} succeed without help and three require a hint. What percentage of all attempts succeed without help?`,
    5 * (n + 10),
    `Divide the ${n + 10} unassisted completions by all twenty attempts. Each success contributes five percentage points.`,
  ],
}
