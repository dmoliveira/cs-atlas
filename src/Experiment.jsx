import React, { useState } from 'react'
import { CircleCheck, FlaskConical, Play, RotateCcw, Square } from 'lucide-react'
import { useStudy } from './shared.jsx'
import { useRunner } from './useRunner.js'
import { compact } from './challenges.js'
import { Disclosure, Inline, Part, Prose } from './Reader.jsx'
import './experiment.css'

function Trial({ trial, result, comparison }) {
  const { label, args, expected, observation } = trial
  return (
    <li>
      <div className="trialInput">
        <strong>{label}</strong>
        <code>({args.map((x) => JSON.stringify(x)).join(', ')})</code>
      </div>
      {result && (
        <div className="trialResult">
          <div>
            <small>Reference</small>
            <code>{JSON.stringify(result.value)}</code>
          </div>
          {comparison && (
            <div>
              <small className={comparison.ok ? 'green' : 'miss'}>
                {comparison.ok ? 'Draft matches' : 'Draft differs'}
              </small>
              <code>{comparison.error || compact(comparison.value, 180)}</code>
            </div>
          )}
          <p>
            <Inline text={observation} />
          </p>
        </div>
      )}
      <div className="paperAnswer">
        <code>{JSON.stringify(expected)}</code>
        <p>
          <Inline text={observation} />
        </p>
      </div>
    </li>
  )
}

function Trials({ slug, program, trials, children }) {
  const { s } = useStudy()
  const draft = s.lessonDrafts[slug]
  const { start, stop, busy } = useRunner(slug)
  const [reference, record] = useState(null)
  const [comparison, compare] = useState(null)
  const own = comparison?.code === draft ? comparison?.result : null
  const results = reference?.rows
  const ready = results?.length === trials.length && results.every((row) => row.ok)
  const error = reference?.error || own?.error || own?.rows?.find((row) => row.error)?.error
  const matches = own?.rows?.filter((row) => row.ok).length

  function clear() {
    record(null)
    compare(null)
  }

  function run(code, onResult) {
    const cases = trials.map(({ args, expected }) => [args, expected])
    start({ name: program.name, code, cases }, onResult)
  }

  return (
    <figure className="experimentTrials">
      <figcaption>
        <code>{program.signature}</code>
      </figcaption>
      <ol>
        {trials.map((trial, i) => (
          <Trial
            key={trial.label}
            trial={trial}
            result={ready && results[i]}
            comparison={own?.rows?.[i]}
          />
        ))}
      </ol>
      {children}
      <div className="trialActions">
        <div className="actions">
          {busy ? (
            <button className="btn secondary" type="button" onClick={stop}>
              <Square size={15} /> Stop
            </button>
          ) : (
            <>
              {!ready && (
                <button
                  className="btn primary"
                  type="button"
                  onClick={() => run(program.solution, record)}
                >
                  <Play size={16} /> Run trials
                </button>
              )}
              {ready && draft !== undefined && (
                <button
                  className="btn primary"
                  type="button"
                  onClick={() => run(draft, (result) => compare({ code: draft, result }))}
                >
                  <Play size={16} /> Compare my draft
                </button>
              )}
              {reference && (
                <button type="button" className="textLink" onClick={clear}>
                  <RotateCcw size={16} /> Reset trials
                </button>
              )}
            </>
          )}
        </div>
        <div role="status" aria-atomic="true">
          {error ? (
            <p className="miss">{error}</p>
          ) : reference && !ready ? (
            <p className="miss">The trial did not finish. Run it again to check the results.</p>
          ) : matches !== undefined ? (
            <p className={matches === trials.length ? 'green' : 'miss'}>
              {matches === trials.length && <CircleCheck size={17} />} Your draft matches {matches} of{' '}
              {trials.length} results.
            </p>
          ) : (
            ready && <p>Four trials completed.</p>
          )}
        </div>
      </div>
    </figure>
  )
}

export default function Experiment({ slug, program, item, children }) {
  return (
    <Part name={item.part} title={item.title} icon={FlaskConical} label="Investigation">
      <Prose blocks={item.content} />
      <Trials slug={slug} program={program} trials={item.trials}>
        {children}
      </Trials>
      <h3>Take it further</h3>
      <p>
        <Inline text={item.transfer} />
      </p>
      <Disclosure label="worked solution" blocks={item.worked} />
    </Part>
  )
}
