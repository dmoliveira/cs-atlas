import { readBlocks, split, applicationParts } from './chapters.js'

function prediction(section) {
  const [lesson, practice] = split(section, '### Predict')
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
    content: readBlocks(lesson),
    prompt,
    hint,
    answer,
    expected,
    explanation: result[2],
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
  }
}

// The source is readable on GitHub. Screen, print and downloads use the same
// prose and inputs. A course handout can put all the answers after the project.
export function parseApplication(source) {
  const markdown = source.replaceAll('\r\n', '\n').trim()
  const sections = markdown.split(/^#{1,2} /m).slice(1)
  if (sections.length !== 3) throw Error('Expected two worked cases and one implementation')
  const [first, second, exercise] = sections.map((section, i) => {
    const [title, ...lines] = section.split('\n')
    const body = lines.join('\n').trim()
    if (!title || !body) throw Error('Missing section title or body')
    const part = applicationParts[i]
    const data = i === 2 ? program(body) : prediction(body)
    return {
      part,
      title,
      ...data,
      question: body.split(i === 2 ? '### Solution' : '### Answer')[0].trim(),
    }
  })
  return {
    sections: [first, second, exercise],
    markdown,
    words: markdown.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu).length,
  }
}
