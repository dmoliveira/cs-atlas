import React, { useId, useState } from 'react'
import { RotateCcw, SlidersHorizontal } from 'lucide-react'
import { showValue, snapshot } from './model.js'
import Chart from './Chart.jsx'
import './figure.css'

function Reading({ observation }) {
  return (
    <div className="observation" role="status" aria-atomic="true">
      <strong>{observation.headline}</strong>
      <div>{observation.explanation}</div>
    </div>
  )
}

export default function Figure({ model }) {
  const [values, set] = useState(model.initial)
  const label = useId()
  const observation = model.compute(...values)
  const original = snapshot(model)
  return (
    <figure className="conceptFigure" aria-labelledby={label}>
      <figcaption>
        <small>
          <SlidersHorizontal size={16} />
          Try it
        </small>
        <h3 id={label}>{model.title}</h3>
        <div>{model.question}</div>
      </figcaption>
      <div className="figureScreen">
        <Chart chart={observation.chart} />
        <div className="adjustFigure">
          {model.controls.map((c, i) => {
            const value = values[i]
            const update = (e) => set(values.map((old, j) => (j === i ? Number(e.target.value) : old)))
            return (
              <label key={c.label}>
                <span>
                  {c.label}
                  {!c.options && <b>{showValue(c, value)}</b>}
                </span>
                {c.options ? (
                  <select aria-label={c.label} value={value} onChange={update}>
                    {c.options.map((v, k) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    aria-label={c.label}
                    type="range"
                    min={c.min}
                    max={c.max}
                    step={c.step}
                    value={value}
                    aria-valuetext={showValue(c, value)}
                    onChange={update}
                  />
                )}
              </label>
            )
          })}
          <button
            type="button"
            aria-label="Reset diagram"
            title="Reset diagram"
            onClick={() => set(model.initial)}
          >
            <RotateCcw size={18} />
          </button>
        </div>
        <Reading observation={observation} />
      </div>
      <div className="paperAnswer">
        <Chart chart={original.chart} />
        <div>{original.inputs}</div>
        <Reading observation={original} />
      </div>
    </figure>
  )
}
