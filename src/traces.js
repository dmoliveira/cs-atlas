// Tiny programs with explicit execution states. Keep each state tied to its displayed source line.
export const scenarios = {
  values: ['Starting seats', [8, 7, 6]],
  branches: ['Order total', [20, 19, 21]],
  loops: ['Last number', [3, 1, 5]],
  functions: ['Input', [3, 0, -2]],
  types: ['Form input', ['4', '0', '12', '']],
  debugging: ['Loop condition', ['i < n', 'i <= n']],
}

export function trace(id, choice = 0) {
  const input = scenarios[id]?.[1][choice]
  if (input === undefined) throw Error('Unknown trace or input')
  const steps = []
  const add = (line, vars, note) => steps.push({ line, vars, note })
  const program = (lines, output) => ({ lines, steps, output })

  if (id === 'values') {
    let seats = input
    add(1, { seats }, 'Create a variable named seats. Its first value is ' + seats + '.')
    for (let i = 0; i < 2; i++) {
      const before = seats
      seats -= 3
      add(
        i + 2,
        { seats },
        'Read ' +
          before +
          ' on the right, subtract 3 and store ' +
          seats +
          ' back in seats.' +
          (i ? ' The previous sale already changed the starting value.' : ''),
      )
    }
    return program(['let seats = ' + input, 'seats = seats - 3', 'seats = seats - 3'], 'seats')
  }
  if (id === 'branches') {
    const total = input
    let fee = 4
    add(1, { total }, 'Read an order total of ' + total + ' credits.')
    add(
      2,
      { total, fee },
      'Start with a delivery fee of 4. Only a qualifying order can change this value.',
    )
    const free = total >= 20
    add(
      3,
      { total, fee },
      total +
        ' ≥ 20 is ' +
        free +
        '. ' +
        (free ? 'Enter the branch. Equality counts.' : 'Skip the fee assignment and leave the branch.'),
    )
    if (free) {
      fee = 0
      add(4, { total, fee }, 'Replace the fee with zero. The order total is unchanged.')
    }
    add(
      6,
      { total, fee, due: total + fee },
      'Add the fee to get ' + (total + fee) + ' credits due. Compare totals of 19 and 20.',
    )
    return program(
      [
        'const total = ' + total,
        'let fee = 4',
        'if (total >= 20) {',
        '  fee = 0',
        '}',
        'const due = total + fee',
      ],
      'due',
    )
  }
  if (id === 'loops' || id === 'debugging') {
    const debug = id === 'debugging'
    const n = debug ? 3 : input
    const condition = debug ? input : 'i <= n'
    const strict = condition === 'i < n'
    let sum = 0,
      i = 1
    add(1, { n }, 'Set the upper bound. The goal is to include ' + n + ' in the sum.')
    add(2, { n, sum }, 'No terms have been added yet. The sum of no terms is zero.')
    add(3, { n, sum, i }, 'Begin with the first positive integer.')
    while (true) {
      const inside = strict ? i < n : i <= n
      const check = i + (strict ? ' < ' : ' ≤ ') + n + ' is ' + inside + '. '
      const message = inside
        ? 'Run the body.'
        : strict
          ? 'The loop skipped ' + n + '. Change the condition to include the boundary.'
          : 'Exit the loop. The total includes every integer from 1 through ' + n + '.'
      add(4, { n, sum, i }, check + message)
      if (!inside) break
      const before = sum
      sum += i
      add(5, { n, sum, i }, 'Add the current number. ' + before + ' + ' + i + ' gives ' + sum + '.')
      i++
      add(
        6,
        { n, sum, i },
        'Advance i to ' + i + ' before testing again. The sum still covers 1 through ' + (i - 1) + '.',
      )
    }
    return program(
      [
        'const n = ' + n,
        'let sum = 0',
        'let i = 1',
        'while (' + condition + ') {',
        '  sum += i',
        '  i++',
        '}',
      ],
      'sum',
    )
  }
  if (id === 'functions') {
    const n = input
    add(1, {}, 'Define double. Its body runs only when the program calls it.')
    add(4, {}, 'Pause the addition and call double with the argument ' + n + '.')
    add(
      2,
      { n },
      'Inside the call, the local name n holds ' + n + '. Return ' + 2 * n + ' to the caller.',
    )
    add(
      4,
      { result: 2 * n + 1 },
      'The local n is gone. Replace the call with ' + 2 * n + ', then add 1.',
    )
    return program(
      ['function double(n) {', '  return n * 2', '}', 'const result = double(' + input + ') + 1'],
      'result',
    )
  }
  const text = input,
    joined = input + 2,
    total = Number(input) + 2
  add(1, { text }, 'Read characters from the form. Quotation marks in this trace identify strings.')
  add(2, { text, joined }, 'One operand is text, so + joins the two pieces as a string.')
  add(
    3,
    { text, joined, total },
    text === ''
      ? 'Converting blank text produces 0. Reject missing input before conversion if a value is required.'
      : 'Number converts the text before addition. The new total is a number.',
  )
  return program(
    [
      'const text = ' + JSON.stringify(text),
      'const joined = text + 2',
      'const total = Number(text) + 2',
    ],
    'total',
  )
}
