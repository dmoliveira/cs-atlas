export default {
  vectors: (n) => [
    `A robot starts at (1, −2), moves by (${n + 1}, 3) twice and then by (−1, 0). What is its final x coordinate?`,
    2 * (n + 1),
    `The starting 1 cancels the final −1. Add the two horizontal displacements of ${n + 1} each.`,
  ],
  dot: (n) => [
    `What is the dot product of (${n}, −2, 1) and (3, 4, −1)?`,
    3 * n - 9,
    `Multiply corresponding components and sum them. The three products are ${3 * n}, −8 and −1.`,
  ],
  matrices: (n) => [
    `A matrix has columns (2, 1) and (−1, 3). What is the second coordinate after applying it to (${n}, 2)?`,
    n + 6,
    `Take ${n} copies of the first column and two copies of the second. Their second coordinates add to ${n} × 1 + 2 × 3.`,
  ],
  composition: (n) => [
    `A point starts at x = 2. Translate right by ${n + 1}, then scale its position by 3 about the origin. What is the resulting x?`,
    3 * (n + 3),
    `After translation the point is at ${n + 3}. Scale the entire translated coordinate by three.`,
  ],
  inverse: (n) => [
    `An editor displays y = 5x − 3. At which x does it display ${5 * (n + 2) - 3}?`,
    n + 2,
    `Undo the subtraction by adding 3. Divide the resulting ${5 * (n + 2)} by the scale factor 5.`,
  ],
  projection: (n) => [
    `Project (${2 * n}, 4) orthogonally onto y = x. What is the y coordinate of the projection?`,
    n + 2,
    `The two projected coordinates equal the average of the original coordinates. Divide ${2 * n + 4} by 2.`,
  ],
  outcomes: (n) => [
    `Two independent dice each have sides 1 through ${n + 3}. How many ordered outcomes have the first die strictly larger than the second?`,
    ((n + 3) * (n + 2)) / 2,
    `Remove the ${n + 3} ties from the ${(n + 3) ** 2} outcomes. Exactly half of the remaining pairs put the larger value first.`,
  ],
  conditional: (n) => [
    `Among 50 morning requests, ${5 * n} fail. Another 30 requests occur in the afternoon. What percentage fail given that the request is from the morning?`,
    10 * n,
    `The condition restricts the denominator to 50. Divide ${5 * n} by 50 and multiply by 100.`,
  ],
  expectation: (n) => [
    `A lookup takes 2 ms on a hit and 12 ms on a miss. Hits occur ${20 * n} percent of the time. What is the mean time in milliseconds?`,
    12 - 2 * n,
    `Every request takes at least 2 ms. The remaining ${100 - 20 * n} percent pay an extra 10 ms each, contributing ${10 - 2 * n} ms on average.`,
  ],
  sampling: (n) => [
    `Independent readings have population standard deviation ${3 * (n + 1)}. What is the standard error of the mean of nine readings?`,
    n + 1,
    `Divide the population standard deviation by the square root of the sample count. Nine readings give a divisor of three.`,
  ],
  variance: (n) => [
    `What is the population variance of the two numbers ${10 - n} and ${10 + n}?`,
    n * n,
    `Both numbers are ${n} units from their mean of 10. Average the squared distances, which are equal.`,
  ],
  bayes: (n) => [
    `A detector flags ${10 * n} of 50 relevant records and ${50 - 10 * n} irrelevant records. What percentage of flagged records are relevant?`,
    20 * n,
    `The total number flagged is 50. Divide the ${10 * n} true positives by all 50 flags and express the fraction as a percentage.`,
  ],
  period: (n) => [
    `A periodic signal completes ${n + 3} cycles in 0.25 seconds. What is its frequency in hertz?`,
    4 * (n + 3),
    `One second holds four such time windows. Multiply the observed count by four.`,
  ],
  alias: (n) => [
    `A cosine at ${20 - n} Hz is sampled at 20 Hz starting at time zero. Both cosines start at their peak. Which frequency between 0 and 10 Hz produces the same samples?`,
    n,
    `Subtract ${20 - n} from the sample rate of 20. At the sample instants, a whole number of cycles and a sign flip of the angle leave cosine unchanged.`,
  ],
  quantize: (n) => [
    `A quantizer splits the interval from 0 up to 256 into equal bins using ${n + 2} bits. How wide is a bin?`,
    256 / 2 ** (n + 2),
    `The code distinguishes ${2 ** (n + 2)} bins. Divide the full span of 256 by that count.`,
  ],
  filter: (n) => [
    `A three-sample moving average currently uses 2, 4 and 6 in time order. A new sample of ${3 * n + 2} arrives. What is the new average?`,
    4 + n,
    `Drop 2 and include the incoming value. Divide the new sum of ${12 + 3 * n} by three.`,
  ],
  convolution: (n) => [
    `A filter computes two times the current sample minus the previous sample. The current value is ${n + 2} and the previous value is 7. What is the output?`,
    2 * (n + 2) - 7,
    `The newest sample contributes ${2 * (n + 2)}. The previous sample contributes −7. Add the two contributions.`,
  ],
  spectra: (n) => [
    `A transform of 128 samples uses a sampling rate of 512 Hz. Which frequency in hertz corresponds to zero-based bin ${n + 1}?`,
    4 * (n + 1),
    `The bin spacing is 512 ÷ 128 = 4 Hz. Multiply that spacing by the bin index ${n + 1}.`,
  ],
  automata: (n) => [
    `A machine flips state on every 1 and stays put on 0. How many state changes occur when the block 101 is repeated ${n + 1} times?`,
    2 * (n + 1),
    `Each block has two ones. Count transitions, even when two changes return to the starting state.`,
  ],
  tokens: (n) => [
    `How many tokens are in a sum of ${n + 3} integer literals separated by individual plus signs? Ignore whitespace and the end marker.`,
    2 * n + 5,
    `There are ${n + 3} literals and ${n + 2} plus signs. Each literal counts once, regardless of digit count.`,
  ],
  parsing: (n) => [
    `Using ordinary precedence, how much larger is (2 + 3) × ${n + 1} than 2 + 3 × ${n + 1}?`,
    2 * n,
    `The first expression gives ${5 * (n + 1)}. The second gives ${2 + 3 * (n + 1)} because only 3 is multiplied. Subtract the second from the first.`,
  ],
  scope: (n) => [
    `A closure captures an unchanged local value x = ${2 * n + 1}. Its body returns x + y. A caller with its own x = 100 invokes it with y = 3. What comes back under lexical scope?`,
    2 * n + 4,
    `Resolve x where the function was defined. Add its captured value ${2 * n + 1} to the argument 3.`,
  ],
  'types-language': (n) => [
    `A function accepts only numbers without conversion. It receives ${n + 2} numbers, ${n} numeric strings and one Boolean in separate calls. How many calls violate that type contract?`,
    n + 1,
    `The numeric strings still have string type. Count those ${n} calls plus the Boolean call.`,
  ],
  bytecode: (n) => [
    `Evaluate PUSH 20, PUSH ${n + 1}, PUSH 3, MUL, SUB on an empty stack. SUB subtracts the top from the item below it. What remains?`,
    20 - 3 * (n + 1),
    `MUL replaces the two most recent operands by ${3 * (n + 1)}. Subtract that from 20, keeping operand order.`,
  ],
  interleave: (n) => [
    `There are ${n + 2} tasks. Each reads 10 before any task writes, then stores its local value plus one. How many increments are lost compared with a serial execution?`,
    n + 1,
    `Every task writes 11. The serial execution would reach ${12 + n}. Subtract 11 to count the missing updates.`,
  ],
  deadlock: (n) => [
    `A cycle contains ${n + 2} blocked workers. Another three workers wait on a worker in that cycle and have no other dependencies. How many workers are blocked in total?`,
    n + 5,
    `Include the three workers that cannot progress even though they are outside the cycle. Add three to the cycle size of ${n + 2}.`,
  ],
  clocks: (n) => [
    `A receiver’s logical clock is 5. It receives a message stamped ${n + 6} and sets its clock to one plus the larger clock. What is the updated value?`,
    n + 7,
    `The incoming timestamp ${n + 6} is larger than 5. Advance one step beyond it for the receive event.`,
  ],
  retries: (n) => [
    `A service processes ${n + 3} distinct jobs. Each arrives exactly three times. If every ID is credited once, how many duplicate deliveries are suppressed?`,
    2 * (n + 3),
    `One delivery per job is useful. Suppress the two remaining copies for each of the ${n + 3} jobs.`,
  ],
  quorum: (n) => [
    `What is the smallest strict majority in a group of ${2 * n + 3} replicas?`,
    n + 2,
    `Half the group is ${(2 * n + 3) / 2}. Round up to the next whole replica. Any two majorities must overlap.`,
  ],
  backpressure: (n) => [
    `An empty buffer holds 80 items. A source sends ${30 + 5 * n} per second while the sink handles 30 per second. Under constant fluid rates, how many items are queued after 3 seconds?`,
    15 * n,
    `The backlog grows by ${5 * n} items per second. Multiply by three. This total stays below the capacity of 80.`,
  ],
  prediction: (n) => [
    `A model predicts minutes as 4 + 2 × distance. For a journey of ${n + 2} units, how much larger is the prediction than a constant baseline of 5 minutes?`,
    2 * n + 3,
    `The line predicts ${8 + 2 * n} minutes. Subtract the baseline of 5 minutes.`,
  ],
  loss: (n) => [
    `For two residuals of −${n} and ${n + 2}, what is the mean absolute error?`,
    n + 1,
    `Take magnitudes before averaging. The two absolute errors sum to ${2 * n + 2}. Divide by two.`,
  ],
  descent: (n) => [
    `One gradient descent step starts at 10 with gradient ${4 * n} and learning rate 0.25. What parameter value follows?`,
    10 - n,
    `The step size is 0.25 times ${4 * n}, or ${n}. Subtract that step because the gradient is positive.`,
  ],
  evaluation: (n) => [
    `A dataset has 12 routes with 5 observations each. Hold out ${n + 1} whole routes and reserve one more for validation. How many observations remain for training?`,
    5 * (10 - n),
    `Keep validation separate from the holdout. The ${10 - n} remaining routes each contribute five training observations.`,
  ],
  classification: (n) => [
    `A classifier identifies ${10 * n} of 50 real delays and raises five other alerts. What is its recall as a percentage?`,
    20 * n,
    `Recall divides correct detections by actual delays. The denominator is 50, independent of the five false alerts.`,
  ],
  regularization: (n) => [
    `The unpenalized loss is 2. One coefficient equals ${n + 1} and its penalty is the square of that coefficient. What is the total objective?`,
    2 + (n + 1) ** 2,
    `The squared penalty is ${(n + 1) ** 2}. Add it to the original loss of 2.`,
  ],
}
