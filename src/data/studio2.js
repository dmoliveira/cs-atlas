// Year 2 workshops. Use discrete events and small inputs that can be traced on paper.
export default {
  architecture: {
    title: 'Separate an address from its contents',
    concept:
      'A program counter names the next instruction. The accumulator holds the current arithmetic result. Fetch an instruction, check its operands, advance the counter and apply the operation. Use separate instruction and data arrays for this model. A memory operand of 12 means “look in cell 12”. The smaller coding exercise uses immediate operands, so translate each read into its value when you compare the two machines.',
    columns: ['PC before', 'Instruction', 'Read', 'Accumulator after', 'PC after'],
    rows: [
      [0, 'LOAD 12', 4, 4, 1],
      [1, 'ADD 13', 7, 11, 2],
      [2, 'ADD 14', 2, 13, 3],
      [3, 'STORE 15', '—', 13, 4],
      [4, 'HALT', '—', 13, 5],
    ],
    explain:
      'Memory starts with 4, 7 and 2 in cells 12 to 14. The first three instructions read data. The fourth writes 13 into cell 15. HALT ends the run after the instruction fetch. Counting data accesses separately gives three reads and one write. The next instruction would be at index 5, but it is never fetched.',
    pitfall:
      'Adding the operand 13 itself makes the second accumulator value 17. Set a breakpoint at that instruction. Print the address beside the contents so this mistake is visible before the final result.',
    data: {
      memory: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 7, 2, 0],
      program: [['LOAD', 12], ['ADD', 13], ['ADD', 14], ['STORE', 15], ['HALT']],
    },
    sample: [[[['LOAD', 4], ['ADD', 7], ['ADD', 2], ['HALT']]], 13],
    experiment:
      'Run the trace once, then replace a valid address by 16. Confirm that the machine stops before touching data memory or changing the accumulator. For the extension, compare keeping a partial sum in the accumulator with storing and reloading it after each addition.',
    prompt: 'Which events did you count as memory traffic, and how did they change between programs?',
  },
  systems: {
    title: 'Make the cursor a promise',
    concept:
      'Let the cursor mark the first unconsumed byte. Start each record by checking that two header bytes remain. Read the low byte plus 256 times the high byte. Verify that the stated payload fits before committing a new cursor. The header counts bytes, so multibyte text can use more space than its number of characters suggests.',
    columns: ['Offset', 'Length bytes', 'Length', 'Payload bytes', 'Next offset'],
    rows: [
      [0, '2, 0', 2, '79, 75', 4],
      [4, '0, 0', 0, 'Empty', 6],
      [6, '3, 0', 3, '226, 156, 147', 11],
    ],
    explain:
      'The first record is “OK”. The second is valid empty text. Even though the payload has length zero, the cursor advances by two. The last three bytes encode a single check mark in UTF-8. Its length is 3. The coding exercise checks exactly one record, so feed it the final five bytes to isolate that case.',
    pitfall:
      'Decoding each incoming chunk into text can split a multibyte character. Buffer the complete payload or keep a streaming decoder alive across chunk boundaries. A partial header also needs to survive the next read.',
    data: {
      bytes: [2, 0, 79, 75, 0, 0, 3, 0, 226, 156, 147],
      chunkSizes: [1, 2, 2, 4, 2],
      encoding: 'UTF-8',
    },
    sample: [[[3, 0, 226, 156, 147]], [226, 156, 147]],
    experiment:
      'Decode the complete input. Split the same bytes after each possible position and confirm that every two-chunk run has identical records and final offset. Remove the final byte and report the first incomplete record and how many more bytes it needs.',
    prompt:
      'What state must the reader retain if the next chunk starts halfway through a header or a payload?',
  },
  os: {
    title: 'Distinguish first response from completion',
    concept:
      'A ready job can wait before it first runs and again between turns. Define completion as the instant after its last CPU tick. Turnaround is completion minus arrival. For a CPU-only job, waiting time is turnaround minus total service. First response measures only the time until the first CPU tick. Use those definitions consistently when comparing policies.',
    columns: ['Policy', 'Job', 'First run', 'Completion', 'Total wait'],
    rows: [
      ['FCFS', 'A', 0, 5, 0],
      ['FCFS', 'B', 5, 6, 5],
      ['RR, q = 1', 'A', 0, 6, 1],
      ['RR, q = 1', 'B', 1, 2, 1],
    ],
    explain:
      'Both jobs arrive at zero. The first-come timeline is AAAAAB, while round robin gives ABAAAA. Round robin helps the short job finish four ticks earlier, but pushes the long job back one tick. Mean waiting time falls from 2.5 ticks to 1 tick without changing the amount of useful work.',
    pitfall:
      'Using only the first start time would give job A zero waiting time in both runs. It ignores the tick A spends ready while B runs. Test an arrival during an idle period as well.',
    data: {
      jobs: [
        { id: 'A', arrival: 0, duration: 5 },
        { id: 'B', arrival: 0, duration: 1 },
        { id: 'C', arrival: 9, duration: 2 },
      ],
      quantums: [1, 2, 4],
      switchCost: 0,
    },
    sample: [
      [
        [
          [0, 5],
          [0, 1],
          [9, 2],
        ],
      ],
      [0, 5, 0],
    ],
    experiment:
      'Add job C from the dataset and draw the idle gap. Charge one tick only when switching directly between different jobs. State whether arrivals join the queue before the outgoing job is requeued. Trace A and B again for each quantum.',
    prompt:
      'Which policy would you pick for an interactive request, and what extra completion cost does it impose?',
  },
  networks: {
    title: 'Deliver only a contiguous prefix',
    concept:
      'An arriving packet can be valid and still be too early to deliver. Keep the smallest missing sequence number and a set of later packets. When the gap closes, repeatedly release the next expected packet until the next gap. Ignore numbers below the frontier and duplicates already in the buffer. A sequence number belongs to a message, independent of which link carried it.',
    columns: ['Arrival', 'Buffered after', 'Released now', 'Delivered through'],
    rows: [
      [3, '3', 'None', 0],
      [1, '3', '1', 1],
      [3, '3', 'None', 1],
      [4, '3, 4', 'None', 1],
      [2, 'Empty', '2, 3, 4', 4],
    ],
    explain:
      'The last arrival releases three messages. Packet 3 waited for packet 1 and then for packet 2. Its second copy carried no new information. The frontier never decreases, even when a duplicate arrives much later.',
    pitfall:
      'Seeing packet 4 proves that it arrived. It says nothing about whether packet 2 was lost or delayed. In a simulation you can inspect the event log. A receiver must decide when to stop waiting based on its own timeout policy.',
    data: {
      links: [
        ['A', 'B', 2],
        ['B', 'E', 7],
        ['A', 'C', 1],
        ['C', 'D', 2],
        ['D', 'E', 2],
      ],
      arrivals: [3, 1, 3, 4, 2],
      bytesPerPacket: 1200,
    },
    sample: [[[3, 1, 3, 4, 2]], [0, 1, 1, 1, 4]],
    experiment:
      'Send identical numbered packets on both A-to-E routes. Use the given link delays and record when each packet arrives. Drop packet 2, then restore it after a timeout. Plot the number of undelivered packets held in memory as the timeout grows.',
    prompt: 'When did the longer route arrive first, and how much data accumulated behind the gap?',
  },
  databases: {
    title: 'Use a constraint to protect a loan',
    concept:
      'A book describes a title. A copy is a physical item. A loan refers to one copy and one reader for a time interval. Give every copy its own ID and represent an open loan with a null return date. In SQLite a unique partial index on the copy ID restricted to rows with a null return date can enforce at most one active loan per copy.',
    columns: ['Copy', 'Book', 'Past returns', 'Open loans', 'Available'],
    rows: [
      [31, 'Maps', 1, 1, 'No'],
      [32, 'Maps', 1, 0, 'Yes'],
      [44, 'Logic', 0, 0, 'Yes'],
    ],
    explain:
      'Start with the copies table. For each row, ask whether any open loan exists for that copy. Keep the row only if the answer is no. Copy 44 has never been borrowed, so it must survive. A query beginning with an inner join on loans would silently drop it.',
    pitfall:
      'Returning a book does not make every copy available. Copy 31 has both an old returned loan and a current open one. Filtering joined rows to returned loans would expose a false positive.',
    data: {
      books: [
        [1, 'Maps'],
        [2, 'Logic'],
      ],
      copies: [
        [31, 1],
        [32, 1],
        [44, 2],
      ],
      readers: [
        [5, 'Rae'],
        [6, 'Sam'],
      ],
      loans: [
        [31, 5, 2, 9, 8],
        [31, 6, 10, 17, null],
        [32, 5, 1, 8, 4],
      ],
      loanColumns: ['copyId', 'readerId', 'startDay', 'dueDay', 'returnedDay'],
    },
    sample: [
      [
        [31, 32, 44],
        [
          [31, true],
          [31, false],
          [32, true],
        ],
      ],
      [32, 44],
    ],
    experiment:
      'Open two database connections. Attempt to lend copy 32 from both. Commit one transaction before retrying the other. Show the final rows, then return the copy and verify that a new loan succeeds without deleting the previous record.',
    prompt:
      'Which result comes from your availability query and which property does the database enforce on every write?',
  },
  software: {
    title: 'Keep a failed move invisible',
    concept:
      'Represent each event by an ID and a half-open interval. To move it, validate the proposed interval, build a candidate schedule without the old version, and test the candidate before committing anything. A storage adapter can expose a single replace operation, while the rest of the application depends only on the promised success or failure result.',
    columns: ['Move A to', 'Conflicts with B', 'Result', 'A after'],
    rows: [
      ['[3, 5)', 'No', 'Accept', '[3, 5)'],
      ['[4, 6)', 'Yes', 'Reject', '[3, 5)'],
      ['[4, 4)', 'Invalid', 'Reject', '[3, 5)'],
      ['[7, 9)', 'No', 'Accept', '[7, 9)'],
    ],
    explain:
      'B occupies [5, 7). The first move ends exactly when B starts. The second overlaps B for one unit. The third is invalid before any overlap test. After both failures the accepted state still contains A at [3, 5). Each row begins with the state left by the previous row.',
    pitfall:
      'Removing A from storage and then checking for a conflict loses the original event if validation fails. A second trap is comparing A against itself when it moves a short distance.',
    data: {
      calendar: [
        ['A', 1, 3],
        ['B', 5, 7],
      ],
      moveId: 'A',
      moves: [
        [3, 5],
        [4, 6],
        [4, 4],
        [7, 9],
      ],
    },
    sample: [[[[5, 7]], [4, 6]], true],
    experiment:
      'Run the same move sequence against memory and file-backed adapters. After every failed move compare all stored events with a snapshot taken before the attempt. Insert a simulated write failure and check that the previous schedule remains readable.',
    prompt: 'Which guarantees belong to the calendar logic and which must your storage adapter uphold?',
  },
}
