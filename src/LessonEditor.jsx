import React, { useState } from 'react'
import { CircleCheck, Download, Play, RotateCcw, Square, Undo2 } from 'lucide-react'
import { Editor, TestList } from './Code.jsx'
import { useStudy } from './shared.jsx'
import { useRunner } from './useRunner.js'
import { downloadFile } from './files.js'

export default function LessonEditor({ slug, exercise }) {
  const { s, update, error } = useStudy()
  const saved = s.lessonDrafts[slug]
  const code = saved ?? exercise.starter
  const [undo, remember] = useState(null)
  const [result, show] = useState(null)
  const { start, stop, busy } = useRunner(slug)
  const count = exercise.cases.length
  const passed = result?.rows?.filter((r) => r.ok).length
  const all = passed === count

  function change(text, previous = null) {
    remember(previous)
    show(null)
    update((v) => ({ ...v, lessonDrafts: { ...v.lessonDrafts, [slug]: text } }))
  }

  function run() {
    show(null)
    start({ code, name: exercise.name, cases: exercise.cases }, (data) => {
      show(data)
      if (data.rows?.length === count && data.rows.every((r) => r.ok))
        update((v) =>
          v.implemented.includes(slug) ? v : { ...v, implemented: [...v.implemented, slug] },
        )
    })
  }

  return (
    <div className="coding lessonEditor">
      <div className="codeWindow">
        <div className="editorTools">
          <span>{exercise.signature}</span>
          <div className="actions">
            <button
              className="icon"
              aria-label="Download code"
              title="Download code"
              onClick={() => downloadFile(slug + '.js', code + '\n', 'text/javascript')}
            >
              <Download />
            </button>
            <button
              className="icon"
              disabled={busy || (undo === null && code === exercise.starter)}
              aria-label={undo === null ? 'Reset starter' : 'Undo reset'}
              title={undo === null ? 'Reset starter' : 'Undo reset'}
              onClick={() => (undo === null ? change(exercise.starter, code) : change(undo))}
            >
              {undo === null ? <RotateCcw /> : <Undo2 />}
            </button>
          </div>
        </div>
        <Editor code={code} change={change} run={run} disabled={busy} />
        <div className="runBar">
          <span>
            {error
              ? 'Storage unavailable'
              : saved !== undefined
                ? 'Draft saved here'
                : 'Ctrl / ⌘ + Enter'}
          </span>
          {busy ? (
            <button className="btn secondary" onClick={stop}>
              <Square size={16} /> Stop
            </button>
          ) : (
            <button className="btn primary" onClick={run}>
              <Play size={16} /> Run tests
            </button>
          )}
        </div>
      </div>
      <div role="status">
        {result && (
          <div className={'report ' + (all ? 'success' : 'retry')}>
            {all && <CircleCheck />}
            <div>
              <strong>{result.error || passed + ' of ' + count + ' tests passed'}</strong>
              {!result.error && !all && <p>Compare the first failure with its expected result below.</p>}
            </div>
          </div>
        )}
      </div>
      <TestList exercise={exercise} rows={result?.rows} showInputs />
    </div>
  )
}
