// Input values are whole steps or option indices. Each model is pure so that
// the print edition, accessible description and live view use the same numbers.
export const range = (label, min, max, start, unit = '', step = 1, divisor = 1) => ({
  label,
  min,
  max,
  start,
  unit,
  step,
  divisor,
})
export const choice = (label, options, start = 0) => ({
  ...range(label, 0, options.length - 1, start),
  options,
})
export const quantity = (n, noun, plural = noun + 's') => n + ' ' + (n === 1 ? noun : plural)
export function showValue(control, value) {
  if (control.options) return control.options[value]
  const n = value / control.divisor
  return (
    n +
    (n === 1 && [' days', ' bytes', ' ticks'].includes(control.unit)
      ? control.unit.slice(0, -1)
      : control.unit)
  )
}
export const num = (x, digits = 2) => Number(x.toFixed(digits))
export const sequence = (n, f) => Array.from({ length: n }, (_, i) => f(i))

export function figure(title, question, controls, compute) {
  const initial = controls.map((c) => c.start)
  return { title, question, controls, initial, compute }
}
export const result = (headline, explanation, chart) => ({ headline, explanation, chart })

// Cells are [text, color] or plain labels. Each row starts with a row heading.
export function grid(rows) {
  return {
    type: 'grid',
    rows: rows.map(([label, ...cells]) => [
      label,
      ...cells.map((c) => (Array.isArray(c) ? c : [c, 'gray'])),
    ]),
    alt: rows
      .map(
        ([label, ...cells]) =>
          label + ' · ' + cells.map((c) => (Array.isArray(c) ? c[0] : c)).join(' / '),
      )
      .join('. '),
  }
}

// A horizontal bar value is a nonnegative quantity. The last field supplies
// a label with units where the raw value alone would be ambiguous.
export function bars(rows, max = Math.max(1, ...rows.map((row) => row[1]))) {
  return {
    type: 'bars',
    max,
    rows,
    alt: rows.map(([label, value, , text]) => label + ' ' + (text ?? value)).join('. '),
  }
}

// Node coordinates use a 360 by 190 drawing area. An edge has source and
// target indices, an optional color and an optional short weight label.
export function network(nodes, edges, directed = true) {
  return {
    type: 'network',
    nodes,
    edges,
    directed,
    alt:
      'Nodes ' +
      nodes.map((n) => n[0]).join(', ') +
      '. ' +
      (edges.length
        ? edges
            .map(
              ([a, b, , w]) =>
                nodes[a][0] +
                (directed ? ' to ' : ' and ') +
                nodes[b][0] +
                (w == null ? '' : ' (' + w + ')'),
            )
            .join('. ')
        : 'No connections.'),
  }
}

// Points on each polyline are in model coordinates. Dots optionally carry
// a short annotation. A prose equivalent is required for each plot.
export const plot = (x, y, lines, dots, alt) => ({ type: 'plot', x, y, lines, dots, alt })
export const overlap = (left, both, right) => ({
  type: 'overlap',
  left,
  both,
  right,
  alt: 'A only ' + left + ', both ' + both + ', B only ' + right + '. Areas are schematic.',
})

export function snapshot(model) {
  const { headline, explanation, chart } = model.compute(...model.initial)
  const inputs = model.controls.map((c) => c.label + ' = ' + showValue(c, c.start)).join(' · ')
  return { headline, explanation, chart, inputs }
}

export function figureNotes(model) {
  if (!model) return ''
  const { inputs, headline, explanation, chart } = snapshot(model)
  return [
    '### Try it · ' + model.title,
    model.question,
    inputs,
    chart.alt,
    '**Starting result**  ' + headline + '. ' + explanation,
  ].join('\n\n')
}
