import React, { useState } from 'react'
import { ArrowLeft, ArrowRight, CodeXml, RotateCcw } from 'lucide-react'
import Highlight from './Highlight.jsx'
import { scenarios, trace } from './traces.js'
import './trace.css'

export default function Trace({ id }) {
  const [choice, choose] = useState(0)
  const [step, go] = useState(0)
  const [label, options] = scenarios[id]
  const { steps, lines } = trace(id, choice)
  const { line, vars, note } = steps[step]
  const previous = steps[step - 1]?.vars
  const last = step === steps.length - 1
  return (
    <section className="walk" aria-labelledby="walkTitle">
      <div className="split">
        <h2 id="walkTitle">
          <CodeXml size={20} /> Step through the code
        </h2>
        <label>
          {label}
          <select
            aria-label={label}
            value={choice}
            onChange={(e) => {
              choose(Number(e.target.value))
              go(0)
            }}
          >
            {options.map((value, i) => (
              <option key={i} value={i}>
                {id === 'types' ? JSON.stringify(value) : value}
              </option>
            ))}
          </select>
        </label>
      </div>
      <pre aria-label="JavaScript example">
        <code>
          {lines.map((text, i) => (
            <span key={i} className="line" aria-current={i + 1 === line ? 'step' : undefined}>
              <b aria-hidden="true">{i + 1}</b>
              <span>
                <Highlight code={text} />
              </span>
            </span>
          ))}
        </code>
      </pre>
      <div className="inspect" role="status" aria-atomic="true">
        <div className="bindings">
          <small>Line {line}</small>
          {Object.entries(vars).map(([key, value]) => (
            <code key={key} className={previous?.[key] === value ? '' : 'changed'}>
              {key} = <b>{JSON.stringify(value)}</b>
            </code>
          ))}
        </div>
        <p>{note}</p>
      </div>
      <div className="walkButtons">
        <button
          type="button"
          aria-label="Previous step"
          className="btn secondary"
          disabled={!step}
          onClick={() => go(step - 1)}
        >
          <ArrowLeft />
        </button>
        <label>
          <span>
            Step {step + 1} of {steps.length}
          </span>
          <input
            type="range"
            min="1"
            max={steps.length}
            value={step + 1}
            onChange={(e) => go(Number(e.target.value) - 1)}
            aria-label="Code step"
          />
        </label>
        <button type="button" className="btn primary" onClick={() => go(last ? 0 : step + 1)}>
          {last ? (
            <>
              Restart <RotateCcw />
            </>
          ) : (
            <>
              Next step <ArrowRight />
            </>
          )}
        </button>
      </div>
    </section>
  )
}
