import { diagram } from './diagrams.js'
import { search, insert, bfs, cache, schedule, samples, mse, project } from './models.js'

// Fixed drawing coordinates keep the on-page diagram and the exported clip in sync.
export function draw(ctx, id, [p, q, r, s]) {
  const ink = '#222045',
    purple = '#643ce6',
    light = '#e9e4ff',
    mint = '#62e0c8',
    gold = '#ffb661',
    gray = '#d4d5e8'
  ctx.fillStyle = '#f8f8ff'
  ctx.fillRect(0, 0, 800, 320)
  const label = (text, x, y, color = ink, size = 22) => {
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = color
    ctx.font = 'bold ' + size + 'px "DM Sans Variable", sans-serif'
    ctx.fillText(text, x, y)
  }
  const line = (x, y, X, Y, color = ink, width = 3) => {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(X, Y)
    ctx.stroke()
  }
  const dot = (x, y, r, color) => {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
  }
  const box = (x, y, w, h, color, text, size = 24) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(x - w / 2, y - h / 2, w, h, Math.min(10, w / 4, h / 4))
    ctx.fill()
    if (text !== undefined) label(text, x, y, color === purple ? 'white' : ink, size)
  }
  const range = (n) => Array.from({ length: n }, (_, i) => i)
  if (id === 'trace') {
    label('start = ' + r + '      •      each pass adds ' + q, 400, 37)
    for (const i of range(9)) {
      const v = r + q * i,
        h = 33 + v * 3.4,
        x = 80 + i * 80
      box(x, 245 - h / 2, 60, h, i === p ? purple : i < p ? mint : light, i <= p ? v : '·')
      label(i, x, 275, ink, 18)
    }
    return (
      'After ' + p + ' passes, the total is ' + r + ' + ' + p + ' × ' + q + ' = ' + (r + p * q) + '.'
    )
  }
  if (id === 'bits') {
    const active = []
    for (const i of range(8)) {
      const weight = 128 >> i,
        x = 85 + i * 90,
        on = p & weight
      label(weight, x, 74)
      box(x, 153, 75, 92, on ? purple : light, on ? 1 : 0, 34)
      if (on) active.push(weight)
    }
    label((active.join(' + ') || '0') + ' = ' + p, 400, 258, purple, 26)
    return (
      'Unsigned value ' +
      p +
      '. In eight-bit two’s complement this pattern means ' +
      (p >= 128 ? p - 256 : p) +
      '.'
    )
  }
  if (id === 'gates') {
    const a = p >> 1,
      b = p & 1
    const results = [a & b, a | b, a ^ b]
    results.forEach((v, i) => {
      const y = 60 + i * 100
      line(190, y - 20, 330, y - 20)
      line(190, y + 20, 330, y + 20)
      line(470, y, 575, y)
      box(170, y - 20, 58, 36, a ? mint : light, a)
      box(170, y + 20, 58, 36, b ? mint : light, b)
      box(400, y, 155, 72, purple, ['AND', 'OR', 'XOR'][i])
      box(610, y, 66, 66, v ? gold : light, v)
    })
    return (
      'Half adder output for ' +
      a +
      ' + ' +
      b +
      ' gives carry ' +
      results[0] +
      ' and sum bit ' +
      results[2] +
      '.'
    )
  }
  if (id === 'buffer') {
    const count = Math.min(p, r)
    label('Oldest arrival                                              Newest arrival', 400, 64)
    range(r).forEach((i) => {
      const rank = q ? r - 1 - i : i
      box(
        400 + (i - (r - 1) / 2) * 109,
        155,
        93,
        95,
        rank < count ? light : rank === count ? purple : mint,
        rank < count ? '–' : i + 1,
        30,
      )
    })
    label(
      'Removed in order    ' +
        (range(count)
          .map((i) => (q ? r - i : i + 1))
          .join(' → ') || 'none'),
      400,
      250,
    )
    return count === r
      ? 'Empty. Further removals need an empty-state check.'
      : 'Next out is item ' + (q ? r - count : count + 1) + '. ' + (r - count) + ' remain.'
  }
  if (id === 'sort') {
    const { a, shifts } = insert(p, q)
    a.forEach((v, i) => {
      const h = 26 + v * 30
      box(100 + i * 100, 270 - h / 2, 80, h, i <= p ? purple : gray, v)
    })
    return 'The sorted prefix has ' + (p + 1) + ' values. Total shifts so far: ' + shifts + '.'
  }
  if (id === 'search') {
    const t = search(q, p)
    label('Target ' + q + '    •    comparison ' + t.n, 400, 60)
    range(15).forEach((i) => {
      const x = 57 + i * 49
      box(x, 148, 44, 68, i === t.mid ? purple : i < t.lo || i > t.hi ? gray : mint, i * 2 + 1, 20)
      label(i, x, 206, ink, 16)
    })
    label('indices ' + t.lo + ' through ' + t.hi, 400, 263)
    return t.found
      ? 'Found ' + q + ' at index ' + t.mid + '.'
      : t.absent
        ? 'No candidates remain. ' + q + ' is absent.'
        : t.value +
          (t.left ? ' > ' : ' < ') +
          q +
          '. Keep only the ' +
          (t.left ? 'left' : 'right') +
          ' side.'
  }
  if (id === 'graph') {
    const { edges, dist, parent } = bfs(q)
    const coords = [
      [65, 102],
      [214, 55],
      [214, 198],
      [390, 82],
      [390, 266],
      [568, 149],
      [728, 149],
    ]
    edges.forEach(([a, b]) => {
      const path = (parent[b] === a || parent[a] === b) && Math.max(dist[a], dist[b]) <= p
      line(...coords[a], ...coords[b], path ? purple : gray, path ? 6 : 3)
    })
    coords.forEach(([x, y], i) => {
      dot(x, y, 34, dist[i] === p ? purple : dist[i] < p ? mint : light)
      label(String.fromCharCode(i + 65), x, y, dist[i] === p ? 'white' : ink, 26)
    })
    return (
      'At most ' +
      p +
      ' hops from A reaches ' +
      dist.filter((n) => n <= p).length +
      ' of 7 vertices. G needs ' +
      dist[6] +
      ' hops.'
    )
  }
  if (id === 'cache') {
    const { slots, hits, slot, address, hit } = cache(p, q)
    label(
      p
        ? 'Address ' + address + '   →   block ' + Math.floor(address / 4) + '   →   slot ' + slot
        : 'Cold cache',
      400,
      55,
    )
    slots.forEach((v, i) => {
      box(
        135 + 177 * i,
        151,
        158,
        92,
        i === slot ? (hit ? mint : gold) : light,
        v === null ? 'Empty' : 'Block ' + v,
      )
      label('Slot ' + i, 135 + 177 * i, 238)
    })
    return (
      (p ? (hit ? 'Hit. ' : 'Miss. ') : '') +
      hits +
      ' hits and ' +
      (p - hits) +
      ' misses after ' +
      p +
      ' reads.'
    )
  }
  if (id === 'schedule') {
    const slots = schedule(q, r),
      visible = slots.slice(0, p)
    label('A needs ' + r + ' ticks      •      B needs ' + (10 - r) + ' ticks', 400, 65)
    slots.forEach((v, i) => {
      box(76 + 72 * i, 149, 65, 80, i >= p ? light : v ? mint : purple, i >= p ? '·' : v ? 'B' : 'A')
      label(i + 1, 76 + 72 * i, 224)
    })
    return (
      'Work remaining for A is ' +
      (r - visible.filter((x) => x === 0).length) +
      ' ticks. B has ' +
      (10 - r - visible.filter(Boolean).length) +
      ' left.'
    )
  }
  if (id === 'wave') {
    const y = (t) => 145 - 100 * Math.cos(Math.PI * 2 * p * t)
    line(45, 145, 755, 145, gray)
    for (let i = 0; i < 700; i++) line(50 + i, y(i / 700), 51 + i, y((i + 1) / 700), purple, 3)
    range(q + 1).forEach((i) => {
      const x = 50 + (700 * i) / q
      line(x, 145, x, y(i / q), ink, 2)
      dot(x, y(i / q), 9, ink)
      dot(x, y(i / q), 6, gold)
    })
    label('0 s', 52, 286)
    label('1 s', 744, 286)
    return (
      'Sample dots match a ' +
      Math.min(p % q, q - (p % q)) +
      ' Hz cosine at this rate. The continuous wave is ' +
      p +
      ' Hz.'
    )
  }
  if (id === 'cube') {
    for (const { vertices, i } of project(p, q, r, s)) {
      ctx.beginPath()
      vertices.forEach(([x, y]) => ctx.lineTo(x, y))
      ctx.closePath()
      ctx.fillStyle = ['#9369fa', '#7956e6', mint, gold, '#cbb5ff', '#6bb2ff'][i]
      ctx.fill()
      ctx.lineWidth = 3
      ctx.strokeStyle = ink
      ctx.stroke()
    }
    return (
      (s
        ? 'Orthographic projection keeps scale constant.'
        : 'Perspective makes distant edges look smaller.') +
      ' Yaw ' +
      Math.round(p) +
      '°, pitch ' +
      q +
      '°.'
    )
  }
  if (id === 'fit') {
    const X = (x) => 70 + 96 * x,
      Y = (y) => 265 - 19 * y,
      m = p / 10
    for (const i of range(7)) {
      line(X(i), 24, X(i), 265, gray, 1)
      label(i, X(i), 292, ink, 17)
    }
    for (const i of [0, 3, 6, 9, 12]) {
      line(70, Y(i), 742, Y(i), gray, 1)
      label(i, 41, Y(i), ink, 17)
    }
    ctx.save()
    ctx.beginPath()
    ctx.rect(64, 8, 692, 270)
    ctx.clip()
    line(X(0), Y(q), X(7), Y(m * 7 + q), purple, 4)
    samples.forEach((v, i) => {
      const x = X(i + 1)
      line(x, Y(v), x, Y((i + 1) * m + q), '#df743e', 4)
      dot(x, Y(v), 8, ink)
    })
    ctx.restore()
    return (
      'Prediction = ' +
      m.toFixed(1) +
      ' × x ' +
      (q < 0 ? '− ' : '+ ') +
      Math.abs(q) +
      '. Mean squared error = ' +
      mse(m, q).toFixed(2) +
      '.'
    )
  }
  return diagram(ctx, id, [p, q, r, s], {
    ink,
    purple,
    light,
    mint,
    gold,
    gray,
    label,
    line,
    dot,
    box,
    range,
  })
}
