import * as model from './experiments.js'

const round = (n, d = 2) => Number(n.toFixed(d))
const name = (i) => 'ABCDEF'[i]
export function diagram(ctx, id, [p, q, r], pen) {
  const { label, line, dot, box, range, ink, purple, light, mint, gold, gray } = pen
  const white = '#fff',
    muted = '#666581',
    darkMint = '#08765d'
  function arrow(x, y, X, Y, color = purple, weight = 4) {
    line(x, y, X, Y, color, weight)
    const angle = Math.atan2(Y - y, X - x)
    for (const turn of [-0.56, 0.56])
      line(X, Y, X - 13 * Math.cos(angle + turn), Y - 13 * Math.sin(angle + turn), color, weight)
  }
  function polygon(coords, fill, stroke = ink, width = 2) {
    ctx.beginPath()
    coords.forEach(([x, y]) => ctx.lineTo(x, y))
    ctx.closePath()
    ctx.fillStyle = fill
    ctx.fill()
    if (width) {
      ctx.strokeStyle = stroke
      ctx.lineWidth = width
      ctx.stroke()
    }
  }
  function node(x, y, text, fill = purple, radius = 25) {
    dot(x, y, radius + 2, white)
    dot(x, y, radius, fill)
    label(text, x, y, fill === purple ? white : ink, 22)
  }
  if (id === 'tree') {
    const { nodes, levels } = model.tree(p, q)
    const point = (n) => [84 + (n.key - 1) * 104, 50 + n.depth * (q ? 37 : 100)]
    for (const n of nodes) {
      if (n.parent) line(...point(nodes.find((k) => k.key === n.parent)), ...point(n), muted, 4)
    }
    nodes.forEach((n, i) => node(...point(n), n.key, i === p - 1 ? purple : mint, q ? 21 : 28))
    if (!p) label('Insert the first key to create a root', 400, 164, muted, 24)
    if (q) label(levels + ' levels', 650, 54, purple, 26)
    return (
      'Insertion order ' +
      (nodes.map((n) => n.key).join(' → ') || 'empty') +
      '. Tree levels: ' +
      levels +
      '.'
    )
  }
  if (id === 'layout') {
    const { columns, rows, size } = model.layout(p, q, r)
    const scale = 0.84,
      x = 400 - (p * scale) / 2,
      gapY = Math.min(10, r * scale),
      h = (205 - (rows - 1) * gapY) / rows
    line(x, 36, 800 - x, 36, purple, 2)
    for (const u of [x, 800 - x]) line(u, 26, u, 46, purple)
    box(400, 36, 125, 42, '#f8f8ff', p + ' px', 22)
    for (let i = 0; i < 6; i++) {
      const col = i % columns,
        row = Math.floor(i / columns)
      const X = x + (col * (size + r) + size / 2) * scale,
        Y = 66 + row * (h + gapY) + h / 2
      box(
        X,
        Y,
        size * scale,
        h,
        [purple, mint, gold, light, '#bddefe', '#f9d1df'][i],
        i + 1,
        Math.min(29, h * 0.75),
      )
      if (h >= 80) {
        line(
          X - size * 0.28 * scale,
          Y + h * 0.27,
          X + size * 0.28 * scale,
          Y + h * 0.27,
          i === 0 ? '#b69dff' : ink + '66',
          5,
        )
      }
    }
    label(columns + ' columns   ·   ' + rows + ' rows', 400, 297, ink, 19)
    return (
      columns + ' across and ' + rows + ' down. Each card is ' + round(size, 1) + ' px wide after gaps.'
    )
  }
  if (id === 'pipeline') {
    const { rows, finished, total } = model.pipeline(p, q)
    const x = (t) => 130 + t * 72
    box(x(p - 1), 135, 70, 246, light)
    for (let n = 0; n < 9; n++) label(n + 1, x(n), 34, p === n + 1 ? purple : muted, 20)
    rows.forEach((stages, i) => {
      const y = 82 + 48 * i
      label('I' + (i + 1), 59, y)
      stages.forEach((stage, j) => {
        if (!stage) return
        box(
          x(j),
          y,
          60,
          38,
          j >= p ? gray : stage === '–' ? gold : j === p - 1 ? purple : mint,
          j >= p ? '·' : stage,
          19,
        )
      })
    })
    label('F  Fetch    D  Decode    E  Execute    M  Memory    W  Write    –  Stall', 400, 285, ink, 19)
    return 'Cycle ' + p + '. ' + finished + ' of 4 finished. All four complete at cycle ' + total + '.'
  }
  if (id === 'endian') {
    const { weights, value } = model.endian(p, q, r)
    ;[p, q].forEach((v, i) => {
      const x = 223 + i * 354
      label('Address ' + i, x, 37, muted, 21)
      box(x, 99, 280, 74, i ? mint : purple, v.toString(2).padStart(8, '0').split('').join(' '), 26)
      arrow(x, 149, x, 177, muted, 3)
      label(v + ' × ' + weights[i], x, 206, ink, 26)
    })
    label('+', 400, 206, muted, 30)
    box(400, 269, 282, 57, light, '= ' + value, 28)
    return (
      (r ? 'Big' : 'Little') +
      ' endian. ' +
      p +
      ' × ' +
      weights[0] +
      ' + ' +
      q +
      ' × ' +
      weights[1] +
      ' = ' +
      value +
      '.'
    )
  }
  if (id === 'pages') {
    const { table, page, offset, frame, physical } = model.pages(p)
    const x = (i) => 79 + 91 * i
    label('Virtual pages    ·    16 bytes each', 400, 28)
    range(8).forEach((i) => {
      if (table[i] !== null) {
        const active = i === page
        line(x(i), 107, x(2 + table[i]), 209, active ? purple : gray, active ? 6 : 2)
      }
    })
    table.forEach((n, i) => {
      box(
        x(i),
        81,
        78,
        56,
        i === page ? (n === null ? gold : purple) : n === null ? gray : light,
        'P' + i,
        21,
      )
      if (n === null) label('absent', x(i), 128, muted, 15)
    })
    range(4).forEach((i) => box(x(i + 2), 233, 80, 56, frame === i ? mint : light, 'F' + i, 21))
    label('Physical frames    ·    offset ' + offset, 400, 292)
    return (
      'Page ' +
      page +
      ', offset ' +
      offset +
      '. ' +
      (physical === null
        ? 'Page fault. No frame is present.'
        : 'Frame ' + frame + ' gives physical address ' + physical + '.')
    )
  }
  if (id === 'packet') {
    const { progress, sent, received, time } = model.packet(p, q, r)
    label('Sender', 96, 39)
    label('Link', 400, 39, muted)
    label('Receiver', 704, 39)
    box(96, 155, 127, 165, light)
    box(704, 155, 127, 165, '#c8f2eb')
    for (let i = 0; i < 8; i++) {
      const y = 83 + i * 20
      line(167, y, 632, y, gray, 2)
      box(96 + 608 * progress[i], y, 49, 15, i >= sent ? purple : progress[i] === 1 ? darkMint : gold)
    }
    label(sent + ' sent', 96, 273, purple, 21)
    label(received + ' received', 704, 273, darkMint, 21)
    arrow(332, 273, 468, 273, muted)
    return (
      received +
      ' of 8 kb received. Last bit arrives at ' +
      round(8 / q) +
      ' + ' +
      r +
      ' = ' +
      round(time) +
      ' ms.'
    )
  }
  if (id === 'join') {
    const { readers, loans, rows } = model.join(p, q)
    ;['Readers', 'Loans', q ? 'Left join' : 'Inner join'].forEach((t, i) =>
      label(t, [139, 383, 648][i], 34),
    )
    readers.forEach((v, i) => box(139, 89 + 52 * i, 186, 44, light, i + 1 + '     ' + v, 21))
    loans.forEach(([id, title], i) => box(383, 89 + 52 * i, 183, 44, mint, id + '     ' + title, 21))
    rows.forEach(([reader, title], i) =>
      box(648, 89 + 52 * i, 213, 44, title ? purple : gold, reader + '     ' + (title ?? 'null'), 21),
    )
    label('+', 260, 160, muted, 26)
    arrow(489, 160, 524, 160)
    if (!loans.length) label('Empty', 383, 91, muted)
    if (!rows.length) label('No pairs', 648, 91, muted)
    label('Join on reader ID', 400, 292, muted, 19)
    return (
      p +
      ' loan rows produce ' +
      rows.length +
      ' output rows. ' +
      rows.filter((r) => r[1] === null).length +
      ' contain a missing loan.'
    )
  }
  if (id === 'interval') {
    const { end, from, until, overlap } = model.interval(p, q)
    const x = (n) => 77 + 41 * n
    for (let i = 0; i <= 16; i++) {
      line(x(i), 44, x(i), 249, gray, 1)
      label(i, x(i), 275, muted, 18)
    }
    ;[
      [4, 8, purple],
      [p, end, mint],
    ].forEach(([a, b, col], i) => {
      const y = 86 + i * 117
      line(x(a), y, x(b), y, col, 26)
      dot(x(a), y, 11, ink)
      dot(x(b), y, 11, ink)
      dot(x(b), y, 7, white)
      label(i ? 'Proposed' : 'Fixed', i ? x(a) : x(b) + 59, i ? y + 28 : y, ink, 17)
    })
    if (overlap) box((x(from) + x(until)) / 2, 144, overlap * 41, 35, gold, overlap, 20)
    else label('No overlap', 400, 144, darkMint, 23)
    return (
      '[4, 8) and [' +
      p +
      ', ' +
      end +
      ') share ' +
      overlap +
      ' time units. ' +
      (overlap ? 'Conflict.' : 'Both bookings fit.')
    )
  }
  if (id === 'transform') {
    const { matrix, original, points, area, det } = model.transform(p, q, r)
    const xy = ([a, b]) => [215 + 27 * a, 160 - 27 * b]
    for (let i = -5; i <= 5; i++) {
      line(...xy([i, -5]), ...xy([i, 5]), i ? gray : ink, i ? 1 : 2)
      line(...xy([-5, i]), ...xy([5, i]), i ? gray : ink, i ? 1 : 2)
    }
    polygon(original.map(xy), gold + '55', '#bd6b24', 3)
    polygon(points.map(xy), purple + '55', purple, 3)
    ;[1, 2].forEach((i) => {
      const v = points[i].map((n) => n / 2)
      if (Math.hypot(...v)) arrow(215, 160, ...xy(v), i === 1 ? purple : darkMint)
    })
    label('Transformation', 583, 49, ink, 24)
    matrix.forEach((row, i) =>
      row.forEach((v, j) => box(512 + j * 141, 110 + i * 60, 127, 50, light, round(v), 23)),
    )
    label('Determinant  ' + det, 583, 237, purple)
    label('Area  ' + area, 583, 277)
    return (
      'Area ' +
      area +
      '. ' +
      (det === 0
        ? 'The triangle collapses to a line.'
        : det < 0
          ? 'Orientation is reversed.'
          : 'Orientation is preserved.')
    )
  }
  if (id === 'dice') {
    const { totals, matches, outcomes } = model.dice(p, q)
    const d = 240 / q
    for (let i = 0; i < q; i++)
      for (let j = 0; j < q; j++) {
        const a = i + j + 2
        box(43 + (i + 0.5) * d, 40 + (j + 0.5) * d, d - 4, d - 4, a === p ? purple : light, a, 20)
      }
    const x = (i) => 354 + (i - 2) * 38
    for (let i = 2; i <= 12; i++) {
      const h = totals[i] * 31
      if (h) box(x(i), 251 - h / 2, 31, h, i === p ? purple : mint, totals[i], 17)
      label(i, x(i), 277, p === i ? purple : ink, 17)
    }
    label('Ways to roll each sum', 545, 32, ink, 21)
    return (
      matches +
      ' of ' +
      outcomes +
      ' ordered pairs sum to ' +
      p +
      '. Probability ' +
      round((matches / outcomes) * 100, 1) +
      '%.'
    )
  }
  if (id === 'expression') {
    const { formula, partial, final } = model.expression(p, q, r)
    const upper = r ? '×' : '+',
      lower = r ? '+' : '×'
    const side = r ? -1 : 1
    const a = 239,
      b = a + side * 97,
      d = a - side * 97
    line(a, 60, d, 160, muted)
    line(a, 60, b, 160, muted)
    line(b, 160, b - 60, 260, muted)
    line(b, 160, b + 60, 260, muted)
    node(a, 60, p === 2 ? final : upper, p === 2 ? mint : purple, 32)
    node(d, 160, r ? q : 2, light)
    node(b, 160, p ? partial : lower, p ? mint : purple, 30)
    node(b - 60, 260, r ? 2 : 3, light)
    node(b + 60, 260, r ? 3 : q, light)
    label('Expression', 608, 67, muted, 20)
    label(formula, 608, 112, ink, 27)
    if (p) label(r ? partial + ' × ' + q : '2 + ' + partial, 608, 171, darkMint, 26)
    if (p === 2) box(608, 240, 170, 59, purple, '= ' + final, 26)
    return (
      formula +
      '. ' +
      [
        'Evaluate the deeper operator first.',
        'The inner expression gives ' + partial + '.',
        'The final value is ' + final + '.',
      ][p]
    )
  }
  if (id === 'race') {
    const { order, shared, snapshots, local } = model.race(p, q)
    const x = (i) => 216 + 151 * i
    ;['Worker A', 'Worker B', 'Shared'].forEach((t, i) => {
      label(t, 77, 90 + i * 83, ink, 20)
      line(143, 90 + i * 83, 739, 90 + i * 83, gray, 3)
    })
    order.forEach(([worker, op], i) => {
      const state = snapshots[i]
      const y = worker === 'A' ? 90 : 173
      if (state) line(x(i), y, x(i), 256, op === 'R' ? purple : darkMint, 3)
      label('Step ' + (i + 1), x(i), 32, i === p - 1 ? purple : muted, 19)
      const value = !state ? '' : op === 'R' ? state[worker] : state.shared
      box(
        x(i),
        y,
        126,
        49,
        !state ? gray : op === 'R' ? purple : mint,
        (op === 'R' ? 'Read ' : 'Write ') + value,
        20,
      )
      box(x(i), 256, 82, 47, !state ? light : gold, state?.shared ?? '·')
    })
    return (
      'Local reads: A = ' +
      (local.A ?? '–') +
      ', B = ' +
      (local.B ?? '–') +
      '. Shared count = ' +
      shared +
      '.' +
      (p === 4 && shared === 1 ? ' One increment was lost.' : '')
    )
  }
  if (id === 'descent3d') {
    const { path, rate, value, x, y } = model.descent(p, q)
    const a = (r * Math.PI) / 180,
      c = Math.cos(a),
      s = Math.sin(a)
    const project = ([x, y, z]) => [278 + 85 * (c * x - s * y), 214 + 26 * (s * x + c * y) - 22 * z]
    const pos = (x, y) => [x, y, model.loss(x, y)]
    const cells = []
    const d = 0.25
    for (let i = -2; i < 2; i += d)
      for (let j = -2; j < 2; j += d) {
        const vertices = [pos(i, j), pos(i + d, j), pos(i + d, j + d), pos(i, j + d)]
        cells.push({ vertices, depth: i * s + j * c, height: model.loss(i + d / 2, j + d / 2) })
      }
    for (const { vertices, height } of cells.sort((a, b) => a.depth - b.depth)) {
      polygon(
        vertices.map(project),
        'hsl(' + (172 + height * 15) + ',78%,' + (69 + height * 2.2) + '%)',
        '#39367270',
        1,
      )
    }
    for (let i = 1; i < path.length; i++) line(...project(path[i - 1]), ...project(path[i]), ink, 4)
    path.forEach((v, i) => {
      dot(...project(v), i === p ? 12 : 6, ink)
      dot(...project(v), i === p ? 9 : 4, gold)
    })
    label('x² + ½ y²', 655, 61, ink, 29)
    label('Step ' + p + '    η = ' + rate, 655, 116, purple, 22)
    label('x = ' + round(x, 3), 655, 162, ink, 20)
    label('y = ' + round(y, 3), 655, 195, ink, 20)
    box(655, 255, 240, 53, purple, 'Loss  ' + round(value, 4), 21)
    return (
      'After ' +
      p +
      ' updates, loss = ' +
      round(value, 5) +
      '. ' +
      (rate === 1 && p > 0 ? 'The x coordinate alternates between −2 and 2.' : 'Minimum at (0, 0).')
    )
  }
  if (id === 'triangle') {
    const { weights, rgb, inside } = model.triangle(p, q)
    if (!triangleImage) {
      const image = document.createElement('canvas')
      image.width = image.height = 280
      const target = image.getContext('2d')
      const pixels = target.createImageData(280, 280)
      for (let y = 0; y < 280; y++)
        for (let x = 0; x < 280; x++) {
          const l = model.triangle((x + 0.5) / 28, 10 - (y + 0.5) / 28)
          if (l.inside) pixels.data.set([...l.rgb, 255], (y * 280 + x) * 4)
        }
      target.putImageData(pixels, 0, 0)
      triangleImage = image
    }
    for (let n = 0; n <= 10; n++) {
      line(53 + 28 * n, 20, 53 + 28 * n, 300, gray, 1)
      line(53, 20 + 28 * n, 333, 20 + 28 * n, gray, 1)
    }
    ctx.drawImage(triangleImage, 53, 20)
    label('A', 60, 273, ink, 20)
    label('B', 326, 273, ink, 20)
    label('C', 193, 30, ink, 20)
    dot(53 + 28 * p, 300 - 28 * q, 11, ink)
    dot(53 + 28 * p, 300 - 28 * q, 8, white)
    dot(53 + 28 * p, 300 - 28 * q, 5, inside ? 'rgb(' + rgb + ')' : ink)
    weights.forEach((weight, i) => {
      const y = 64 + 63 * i
      label(name(i), 415, y)
      box(550, y, 202, 33, light)
      const w = 202 * Math.max(0, Math.min(1, weight))
      if (w) box(449 + w / 2, y, w, 33, ['#f54f6c', '#1fab91', '#4e49e3'][i])
      label(round(weight, 3), 713, y)
    })
    box(447, 261, 65, 43, inside ? 'rgb(' + rgb + ')' : gray)
    label(inside ? 'Sample color' : 'Outside triangle', 622, 261, ink, 21)
    return (
      'Weights ' +
      weights.map((n) => round(n, 3)).join(', ') +
      '. ' +
      (inside ? 'RGB = ' + rgb.join(', ') + '.' : 'A negative weight puts this sample outside.')
    )
  }
  if (id === 'fan') {
    const { low, states, changes, on, readings } = model.fan(p, q, r)
    const x = (i) => 102 + 58 * i,
      y = (t) => 196 - 17 * (t - 17)
    for (const t of [18, 20, 22, 24, 26]) {
      line(76, y(t), 767, y(t), gray, 1)
      label(t + '°', 47, y(t), muted, 18)
    }
    ctx.setLineDash([9, 5])
    if (r) line(76, y(low), 767, y(low), darkMint, 3)
    line(76, y(q), 767, y(q), purple, 3)
    ctx.setLineDash([])
    readings.forEach((t, i) => {
      if (i) line(x(i - 1), y(readings[i - 1]), x(i), y(t), i < p ? ink : gray, 3)
      dot(x(i), y(t), 8, i < p ? gold : gray)
      box(
        x(i),
        239,
        51,
        38,
        i >= p ? light : states[i] ? purple : gray,
        i >= p ? '·' : states[i] ? 'On' : 'Off',
        17,
      )
      label(i + 1, x(i), 282, muted, 17)
    })
    label('Fan', 42, 239, ink, 17)
    return (
      'Fan ' +
      (on ? 'on' : 'off') +
      '. ' +
      changes +
      ' changes. ' +
      (r
        ? 'On at ' + q + '°C or above, off at ' + low + '°C or below.'
        : 'Single threshold at ' + q + '°C.')
    )
  }
  if (id === 'speed') {
    const { speedup, time } = model.speed(p, q, r)
    const series = range(32).map((i) => model.speed(i + 1, q, r).speedup)
    const top = Math.ceil(Math.max(...series) * 1.05)
    const X = (n) => 76 + (n - 1) * 16,
      Y = (v) => 252 - (203 * v) / top
    for (let j = 0; j <= 4; j++) {
      const val = (j * top) / 4
      line(76, Y(val), X(32), Y(val), gray, 1)
      label(round(val, 2) + '×', 37, Y(val), muted, 16)
    }
    for (const n of [1, 8, 16, 24, 32]) label(n, X(n), 277, ink, 17)
    label('Workers', 324, 302, muted, 16)
    for (let i = 1; i < 32; i++) line(X(i), Y(series[i - 1]), X(i + 1), Y(series[i]), purple, 4)
    line(X(p), Y(speedup), X(p), 252, ink, 2)
    dot(X(p), Y(speedup), 10, ink)
    dot(X(p), Y(speedup), 7, gold)
    label('Speedup', 683, 79, muted)
    label(round(speedup) + '×', 683, 126, purple, 35)
    label('Time left', 683, 192, muted)
    label(round(100 * time, 1) + '%', 683, 233, ink, 28)
    return (
      p +
      ' workers give ' +
      round(speedup, 3) +
      '× speedup. Runtime is ' +
      round(time * 100, 2) +
      '% of one worker.'
    )
  }
  if (id === 'route') {
    const { edges, dist, settled, path } = model.route(p, q)
    const coords = [
      [64, 157],
      [244, 56],
      [244, 259],
      [549, 56],
      [549, 259],
      [736, 157],
    ]
    edges.forEach(([a, b, cost]) => {
      const [x, y] = coords[a],
        [X, Y] = coords[b]
      const chosen = path.some((n, i) => n === a && path[i + 1] === b)
      line(x, y, X, Y, chosen ? purple : gray, chosen ? 8 : 5)
      box((x + X) / 2, (y + Y) / 2, 53, 37, chosen ? purple : gold, cost, 21)
    })
    coords.forEach(([x, y], i) => {
      node(x, y, name(i), settled.includes(i) ? mint : light, 29)
      label(
        Number.isFinite(dist[i]) ? dist[i] : '∞',
        x,
        i === 2 || i === 4 ? y - 47 : y + 47,
        purple,
        20,
      )
    })
    return path.length
      ? 'Shortest route ' + path.map(name).join(' → ') + '. Total cost ' + dist[5] + '.'
      : 'Settled ' +
          (settled.map(name).join(', ') || 'none') +
          '. Best known cost to F: ' +
          (Number.isFinite(dist[5]) ? dist[5] : 'unknown') +
          '.'
  }
  if (id === 'path') {
    const { frontier, explored, blocked, path } = model.pathfinding(p, q, r)
    for (let i = 0; i < 54; i++) {
      const color = blocked.includes(i)
        ? ink
        : path.includes(i)
          ? purple
          : explored.includes(i)
            ? mint
            : frontier.includes(i)
              ? gold
              : light
      box(
        58 + (i % 9) * 49,
        39 + Math.floor(i / 9) * 48,
        44,
        43,
        color,
        i === 0 ? 'S' : i === 8 ? 'G' : undefined,
        21,
      )
    }
    label(q ? 'A star' : 'Breadth first', 637, 46, ink, 25)
    ;[
      [mint, 'Expanded'],
      [gold, 'Frontier'],
      [purple, 'Final path'],
      [ink, 'Wall'],
    ].forEach(([col, text], i) => {
      box(535, 105 + i * 39, 26, 25, col)
      label(text, 657, 105 + i * 39, ink, 20)
    })
    label(path.length ? path.length - 1 + ' moves' : 'Searching…', 645, 278, purple, 24)
    return (
      explored.length +
      ' cells expanded. ' +
      (path.length
        ? 'The shortest path takes ' + (path.length - 1) + ' moves.'
        : 'The goal has not been expanded yet.')
    )
  }
  if (id === 'pack') {
    const { items, table, chosen, value } = model.pack(p, q)
    label('Item   (weight, value)', 128, 33, ink, 18)
    for (let j = 0; j <= 10; j++) label(j, 270 + j * 47, 33, p === j ? purple : muted, 19)
    table.forEach((row, i) => {
      const y = 76 + 43 * i,
        [w, v] = items[i - 1] || []
      box(
        125,
        y,
        192,
        36,
        chosen.includes(i - 1) ? mint : light,
        i === 0 ? 'None' : name(i - 1) + '     (' + w + ', ' + v + ')',
        18,
      )
      row.forEach((n, j) => {
        const ready = i <= q && j <= p
        box(
          270 + j * 47,
          y,
          42,
          36,
          i === q && j === p ? purple : ready ? light : gray,
          ready ? n : '·',
          18,
        )
      })
    })
    label('Columns show available weight     ·     Best value ' + value, 400, 294, ink, 19)
    return (
      'Budget ' +
      p +
      '. Choose ' +
      (chosen.map(name).join(' and ') || 'no items') +
      ' for a total value of ' +
      value +
      '.'
    )
  }
  if (id === 'shuttle') {
    const { timeline, waiting, served, peak } = model.shuttle(p, q, r)
    const scale = 147 / Math.max(10, peak)
    for (let i = 0; i < 12; i++) {
      const x = 147 + i * 54,
        v = timeline[i]
      if (v?.waiting) box(x, 181 - (v.waiting * scale) / 2, 43, v.waiting * scale, purple)
      if (v) label(v.waiting, x, 166 - v.waiting * scale, ink, 17)
      box(x, 218, 44, 32, v ? light : gray, v ? v.n : '·', 17)
      box(x, 258, 44, 32, v?.departure ? mint : light, v?.departure ? v.boarding : '–', 18)
      label(i + 1, x, 295, muted, 17)
    }
    line(119, 182, 769, 182, gray, 2)
    ;['Waiting', 'Arrivals', 'Boarded', 'Minute'].forEach((txt, k) =>
      label(txt, 63, [116, 218, 258, 295][k], ink, 18),
    )
    return (
      waiting +
      ' waiting after ' +
      p +
      ' minutes. ' +
      served +
      ' boarded. Peak end-of-minute queue: ' +
      peak +
      '.'
    )
  }
  throw Error('Missing lab diagram: ' + id)
}
let triangleImage
