// n is the stable variation number, from 1 through 4.
export default {
  values: (n) => [
    `Set tickets to ${n + 4}. Double it, sell 3, then refund 1. How many remain?`,
    2 * (n + 4) - 2,
    `After doubling there are ${2 * (n + 4)} tickets. Selling three removes three and the refund returns one.`,
  ],
  branches: (n) => [
    `Every order below 25 credits incurs a fee of 4. Larger orders and orders of exactly 25 pay no fee. What is the total due for an order of ${18 + 3 * n}?`,
    18 + 3 * n + (18 + 3 * n < 25 ? 4 : 0),
    `${18 + 3 * n} ${18 + 3 * n < 25 ? 'is below the cutoff, so add 4.' : 'meets the cutoff, so keep the original total.'}`,
  ],
  loops: (n) => [
    `A loop starts with total = 1. It multiplies total by 2 exactly ${n + 1} times. What does it leave in total?`,
    2 ** (n + 1),
    `Each pass doubles the previous result. Starting at 1 gives 2 raised to the power ${n + 1}.`,
  ],
  functions: (n) => [
    `Define trip(x) = 3x + 1. What is trip(trip(${n}))?`,
    9 * n + 4,
    `The inner call returns ${3 * n + 1}. The outer call multiplies that result by 3 and then adds 1.`,
  ],
  types: (n) => [
    `A form supplies the string “${n + 2}”. JavaScript joins it with the number 5 using +, then converts the result to a number. What number is returned?`,
    (n + 2) * 10 + 5,
    `A string operand makes + concatenate. Joining the digits gives “${n + 2}5” before the numeric conversion.`,
  ],
  debugging: (n) => [
    `A loop should add the even numbers 2 through ${2 * n + 6} inclusive. Its condition stops before the last term. How much is missing?`,
    2 * n + 6,
    `Every earlier term is present. The difference is the excluded last even number, ${2 * n + 6}.`,
  ],
  sets: (n) => [
    `Of 30 students, 18 like logic, 14 like graphics and ${n + 2} like both. How many like neither?`,
    n,
    `Subtract the ${n + 2} shared students once from 18 + 14. The union contains ${30 - n} students. Take that from 30.`,
  ],
  logic: (n) => [
    `Among the integers 1 through ${6 * n}, how many disprove “divisible by 3 implies even”?`,
    n,
    `There are ${2 * n} multiples of 3. Only the odd ones are counterexamples, one per consecutive block of six.`,
  ],
  counting: (n) => [
    `From ${n + 4} students, how many distinct two-person teams can you form when the roles are identical?`,
    ((n + 4) * (n + 3)) / 2,
    `There are ${n + 4} choices followed by ${n + 3}. Divide their product by two because swapping the partners gives the same team.`,
  ],
  graphs: (n) => [
    `A simple undirected graph on ${n + 4} vertices has an edge between every pair. How many edges remain if one vertex and its incident edges are removed?`,
    ((n + 3) * (n + 2)) / 2,
    `The remaining ${n + 3} vertices are still fully connected. Count unordered pairs by multiplying ${n + 3} by ${n + 2} and dividing by two.`,
  ],
  relations: (n) => [
    `Each of ${n + 1} named classes chooses one of three meeting rooms independently. Rooms can be reused. How many assignments exist?`,
    3 ** (n + 1),
    `Each choice has three possibilities, including the last one. Multiply 3 by itself ${n + 1} times.`,
  ],
  induction: (n) => [
    `One hexagon uses six sticks. Each new hexagon shares exactly one complete side with its predecessor. How many sticks form a chain of ${n + 3} hexagons?`,
    6 + 5 * (n + 2),
    `Use six sticks for the first cell. Add five sticks at each of the remaining ${n + 2} steps. This is the inductive step.`,
  ],
  binary: (n) => [
    `What decimal value is represented by the unsigned five-bit word ${(14 + 3 * n).toString(2)}?`,
    14 + 3 * n,
    `Add the weights at positions set to one. Here they are ${[16, 8, 4, 2, 1].filter((v) => v & (14 + 3 * n)).join(' + ')}.`,
  ],
  boolean: (n) => [
    `How many different ${n + 1}-bit input strings make an OR of all the bits equal to one?`,
    2 ** (n + 1) - 1,
    `There are ${2 ** (n + 1)} strings and exactly one all-zero string. Only that string produces zero.`,
  ],
  adder: (n) => [
    `A four-bit adder computes 14 + ${n + 2}. Ignoring the fifth carry bit, what unsigned decimal number remains?`,
    n,
    `The exact sum is ${16 + n}. Removing the carry discards one unit of weight 16.`,
  ],
  registers: (n) => [
    `A four-bit counter begins at ${13 + (n % 3)} and advances ${3 * n + 2} ticks. What unsigned value does the register hold?`,
    (13 + (n % 3) + 3 * n + 2) % 16,
    `Add the ticks to obtain ${13 + (n % 3) + 3 * n + 2}. A four-bit register wraps every 16 counts, so take the remainder after division by 16.`,
  ],
  multiplexers: (n) => [
    `A selector has ${n + 1} independent binary control bits. How many input lines can it uniquely choose between?`,
    2 ** (n + 1),
    `Every additional control bit doubles the number of choices. All patterns of the ${n + 1} bits can name a line.`,
  ],
  'state-circuit': (n) => [
    `A gate starts locked. A coin unlocks it. A push through an unlocked gate opens it once and locks it again. Repeat the pattern coin, push, push exactly ${n + 2} times. How many openings occur?`,
    n + 2,
    `The first push opens the gate. The second finds it locked. Each block therefore adds one opening and restores the starting state.`,
  ],
  arrays: (n) => [
    `An array starts at byte address 256 with 4-byte slots. Which zero-based index starts at address ${256 + 4 * (2 * n + 3)}?`,
    2 * n + 3,
    `The byte offset is ${4 * (2 * n + 3)}. Divide the offset by four bytes per element.`,
  ],
  stacks: (n) => [
    `Push 10, 20, 30, 40, 50 in that order onto an empty stack. Pop ${n} times. What value is now on top?`,
    50 - 10 * n,
    `The most recent items leave first. After ${n} removals, the top is element ${5 - n} of the original push order, counting from 1.`,
  ],
  queues: (n) => [
    `An empty eight-slot circular queue has its next write at index 6. After ${n + 1} successful writes, which zero-based index is next?`,
    (7 + n) % 8,
    `Advance the index once per write and take (6 + ${n + 1}) modulo 8. Index 0 follows index 7.`,
  ],
  trees: (n) => [
    `A perfect binary tree has ${n + 1} full levels, counting the root as level 1. How many leaves are on its last level?`,
    2 ** n,
    `Each level doubles the preceding width. There are ${n} doublings after the root.`,
  ],
  links: (n) => [
    `A linked list has ${n + 6} nodes. Starting on node 3, how many next links lead to the final node? Number the nodes from 1.`,
    n + 3,
    `Each move increases the node number by one. Subtract 3 from ${n + 6}.`,
  ],
  maps: (n) => [
    `Keys 0 through ${n * 5 + 3} inclusive are placed in buckets by key modulo 5. How many distinct keys land in bucket 3?`,
    n + 1,
    `Start at 3 and advance in steps of 5 through ${n * 5 + 3}. The first key counts as well as all ${n} increments.`,
  ],
  growth: (n) => [
    `An outer loop visits ${n + 2} rows. For each row an inner loop visits twice that many columns. How many row-column pairs are visited?`,
    2 * (n + 2) ** 2,
    `The inner loop has ${2 * (n + 2)} iterations per row. Multiply by the ${n + 2} rows.`,
  ],
  bisection: (n) => [
    `How many exact halvings reduce a search interval of ${2 ** (n + 3)} candidates to one candidate?`,
    n + 3,
    `Each halving removes one factor of two. The initial size is 2 raised to the power ${n + 3}.`,
  ],
  sorting: (n) => [
    `In insertion sort, how many existing elements shift to insert ${2 * n + 1} into [2, 4, 6, 8, 10, 12]?`,
    6 - n,
    `Move just the larger elements. The suffix begins at ${2 * n + 2} and ends at 12, with spacing 2.`,
  ],
  bfs: (n) => [
    `A shuttle route forms a chain of stops numbered 0 through 12. An extra two-way link joins 0 to ${n + 3}. How many links are in a shortest route from 0 to 12?`,
    10 - n,
    `Take one shortcut and then travel ${12 - (n + 3)} more links in the chain. No other edge skips a stop.`,
  ],
  recursion: (n) => [
    `A procedure calls itself once with x − 2 while x is positive. Starting at x = ${2 * n + 3}, how many total calls occur, counting the first and the stopping call?`,
    n + 3,
    `After ${n + 1} subtractions, x is 1. One more reaches −1 and stops. Count the original call too.`,
  ],
  merge: (n) => [
    `Two sorted lists have lengths ${n + 2} and ${n + 4}. What is the maximum number of head comparisons when merging them and copying the remainder directly?`,
    2 * n + 5,
    `Each comparison outputs one item. In the worst case the lists both remain nonempty until only one of the ${2 * n + 6} items remains.`,
  ],
  markup: (n) => [
    `A task list has ${n + 4} rows. Each contains one link and one button. Two buttons are disabled. How many of these native controls are in the ordinary Tab order if all links have destinations?`,
    2 * (n + 4) - 2,
    `Count two controls per row and exclude the two disabled buttons. Assume no custom tab order or hidden elements.`,
  ],
  layout: (n) => [
    `A grid has ${n + 2} columns of 120 pixels each and 12-pixel gaps between neighbors. How many pixels wide is the grid without padding?`,
    120 * (n + 2) + 12 * (n + 1),
    `Use ${n + 2} column widths but only ${n + 1} gaps. There is no gap outside the grid.`,
  ],
  events: (n) => [
    `A counter starts at 3. Each click doubles it. After ${n} clicks a reset sets it to 1, then ${n + 1} new clicks arrive. What is the current value?`,
    2 ** (n + 1),
    `Only the clicks following the reset affect the result. Double 1 exactly ${n + 1} times.`,
  ],
  async: (n) => [
    `Two independent requests start at time zero. One takes ${60 + 5 * n} ms and the other takes 90 ms. How many milliseconds does parallel execution save compared with sequential execution?`,
    60 + 5 * n,
    `Sequential duration is ${150 + 5 * n} ms. Both parallel requests finish by 90 ms. Subtract the two durations.`,
  ],
  http: (n) => [
    `A viewer makes ${n + 7} requests. Two receive 404 responses. Every other request succeeds and carries 12 kilobytes of content. How many kilobytes of successful content arrive?`,
    12 * (n + 5),
    `There are ${n + 5} successful requests. Multiply by the 12 kilobytes per successful response.`,
  ],
  forms: (n) => [
    `A form needs ${n + 5} nonempty fields. Three are blank and one additional field fails a range check. How many fields are valid?`,
    n + 1,
    `The missing and out-of-range groups are disjoint. Subtract four invalid fields from ${n + 5}.`,
  ],
}
