import React, { useRef, useState, useId } from 'react'
import { CodeXml, Play, RotateCcw, Square, Undo2, X } from 'lucide-react'
import Highlight from './Highlight.jsx'
import { useRunner } from './useRunner.js'
import { lessonRun } from './evaluator.js'
import './example.css'

export default function Example({ listing }) {
  const { prompt, source, sample } = listing.trial
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(source)
  const [undo, remember] = useState(null)
  const [output, show] = useState(null)
  const { busy, start, stop } = useRunner(source)
  const label = useId()
  const box = useRef(null)
  function change(code, previous = null) {
    remember(previous)
    setText(code)
    show(null)
  }
  function run() {
    if (busy) return
    show(null)
    start(lessonRun(text), (data) => {
      const row = data.rows?.[0]
      const error = data.error || row?.error
      const lines = row?.logs || []
      if (row?.value !== undefined) lines.push(JSON.stringify(row.value))
      show({ error, text: lines.join('\n') || 'Nothing printed. Add console.log(value) and run again.' })
    })
  }
  function toggle() {
    stop()
    setEditing(!editing)
    requestAnimationFrame(() => {
      const el = box.current
      if (!el) return
      if (!editing) el.querySelector('textarea')?.focus({ preventScroll: true })
      const rect = el.getBoundingClientRect()
      if (rect.top < 65 || rect.bottom > innerHeight) el.scrollIntoView({ block: 'start' })
    })
  }
  return (
    <div ref={box} className={'inlineExample' + (editing ? ' editingExample' : '')}>
      <pre className="sourceListing">
        <code>
          <Highlight code={listing.code} />
        </code>
      </pre>
      <div className="tryPrompt">
        <span id={label}>{prompt}</span>
        <button type="button" onClick={toggle} aria-expanded={editing}>
          {editing ? <X size={17} /> : <CodeXml size={17} />}
          {editing ? 'Close editor' : text === source ? 'Edit and run' : 'Resume editing'}
        </button>
      </div>
      <pre className="paperAnswer">
        <code>{sample}</code>
      </pre>
      {editing && (
        <div className="trialEditor">
          <textarea
            value={text}
            readOnly={busy}
            onChange={(event) => change(event.target.value)}
            rows={Math.min(18, Math.max(6, text.split('\n').length + 1))}
            maxLength={15900}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label="Edit lesson example"
            aria-describedby={label}
            aria-keyshortcuts="Meta+Enter Control+Enter"
            onKeyDown={(event) => {
              if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                event.preventDefault()
                run()
              }
            }}
          />
          <div className="trialButtons">
            {busy ? (
              <button type="button" onClick={stop}>
                <Square size={15} />
                Stop
              </button>
            ) : (
              <button type="button" onClick={run}>
                <Play size={15} />
                Run example
              </button>
            )}
            <button
              type="button"
              disabled={busy || (text === source && undo === null)}
              onClick={() => (undo === null ? change(source, text) : change(undo))}
            >
              {undo === null ? <RotateCcw size={15} /> : <Undo2 size={15} />}
              {undo === null ? 'Reset' : 'Undo reset'}
            </button>
          </div>
          <div className="trialOutput" role="status" aria-live="polite">
            {busy ? (
              'Running locally…'
            ) : output ? (
              <>
                <b>{output.error ? 'Check your code' : 'Output'}</b>
                <pre>{output.error || output.text}</pre>
              </>
            ) : (
              'Edit the code or sample input. Changes last until you leave this lesson.'
            )}
          </div>
        </div>
      )}
    </div>
  )
}
