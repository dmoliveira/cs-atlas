export default {
  instructions: (n) => [
    `A processor executes sequential 4-byte instructions starting at byte 100. What is the address of instruction number ${n + 3}, counting the first as 1?`,
    100 + 4 * (n + 2),
    `There are ${n + 2} four-byte gaps between the first instruction and the requested one. Add their sizes to 100.`,
  ],
  signed: (n) => [
    `Interpret the five-bit word ${(24 + n).toString(2)} as a two’s complement integer. What is its signed value?`,
    24 + n - 32,
    `The top bit is set. Subtract the five-bit modulus 32 from the unsigned value ${24 + n}.`,
  ],
  'cache-lines': (n) => [
    `Read every byte from address 0 through ${8 * n + 2} inclusive. The cache starts empty and has 8-byte lines with no prefetching. How many different lines are touched?`,
    n + 1,
    `The first byte uses line 0. The last byte is on line ${n}, found by dividing its address by 8 and rounding down. Count both endpoints.`,
  ],
  pipelines: (n) => [
    `An ideal five-stage pipeline completes one instruction per cycle after filling. It starts empty. How many cycles do ${n + 4} instructions take with exactly two additional stall cycles?`,
    n + 10,
    `One result takes five cycles. The other ${n + 3} each take one more cycle. Add the two stalls.`,
  ],
  'branches-cpu': (n) => [
    `A 4-byte branch instruction is at byte 80. The target is ${n + 1} instruction lengths before the following instruction. Which byte address is the target?`,
    84 - 4 * (n + 1),
    `The following address is 84. Subtract ${n + 1} times the 4-byte instruction length.`,
  ],
  cycles: (n) => [
    `A 1 GHz processor executes ${n + 2} million instructions at two cycles per instruction. How many milliseconds are needed?`,
    2 * (n + 2),
    `At 1 GHz, one million cycles take one millisecond. The program uses ${2 * (n + 2)} million cycles.`,
  ],
  bytes: (n) => [
    `A UTF-8 label contains ${n + 2} ASCII letters and two symbols that each require three bytes. How many bytes does the label use without a terminator?`,
    n + 8,
    `The ASCII part takes ${n + 2} bytes. Two three-byte symbols add six more.`,
  ],
  endian: (n) => [
    `The bytes [${n}, 10] encode an unsigned 16-bit big-endian integer. What decimal value is stored?`,
    n * 256 + 10,
    `The first byte has weight 256 in big-endian order. Multiply ${n} by 256 and add 10.`,
  ],
  lifetime: (n) => [
    `There are ${n + 5} strong references to a shared buffer. Three are released and one new strong reference is made. How many remain?`,
    n + 3,
    `Removing three references and adding one reduces the initial count by two. The buffer is still reachable.`,
  ],
  streams: (n) => [
    `A streaming parser holds 3 bytes of an unfinished 8-byte record. Exactly ${n * 8 + 1} new bytes arrive. How many complete records can it now consume?`,
    n,
    `There are ${n * 8 + 4} bytes available. Take whole groups of eight. Four bytes remain buffered.`,
  ],
  alignment: (n) => [
    `A one-byte tag precedes a field that must begin on a ${2 ** n}-byte boundary. The tag is at offset 0. How many padding bytes go between them?`,
    2 ** n - 1,
    `The field can first start at offset ${2 ** n}. Offset 0 is the tag, leaving ${2 ** n - 1} unused bytes.`,
  ],
  ownership: (n) => [
    `A service opens two handles for each of ${n + 5} requests. Four requests close both handles. Each other request closes just one. How many handles remain open?`,
    n + 1,
    `Each of the ${n + 1} partially cleaned requests leaves one handle. The other requests leave none.`,
  ],
  scheduling: (n) => [
    `Three jobs A, B and C arrive together in that order and each needs exactly ${n + 1} ticks. Round robin gives one tick per turn without overhead. When does A finish, starting at time 0?`,
    3 * n + 1,
    `After ${n} full rounds the clock reads ${3 * n}. A takes the next tick to finish, before the others in that round.`,
  ],
  virtual: (n) => [
    `With 64-byte pages, which zero-based virtual page contains byte address ${64 * (n + 2) + 17}?`,
    n + 2,
    `Divide the address by 64 and keep the whole part. The remainder 17 is the in-page offset.`,
  ],
  replacement: (n) => [
    `A cache holds only two pages and evicts the least recently used. Starting empty, repeat A, B, C exactly ${n + 1} times. How many misses occur?`,
    3 * (n + 1),
    `Two distinct other pages intervene before any repeated page. Every request misses, so multiply the number of rounds by three.`,
  ],
  storage: (n) => [
    `A file has ${512 * (n + 1) + 10 * n} bytes. Blocks hold 512 bytes. How many bytes of the last allocated block go unused?`,
    512 - 10 * n,
    `After ${n + 1} full blocks, the file uses ${10 * n} bytes of another. Subtract those from 512.`,
  ],
  processes: (n) => [
    `One process begins with two private pages. Each of ${n + 1} child processes also uses two private pages. They all share a single additional page. How many physical pages are in use?`,
    2 * (n + 2) + 1,
    `There are ${n + 2} processes including the parent. Multiply by two private pages and add the shared page only once.`,
  ],
  'io-wait': (n) => [
    `Job A runs for 2 ms, waits 6 ms for input and needs 1 more ms of CPU time. Job B runs for ${n + 1} ms during that wait. How many milliseconds is the processor idle?`,
    5 - n,
    `The wait lasts 6 ms and B uses ${n + 1} of those. A keeps the processor busy outside the wait.`,
  ],
  delay: (n) => [
    `A link transmits 1,000 bytes per millisecond. A message has ${1000 * (n + 1)} bytes and propagation takes 3 ms. When does its last byte arrive in milliseconds? Ignore other delays.`,
    n + 4,
    `Divide size by rate for ${n + 1} ms of transmission. Add the 3 ms of propagation.`,
  ],
  paths: (n) => [
    `A two-link route takes ${n + 2} ms and 5 ms on its links. Another route costs 14 ms. How many milliseconds does the quicker route save?`,
    7 - n,
    `The first path costs ${n + 7} ms. Subtract that from 14 ms.`,
  ],
  sequence: (n) => [
    `A byte stream starts at byte 0. A receiver has every byte through ${10 * n + 2} inclusive, then a gap of two bytes and a later chunk. What next byte number does it request?`,
    10 * n + 3,
    `The first missing byte follows the last contiguous byte. Later bytes cannot fill this gap.`,
  ],
  windows: (n) => [
    `To sustain 40,000 bytes per second over a ${25 * n} ms round trip, how many bytes must be allowed in flight? Ignore loss and other limits.`,
    1000 * n,
    `Convert milliseconds to seconds and multiply by 40,000. Each 25 ms of round trip requires another 1,000 bytes.`,
  ],
  framing: (n) => [
    `A message has ${500 * n + 1} payload bytes. Each packet carries at most 500 payload bytes plus a 16-byte header. How many header bytes are sent in total?`,
    16 * (n + 1),
    `Use ${n} full packets plus one final packet for the single remaining byte. Every packet has a header.`,
  ],
  'queues-network': (n) => [
    `One link takes 2 ms per packet. If ${n + 2} packets arrive together at an idle link, what is the sum of their waits before transmission in milliseconds?`,
    (n + 1) * (n + 2),
    `Waits start at 0 and rise by 2 to ${2 * (n + 1)}. Multiply their mean of ${n + 1} by the ${n + 2} packets.`,
  ],
  keys: (n) => [
    `A library stores ${n + 2} book titles and three physical copies per title. How many distinct copy identifiers are necessary?`,
    3 * (n + 2),
    `Copies of one title can be borrowed separately. Multiply titles by three identifiers each.`,
  ],
  joins: (n) => [
    `A table contains ${n + 3} readers. Two have no loans. Each remaining reader has three loans. How many rows are in a left join from readers to loans?`,
    2 + 3 * (n + 1),
    `The two readers without loans each contribute one unmatched row. The other ${n + 1} contribute three each.`,
  ],
  indexes: (n) => [
    `An index leaf holds up to 20 entries. How many leaves are needed for ${20 * n + 3} entries if they are packed as tightly as possible?`,
    n + 1,
    `Fill ${n} complete leaves. The last three entries still need a leaf of their own.`,
  ],
  transactions: (n) => [
    `An account starts with 50 credits. A debit of ${n + 3} commits. A separate debit of 9 is rolled back. What is the final balance?`,
    47 - n,
    `Only the committed debit remains. Subtract ${n + 3} from 50 and discard the rolled-back change.`,
  ],
  normalization: (n) => [
    `A course title appears in ${n + 3} registration rows for each of four courses. Storing each title once in a course table removes how many duplicate title fields?`,
    4 * (n + 2),
    `Each course needs one title instead of ${n + 3}. Multiply the ${n + 2} removed copies per course by four.`,
  ],
  grouping: (n) => [
    `Seven groups have counts 1, 2, 3, 4, 5, 6 and 7. How many survive HAVING COUNT(*) > ${n + 1}?`,
    6 - n,
    `Use the strict comparison. Keep counts ${n + 2} through 7 inclusive.`,
  ],
  contracts: (n) => [
    `A queue of capacity 10 already holds ${n + 4} entries. Seven more arrive without any removals. How many are rejected?`,
    n + 1,
    `There are ${6 - n} slots left. Subtract those accepted arrivals from seven.`,
  ],
  tests: (n) => [
    `For each of ${n + 2} independent inputs, check just below, exactly at and just above its lower bound while the other inputs are fixed. How many one-input-at-a-time runs are planned?`,
    3 * (n + 2),
    `Three checks per input give 3 × ${n + 2} runs. No combinations of simultaneous changes are included.`,
  ],
  cohesion: (n) => [
    `An application implements ${n + 3} export formats for four destinations. A shared intermediate representation needs one adapter per format and one per destination. How many adapters does this use?`,
    n + 7,
    `Count ${n + 3} input adapters and four destination adapters. They only have to agree on the intermediate representation.`,
  ],
  delivery: (n) => [
    `A build takes ${n + 1} minutes. Two independent checks then take 8 and 5 minutes in parallel. Publishing waits for both and takes 2 minutes. What is the earliest finish in minutes?`,
    n + 11,
    `Add the build time to the longer check and the publishing time. The five-minute check fits inside the eight-minute one.`,
  ],
  invariants: (n) => [
    `A test generator enumerates all lists of exactly ${n + 1} Boolean values. How many distinct inputs does it test?`,
    2 ** (n + 1),
    `Every position independently has two choices. Multiply two by itself ${n + 1} times.`,
  ],
  dependencies: (n) => [
    `Each of ${n + 2} screens depends on one shared service. Only that service calls a calendar library. Excluding the library, how many components depend on it directly or indirectly?`,
    n + 3,
    `Count one direct dependency and the ${n + 2} screens that rely on it through the service.`,
  ],
}
