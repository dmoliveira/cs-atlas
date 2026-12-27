import { readBlocks, split, applicationParts } from './chapters.js'

function prediction(practice) {
  const [prompt, guidance] = split(practice, '### Hint')
  const [hint, answer] = split(guidance, '### Answer')
  const result = answer.match(/^\*\*([^*]+)\*\*\.\s+([\s\S]+)$/)
  if (!result || !prompt || !hint) throw Error('A prediction needs a prompt, hint and worked answer')
  const value = result[1]
  const expected = ['yes', 'no'].includes(value) ? value : value.split(',').map((n) => Number(n.trim()))
  if (
    Array.isArray(expected) &&
    (!expected.every(Number.isFinite) || value.split(',').some((n) => !n.trim()))
  )
    throw Error('Use numbers in order, or yes or no')
  return {
    prompt,
    hint,
    answer,
    expected,
    explanation: result[2],
  }
}

function workedCase(section) {
  const [lesson, practice] = split(section, '### Predict')
  return {
    content: readBlocks(lesson),
    ...prediction(practice),
    question: section.split('### Answer')[0].trim(),
  }
}

function rows(text) {
  const [block] = readBlocks(text)
  if (block?.language !== 'json') throw Error('Expected a JSON list of trials')
  const list = JSON.parse(block.code)
  if (
    !Array.isArray(list) ||
    list.length !== 4 ||
    list.some((row) => !Array.isArray(row) || row.length !== 2)
  )
    throw Error('Give four pairs of values')
  return list
}

function experiment(section) {
  const [lesson, data] = split(section, '### Inputs')
  const [inputs, practice] = split(data, '### Predict')
  const [check, rest] = split(practice, '### Observations')
  const [outputs, followUp] = split(rest, '### Transfer')
  const [transfer, worked] = split(followUp, '### Worked solution')
  const results = rows(outputs)
  const trials = rows(inputs).map(([label, args], i) => {
    const [expected, observation] = results[i]
    if (!label?.trim() || !Array.isArray(args) || !observation?.trim()) throw Error('Incomplete trial')
    return { label, args, expected, observation }
  })
  if (!lesson || !transfer || !worked) throw Error('Explain the trial and include a transfer problem')
  const answer = prediction(check)
  return {
    content: readBlocks(lesson),
    ...answer,
    trials,
    transfer,
    worked: readBlocks(worked),
    question: section.split('### Answer')[0].trim() + '\n\n### Transfer\n\n' + transfer,
    reference: [
      answer.answer,
      ...trials.map(
        ({ label, expected, observation }) =>
          '**' + label + '**  `' + JSON.stringify(expected) + '`  ' + observation,
      ),
      '**Transfer**  ' + worked,
    ].join('\n\n'),
  }
}

function program(section) {
  const [task, rest] = split(section, '### Starter')
  const [starterBlock, examples] = split(rest, '### Test cases')
  const [caseBlock, guide] = split(examples, '### Hint')
  const [hint, reference] = split(guide, '### Solution')
  const [starter] = readBlocks(starterBlock)
  const [list] = readBlocks(caseBlock)
  const [solution, ...reasoning] = readBlocks(reference)
  const signature = starter.code?.match(/^function (\w+\([^\n]*\)) \{/m)?.[1]
  if (
    !signature ||
    starter.language !== 'js' ||
    list.language !== 'json' ||
    solution.language !== 'js' ||
    !solution.code.startsWith('function ' + signature + ' {') ||
    !task ||
    !hint ||
    !reasoning.length
  )
    throw Error('Check the starter, examples and worked solution')
  return {
    content: readBlocks(task),
    name: signature.split('(')[0],
    signature,
    starter: starter.code,
    cases: JSON.parse(list.code),
    hint,
    solution: solution.code,
    reasoning,
    reference,
    question: section.split('### Solution')[0].trim(),
  }
}

// The source is readable on GitHub. Screen, print and downloads use the same
// prose and inputs. A course handout can put all the answers after the project.
export function parseApplication(source) {
  const markdown = source.replaceAll('\r\n', '\n').trim()
  const sections = markdown.split(/^#{1,2} /m).slice(1)
  if (sections.length !== applicationParts.length)
    throw Error('Include both worked cases, the implementation and the investigation')
  const readers = [workedCase, workedCase, program, experiment]
  return {
    sections: sections.map((section, i) => {
      const [title, ...lines] = section.split('\n')
      const body = lines.join('\n').trim()
      if (!title || !body) throw Error('Missing section title or body')
      return { part: applicationParts[i], title, ...readers[i](body) }
    }),
    markdown,
    words: markdown.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu).length,
  }
}
