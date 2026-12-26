import React from 'react'
import { sequence } from './model.js'

const colors = {
  purple: '#6844db',
  mint: '#087f71',
  gold: '#be650d',
  pink: '#ba3e68',
  gray: '#787889',
}

function Links({ chart }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 360 190">
      {chart.edges.map(([i, j, color = 'gray', label], index) => {
        const [, a, b] = chart.nodes[i],
          [, c, d] = chart.nodes[j]
        const length = Math.hypot(c - a, d - b)
        const dx = (c - a) / length,
          dy = (d - b) / length
        const x = c - 25 * dx,
          y = d - 25 * dy
        return (
          <g key={index} stroke={colors[color]} strokeWidth={2.6}>
            <line x1={a + 23 * dx} y1={b + 23 * dy} x2={x} y2={y} />
            {chart.directed && (
              <path
                d="M -9 -4.7 L 0 0 L -9 4.7"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                transform={
                  'translate(' + x + ' ' + y + ') rotate(' + (Math.atan2(dy, dx) * 180) / Math.PI + ')'
                }
              />
            )}
            {label != null && (
              <text x={(a + c) / 2} y={(b + d) / 2} stroke="white" paintOrder="stroke" strokeWidth={6}>
                {label}
              </text>
            )}
          </g>
        )
      })}
      {chart.nodes.map(([name, x, y, tone = 'purple'], i) => (
        <g key={i} className={'tile ' + tone}>
          <circle cx={x} cy={y} r={22} fill="var(--tile)" stroke={colors[tone]} strokeWidth={2} />
          <text x={x} y={y}>
            {name}
          </text>
        </g>
      ))}
    </svg>
  )
}

function Plot({ chart }) {
  const {
    x: [xmin, xmax],
    y: [ymin, ymax],
  } = chart
  const X = (v) => 40 + (280 * (v - xmin)) / (xmax - xmin)
  const Y = (v) => 164 - (140 * (v - ymin)) / (ymax - ymin)
  return (
    <svg aria-hidden="true" viewBox="0 0 360 194">
      {sequence(5, (i) => (
        <path
          key={i}
          stroke="#dcdce9"
          strokeDasharray="2 3"
          d={'M40 ' + (24 + i * 35) + 'h280 M' + (40 + i * 70) + ' 24v140'}
        />
      ))}
      <path
        d={'M40 ' + Y(Math.max(0, ymin)) + 'h280 M' + X(Math.max(0, xmin)) + ' 24v140'}
        fill="none"
        stroke="#87879c"
        strokeWidth={1.4}
      />
      <text x="15" y="24">
        {ymax}
      </text>
      <text x="15" y="164">
        {ymin}
      </text>
      <text x="40" y="182">
        {xmin}
      </text>
      <text x="320" y="182">
        {xmax}
      </text>
      {chart.lines.map(([pts, tone = 'purple', dashed = false], i) => (
        <polyline
          key={i}
          points={pts.map(([x, y]) => X(x) + ',' + Y(y)).join(' ')}
          stroke={colors[tone]}
          strokeDasharray={dashed ? '5 4' : undefined}
          fill="none"
          strokeWidth={2.6}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      ))}
      {chart.dots.map(([x, y, tone = 'mint', label], i) => (
        <g key={i}>
          <circle cx={X(x)} cy={Y(y)} r="5" fill={colors[tone]} stroke="white" strokeWidth="1.6" />
          {label != null && (
            <text x={X(x)} y={Y(y) - 13} stroke="white" paintOrder="stroke" strokeWidth={5}>
              {label}
            </text>
          )}
        </g>
      ))}
    </svg>
  )
}

function Drawing({ chart }) {
  switch (chart.type) {
    case 'overlap':
      return (
        <svg aria-hidden="true" viewBox="0 0 360 184">
          <circle cx="126" cy="92" r="80" fill="#e3d8ff" stroke={colors.purple} strokeWidth={2} />
          <circle cx="234" cy="92" r="80" fill="#6ee9d580" stroke={colors.mint} strokeWidth={2} />
          <text x="105" y="73">
            A only
          </text>
          <text x="180" y="73">
            Both
          </text>
          <text x="255" y="73">
            B only
          </text>
          <g className="figCounts">
            <text x="105" y="108">
              {chart.left}
            </text>
            <text x="180" y="108">
              {chart.both}
            </text>
            <text x="255" y="108">
              {chart.right}
            </text>
          </g>
        </svg>
      )
    case 'network':
      return <Links chart={chart} />
    case 'plot':
      return <Plot chart={chart} />
    case 'grid':
      return (
        <div className="figGrid">
          {chart.rows.map(([name, ...cells], i) => (
            <div key={i}>
              <b>{name}</b>
              <div style={{ gridTemplateColumns: 'repeat(' + cells.length + ',minmax(0,1fr))' }}>
                {cells.map(([value, tone = 'gray'], j) => (
                  <span key={j} className={'tile ' + tone}>
                    {value}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )
    case 'bars':
      return (
        <div className="figBars">
          {chart.rows.map(([name, value, tone = 'purple', label], i) => (
            <div key={i}>
              <div>
                <b>{name}</b>
                <strong>{label ?? value}</strong>
              </div>
              <div className="barTrack">
                <div style={{ width: (100 * value) / chart.max + '%', background: colors[tone] }} />
              </div>
            </div>
          ))}
        </div>
      )
  }
}

export default function Chart({ chart }) {
  return (
    <div className="conceptChart" role="img" aria-label={chart.alt}>
      <Drawing chart={chart} />
    </div>
  )
}
