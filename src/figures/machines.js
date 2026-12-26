import { quantity, figure, result, range, choice, grid, bars, num, sequence } from './model.js'

export default {
  instructions: figure(
    'Step through the scoreboard program',
    'Memory location 80 starts at 12. Choose the points stored at 81 and advance through the two loads, addition, store and final load. At which boundary can another reader see the new total in memory?',
    [range('Instructions finished', 0, 5, 3), range('Points at 81', 1, 12, 5)],
    (step, n) => {
      const a = step === 5 ? 12 + n : step >= 2 ? n : 0
      const b = step >= 3 ? 12 + n : step >= 1 ? 12 : 0
      const m = step >= 4 ? 12 + n : 12
      return result(
        `Next PC = ${20 + 4 * step} · memory[80] = ${m}`,
        [
          'Neither register has read the scoreboard yet.',
          'The load at 20 copies the original total into R2.',
          'The second load supplies R1. Both source values are ready.',
          'The sum is in R2. Memory still contains the old score.',
          'The store at 32 copies R2 to address 80. This is the first point where the new score is visible there.',
          'The last load reads back the stored total into R1.',
        ][step],
        grid([
          ['Location', 'R1', 'R2', '80', '81'],
          ['Before', 0, 0, 12, n],
          ['Now', [a, 'purple'], [b, 'purple'], [m, 'mint'], [n, 'mint']],
        ]),
      )
    },
  ),
  'cache-lines': figure(
    'Force a collision in a direct-mapped cache',
    'Start with four empty lines of four bytes each. Move the third read between addresses 8 and 22. Predict which choice causes a later read of address 4 to miss.',
    [range('Third address', 8, 23, 22)],
    (addr) => {
      const addresses = [6, 7, addr, 4, 8, 5]
      const blocks = addresses.map((a) => Math.floor(a / 4))
      const lines = blocks.map((b) => b % 4)
      const cache = Array(4)
      const hits = blocks.map((b, i) => {
        const hit = cache[lines[i]] === b
        cache[lines[i]] = b
        return hit
      })
      const hitCount = hits.filter(Boolean).length
      return result(
        `${hitCount} hits · ${6 - hitCount} misses`,
        `The third read puts block ${blocks[2]} in line ${lines[2]}. ` +
          (hits[3]
            ? 'Block 1 is still present when address 4 is read.'
            : 'This evicts block 1. The fourth read must fetch it again.'),
        grid([
          ['Address', ...addresses],
          ['Block', ...blocks],
          ['Line', ...lines],
          ['Hit or miss', ...hits.map((h) => (h ? ['H', 'mint'] : ['M', 'gold']))],
        ]),
      )
    },
  ),
  pipelines: figure(
    'Delay a dependent instruction',
    'A, B and C each pass through F, D, E, M and W. Delay B just before execute. Trace the extra cycles for B and the younger C while A finishes normally.',
    [range('Extra cycles', 0, 2, 1)],
    (stalls) => {
      const cells = (delay, heldAt) => {
        const stages = ['F', 'D', 'E', 'M', 'W']
        if (heldAt) stages.splice(heldAt, 0, ...Array(stalls).fill('•'))
        return sequence(7 + stalls, (i) => {
          const s = stages[i - delay]
          return s ? [s, s === '•' ? 'gold' : s === 'W' ? 'mint' : 'purple'] : '–'
        })
      }
      return result(
        `Three results in ${7 + stalls} cycles`,
        `A writes in cycle 5. B writes in ${6 + stalls} and C in ${7 + stalls}. ` +
          (stalls
            ? 'Each dot is a cycle spent waiting in the preceding stage. The occupied stages prevent C moving ahead of B.'
            : 'Once full, the pipeline produces one result per cycle.'),
        grid([
          ['Cycle', ...sequence(7 + stalls, (i) => i + 1)],
          ['A', ...cells(0, 0)],
          ['B', ...cells(1, 2)],
          ['C', ...cells(2, 1)],
        ]),
      )
    },
  ),
  'branches-cpu': figure(
    'Patch the branch at address 112',
    'The displacement counts four-byte instructions from 116. Which value sends a nonzero counter back to FLASH at 104? Then set the counter to zero.',
    [range('Branch displacement', -4, 0, -3), choice('R1 after SUB', ['Zero', 'Nonzero'], 1)],
    (d, taken) => {
      const dest = taken ? 116 + 4 * d : 116
      const names = ['MOV', 'FLASH', 'SUB', 'BNE', 'EXIT']
      const index = (dest - 100) / 4
      return result(
        `Next PC = ${dest} · ${names[index]}`,
        !taken
          ? 'The comparison is false, so execution falls through to 116 regardless of displacement.'
          : `116 + 4 × (${d}) = ${dest}. ` +
              [
                'Restarting at MOV resets the counter.',
                'The loop repeats the visible action before decrementing.',
                'Reaching SUB skips the next flash.',
                'The branch tests the same nonzero value again.',
                'A displacement of zero lands at the ordinary successor.',
              ][index],
        grid([
          ['Address', 100, 104, 108, 112, 116],
          ['Action', ...names.map((name, i) => [name, i === index ? 'mint' : 'gray'])],
          ['Next', ...names.map((_, i) => (i === index ? ['↑', 'purple'] : '–'))],
        ]),
      )
    },
  ),
  cycles: figure(
    'Change the cost of a memory instruction',
    'A uses 10 million arithmetic instructions and 2 million memory instructions. B uses 13 million and 1 million. Arithmetic costs one cycle. At what memory cost do they tie at 2.5 GHz?',
    [range('Cycles per memory instruction', 1, 10, 6)],
    (cost) => {
      const a = num((10 + 2 * cost) / 2.5),
        b = num((13 + cost) / 2.5)
      return result(
        a === b ? 'Equal running times' : (a < b ? 'A' : 'B') + ' finishes first',
        `A consumes ${10 + 2 * cost} million cycles and B consumes ${13 + cost} million. B trades three million extra arithmetic operations for one million fewer memory operations. The difference is ${num(Math.abs(a - b))} ms.`,
        bars(
          [
            ['A', a, 'purple', a + ' ms'],
            ['B', b, 'mint', b + ' ms'],
          ],
          12,
        ),
      )
    },
  ),
  bytes: figure(
    'Fit a label into a byte budget',
    'Compare the UTF-8 payloads. A combining accent can look the same as a precomposed letter. Does it occupy the same number of bytes?',
    [
      choice('Label', ['ABC', 'Aé', 'Aé水', 'A + e + combining accent', 'A + globe'], 2),
      range('Payload limit', 1, 8, 4, ' bytes'),
    ],
    (i, max) => {
      const text = ['ABC', 'Aé', 'Aé水', 'Ae\u0301', 'A🌍'][i]
      const encoded = Array.from(new TextEncoder().encode(text))
      const hex = encoded.map((b) => b.toString(16).toUpperCase().padStart(2, '0'))
      return result(
        `${encoded.length} bytes · ${encoded.length <= max ? 'fits' : 'too long'}`,
        `This label contains ${Array.from(text).length} Unicode code points and ${text.length} UTF-16 code units. ` +
          (encoded.length <= max
            ? `Free space after encoding is ${quantity(max - encoded.length, 'byte')}.`
            : 'Truncating the payload can split an encoded character. Reject the label or shorten it at a valid boundary.'),
        grid([
          ['Offset', ...hex.map((_, j) => j)],
          ['Hex', ...hex.map((h, j) => [h, j < max ? 'mint' : 'pink'])],
        ]),
      )
    },
  ),
  ownership: figure(
    'Choose an exit path from the importer',
    'Compare cleanup after an ordinary return with cleanup inside finally. Assume the close operation succeeds. Which failures leave a resource open?',
    [
      choice('Outcome', ['Valid file', 'Bad header', 'Read throws', 'Open throws'], 1),
      choice('Close placement', ['After successful read', 'In finally']),
    ],
    (path, always) => {
      const acquired = path !== 3,
        read = path === 0 || path === 2
      const closed = acquired && (always || path === 0)
      const step = (tried, failed) => (!tried ? '–' : failed ? ['Fail', 'pink'] : ['OK', 'mint'])
      return result(
        acquired && !closed ? 'One handle still open' : 'Zero open handles',
        !acquired
          ? 'The open operation failed. There is no handle to release.'
          : !closed
            ? 'The early exit skips the close call. Place the release in finally around the entire use.'
            : always
              ? 'The release runs when the protected operation exits, including an early return or a thrown error.'
              : 'The ordinary path reaches the close call. Now test a different exit.',
        grid([
          ['Operation', 'Open', 'Check', 'Read', 'Close'],
          [
            'Reached',
            step(true, !acquired),
            step(acquired, path === 1),
            step(read, path === 2),
            step(closed, false),
          ],
        ]),
      )
    },
  ),
  scheduling: figure(
    'Share nine milliseconds of CPU time',
    'A, B and C arrive together and need 5, 3 and 1 ms. Switches are free. Change the round-robin quantum and predict C’s first turn.',
    [range('Time quantum', 1, 5, 2, ' ms')],
    (q) => {
      const jobs = [5, 3, 1],
        queue = [0, 1, 2],
        run = []
      while (queue.length) {
        const i = queue.shift(),
          t = Math.min(q, jobs[i])
        jobs[i] -= t
        run.push(...Array(t).fill(i))
        if (jobs[i]) queue.push(i)
      }
      const finish = [0, 1, 2].map((i) => run.lastIndexOf(i) + 1)
      return result(
        `C starts at ${run.indexOf(2)} ms · ends at ${finish[2]} ms`,
        `A finishes at ${finish[0]} ms and B at ${finish[1]} ms. Mean turnaround is (${finish.join(' + ')}) / 3 ≈ ${num((finish[0] + finish[1] + finish[2]) / 3)} ms. Every schedule uses the same nine CPU slots.`,
        grid([
          ['Start (ms)', ...run.map((_, i) => i)],
          ['Processor', ...run.map((i) => ['ABC'[i], ['purple', 'gold', 'mint'][i]])],
        ]),
      )
    },
  ),
  virtual: figure(
    'Cross a virtual page boundary',
    'A read requests four consecutive bytes. Virtual pages 1 and 2 map to frames 7 and 3. Page 3 is absent. Find a start address that will require a new translation halfway through.',
    [range('First virtual byte', 16, 48, 30)],
    (start) => {
      const addrs = sequence(4, (i) => i + start)
      const pages = addrs.map((v) => Math.floor(v / 16))
      const frames = pages.map((p) => [0, 7, 3, null][p])
      const physical = frames.map((f, i) => (f === null ? '–' : 16 * f + (addrs[i] % 16)))
      const missing = frames.filter((f) => f === null).length
      return result(
        missing
          ? `${quantity(missing, 'byte')} on an absent page`
          : pages[0] !== pages[3]
            ? 'Two frames, one virtual span'
            : 'All four bytes share one frame',
        missing
          ? 'Page 3 has no current frame. The system must resolve the missing translation before the entire read can finish.'
          : pages[0] !== pages[3]
            ? 'Virtual 31 maps to physical 127. The next virtual byte uses frame 3 at offset zero, physical 48.'
            : 'Keep the offset within each 16-byte page. Multiply the frame number by sixteen and add that offset.',
        grid([
          ['Virtual', ...addrs],
          ['Page', ...pages],
          ['Offset', ...addrs.map((v) => v % 16)],
          ['Physical', ...physical.map((p) => [p, p === '–' ? 'pink' : 'mint'])],
        ]),
      )
    },
  ),
  storage: figure(
    'Pack tiny snapshots into one archive',
    'Each snapshot uses 100 bytes. Each file owns whole 4096-byte blocks. Change the snapshot count and compare separate files with one archive. Where does the archive need its second block?',
    [range('Snapshots', 1, 100, 40), choice('Archive index', ['No index', '8 bytes per record'])],
    (n, index) => {
      const length = n * (100 + 8 * index),
        blocks = Math.ceil(length / 4096)
      return result(
        `${quantity(n - blocks, 'block')} saved`,
        `The archive stores ${length} bytes. Its last block has ${blocks * 4096 - length} unused bytes. The separate files waste ${n * 3996} bytes in total, excluding metadata.`,
        bars(
          [
            ['Separate files', n, 'purple', quantity(n, 'block')],
            ['Archive', blocks, 'mint', quantity(blocks, 'block')],
          ],
          n,
        ),
      )
    },
  ),
  processes: figure(
    'Interleave two increments',
    'Each worker reads, adds one locally and writes back. Start at zero and switch between two legal orders. At which step does a worker store an outdated result?',
    [choice('Order', ['A then B', 'Both read first'], 1), range('Steps executed', 0, 6, 5)],
    (mixed, n) => {
      const order = (mixed ? 'ABAABB' : 'AAABBB').split('')
      const local = [null, null],
        step = [0, 0],
        trace = [],
        events = []
      let total = 0
      for (const worker of order.slice(0, n)) {
        const i = worker === 'A' ? 0 : 1,
          action = step[i]++
        if (action === 0) local[i] = total
        if (action === 1) local[i]++
        if (action === 2) total = local[i]
        events.push([worker + ['R', '+', 'W'][action], i ? 'mint' : 'purple'])
        trace.push(total)
      }
      return result(
        `Shared = ${total} · A = ${local[0] ?? '–'} · B = ${local[1] ?? '–'}`,
        n === 6
          ? mixed
            ? 'B writes one on top of one. Both workers used the initial zero.'
            : 'B reads A’s completed update and stores two.'
          : 'R reads into a private register. + modifies only that register. W publishes the local value.',
        grid([
          ['Step', 1, 2, 3, 4, 5, 6],
          ['Action', ...events, ...Array(6 - n).fill('–')],
          ['Shared', ...trace, ...Array(6 - n).fill('–')],
        ]),
      )
    },
  ),
  'io-wait': figure(
    'Put device time to work',
    'A needs 2 ms of CPU time, a device wait and 1 ms more CPU time. B needs four uninterrupted CPU milliseconds. Can B run entirely inside A’s wait?',
    [range('Device wait', 1, 6, 5, ' ms')],
    (w) => {
      const overlap = Math.min(4, w),
        finish = 3 + Math.max(w, 4)
      return result(
        `Finish at ${finish} ms · save ${overlap} ms`,
        `B runs from 2 to 6 ms. A becomes ready at ${2 + w} ms. ` +
          (w > 4
            ? `After B, the processor waits ${w - 4} ms for the device.`
            : w === 4
              ? 'The device and B finish at the same instant.'
              : `A waits another ${4 - w} ms for B to release the CPU.`),
        grid([
          ['Start (ms)', ...sequence(finish, (i) => i)],
          [
            'CPU',
            ...sequence(finish, (i) =>
              i < 2 || i === finish - 1 ? ['A', 'purple'] : i < 6 ? ['B', 'mint'] : '–',
            ),
          ],
          ['Device', ...sequence(finish, (i) => (i >= 2 && i < 2 + w ? ['A', 'gold'] : '–'))],
        ]),
      )
    },
  ),
}
