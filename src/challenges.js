import one from './data/code1.js'
import two from './data/code2.js'
import three from './data/code3.js'
import four from './data/code4.js'

export const challenges = Object.fromEntries(
  Object.entries({ ...one, ...two, ...three, ...four }).map(([id, row]) => {
    const { starter, solution, ...c } = row
    const wrap = (body) => 'function ' + c.signature + ' {\n' + body + '\n}'
    return [
      id,
      { ...c, name: c.signature.split('(')[0], starter: wrap(starter), solution: wrap(solution) },
    ]
  }),
)

export function compact(value, max = 100) {
  if (value === undefined) return 'undefined'
  const text = JSON.stringify(value)
  if (text.length <= max) return text
  return text.slice(0, max - 20) + '…' + text.slice(-17)
}
export function customArguments(text) {
  if (text.length > 4000) throw Error('Try a shorter input of at most 4,000 characters.')
  let values
  try {
    values = JSON.parse(text)
  } catch {
    throw Error('Enter a JSON list of arguments. Use double quotes around strings.')
  }
  if (!Array.isArray(values) || values.length > 16)
    throw Error('Use an array with at most 16 arguments.')
  return values
}
