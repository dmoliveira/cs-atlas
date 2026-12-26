export const subjects = {
  Algorithms: ['sort', 'search', 'graph', 'tree', 'route', 'path', 'pack', 'buffer'],
  Systems: [
    'bits',
    'gates',
    'endian',
    'cache',
    'pages',
    'schedule',
    'pipeline',
    'packet',
    'race',
    'speed',
  ],
  Software: ['trace', 'layout', 'join', 'interval', 'expression', 'shuttle'],
  'Math & signals': ['dice', 'transform', 'wave', 'fan'],
  'AI & graphics': ['cube', 'triangle', 'fit', 'descent3d'],
}
export const labSubject = Object.fromEntries(
  Object.entries(subjects).flatMap(([name, ids]) => ids.map((id) => [id, name])),
)
export function labSettings(a, query) {
  const text = new URLSearchParams(query).get('set')
  if (!text || !/^-?\d+(,-?\d+)*$/.test(text)) return a.initial
  const nums = text.split(',').map(Number)
  if (
    nums.length !== a.controls.length ||
    nums.some((v, i) => v < a.controls[i][1] || v > a.controls[i][2])
  )
    return a.initial
  return nums
}
export function labLink(id, values) {
  return '#/lab/' + id + '?set=' + values.join(',')
}
export function seconds(n) {
  return Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0')
}
